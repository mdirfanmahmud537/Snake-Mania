// Snake Menia Premium — DB-first paginated species loading (Track C, 2026-12-07)
// The 326-species site loads the whole set into memory (data.js + the
// whole-set localStorage cache in supabase/sync.js). At 4,252 species that
// breaks outright: the serialized set is ~9 MB against a ~5 MB
// localStorage quota, and a 9 MB data.js would defeat the service worker's
// 5 MB per-file cap. This module is the DB-first path for the 4,252 set:
//
//   fetchSpeciesPage({page, pageSize, search, family, category, rating, country, sort})
//     — one PostgREST range query (+ one primary-image query for the page)
//       with an exact total count; never fetches the whole table.
//   fetchSpeciesById(idOrSlug) — one species + its images/references/countries.
//   fetchRandomSpecies()       — count + random offset, one row.
//   fetchFacets()              — total + per-family counts (offline-pack
//                                manifest first, live head-count fallback).
//   fetchRatingCounts()        — venomous / non-venomous / unknown head counts.
//   downloadPack(familySlug)   — fetch a per-family offline pack
//                                (packs/<slug>.json) and seed the caches.
//
// HONESTY RULES (same as sync.js):
//   * Every function returns { ok:false, reason } on failure — never throws,
//     never invents data. Callers always keep the static 326 set.
//   * NULL common_name falls back to the scientific name (displayNameIsScientific);
//     NULL rating is UNKNOWN venom (venomUnknown), never 0 / "non-venomous".
//   * The page cache replaces the whole-set writeCache() for the paginated
//     path: bounded entries + bounded bytes + TTL, so it can never exceed
//     the localStorage quota the way the 9 MB whole-set cache would.
//   * Search filters on the generated search_text column (migration 022),
//     which is the only form the trigram index serves — a raw-expression
//     ILIKE would silently seq-scan (see tests/db/performance_index_tests.sql).
//   * No function claims the live backend is connected when it is not.
//     When Supabase is unconfigured, every fetch returns not-configured
//     and the caller renders the static set.
//
// SCOPE: the browse list, search suggestions and the species deep-link use
// this module. Quiz, compare, taxonomy, collections, regions and the atlas
// still run on the curated 326-species in-memory set (see the Track C
// report) — wiring them to the DB is a later track, not a silent change.
(function () {
  'use strict';

  var Auth = (typeof window !== 'undefined' && window.SnakeMeniaAuth) || null;
  var PAGE_CACHE_KEY = 'snake-menia-page-cache-v1';
  var PACK_CACHE_KEY = 'snake-menia-pack-cache-v1';
  var FACET_CACHE_KEY = 'snake-menia-facets-v1';
  var FAMILY_CACHE_KEY = 'snake-menia-families-v1';
  var COUNTRY_CACHE_KEY = 'snake-menia-countries-v1';
  var PAGE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 min — browse lists change rarely
  var FACET_CACHE_TTL_MS = 60 * 60 * 1000; // 1 h
  var PACK_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days — a downloaded offline pack must outlive the trip it was downloaded for (it previously reused the 1 h facet TTL, so packs silently expired an hour after download)
  var LOOKUP_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 h (families/countries)
  var PAGE_CACHE_MAX_ENTRIES = 10; // stored pages (localStorage)
  var PAGE_CACHE_MAX_BYTES = 1500000; // 1.5 MB — well under the ~5 MB quota
  var PACK_CACHE_MAX_BYTES = 3000000; // 3 MB of offline packs
  var MEMORY_PAGE_MAX = 20; // in-memory pages (LRU by insertion)
  var DB_BROWSE_THRESHOLD = 500; // live total above this => DB browse mode
  var DEFAULT_PAGE_SIZE = 24;
  var SEARCH_TEXT_COL = 'search_text';

  // The columns the loader selects. Deliberately explicit (never select *):
  // the 4,252-row table carries rd_* provenance columns the UI does not
  // need, and an explicit list keeps the payload small.
  var SPECIES_COLUMNS = 'id,common_name,scientific_name,family_id,category,status,rating,rating_label,venom_basis,venom,note,region,habitat,diet,behavior,length,activity,conservation,verification,last_reviewed,genus,checklist_version,rd_sp_id';
  var IMAGE_COLUMNS = 'species_id,url,credit,license,source_url,is_primary,sort_order';
  var REF_COLUMNS = 'species_id,title,url,source,verified_at';

  // ---------- safe storage (same hardened pattern as script.js / sync.js) ----------
  var _mem = {};
  // A failed setItem (quota / private mode) parks the value in _mem, and
  // _mem must then SHADOW localStorage on read: getItem would otherwise
  // succeed and return the stale (or absent) persisted value, silently
  // losing the write for the rest of the session. A successful setItem
  // clears the shadow; storeSet reports whether the value persisted so
  // callers that promise offline storage (storePackRows) stay honest.
  function storeGet(k) {
    if (_mem.hasOwnProperty(k)) return _mem[k];
    try { var v = localStorage.getItem(k); return v === null ? null : v; } catch (e) { return null; }
  }
  function storeSet(k, v) {
    try { localStorage.setItem(k, v); delete _mem[k]; return true; }
    catch (e) { _mem[k] = v; return false; }
  }
  function storeRemove(k) { delete _mem[k]; try { localStorage.removeItem(k); } catch (e) { /* already gone from _mem */ } }
  function storeParse(k, fallback) { try { var v = storeGet(k); if (v === null) return fallback; return JSON.parse(v); } catch (e) { return fallback; } }

  function isConfigured() { return !!(Auth && Auth.isConfigured()); }
  function err(reason) { return { ok: false, reason: reason }; }
  function failMsg(e) { return (e && e.message) || String(e || 'unknown error'); }

  // Test override: pagination.test.js injects a mock client here so no live
  // backend is ever needed. Production always goes through SnakeMeniaAuth.
  var _clientOverride = null;
  async function client() {
    if (_clientOverride) return _clientOverride;
    if (!isConfigured()) return null;
    try { return await Auth.loadClient(); } catch (e) { return null; }
  }

  // ---------- row mapping (DB row / staging row -> data.js shape) ----------
  // A row is valid when it has an id (== slug) and a scientific name. The
  // common name MAY be null (3,933 checklist species have none) — the
  // display name then falls back to the scientific name. This differs from
  // sync.js validSpecies(), which requires a common name: the whole-set
  // live sync cannot serve the 4,252 set (it would drop all 3,933 rows),
  // which is exactly why the paginated loader exists.
  function validPaginatedRow(row) {
    return !!row && typeof row.id === 'string' && !!row.id &&
      typeof row.scientific_name === 'string' && !!row.scientific_name;
  }

  // A mapped (pack / UI) row is valid when it has an id/slug and a
  // scientific name — the DB-row validator needs scientific_name, which
  // the mapped shape renames to `scientific`.
  function validMappedRow(row) {
    return !!row && typeof row.id === 'string' && !!row.id &&
      typeof row.scientific === 'string' && !!row.scientific;
  }

  // lookups: { familiesById, imagesBySpecies, refsBySpecies,
  //            countriesBySpecies, countryByCode } — every member optional.
  // Also accepts staging rows (scripts/import/output/4252-import/staging_4252.json):
  // family as a NAME string + reference_rd as the single RD reference.
  function mapSpeciesRow(row, lookups) {
    lookups = lookups || {};
    var famById = lookups.familiesById || {};
    var imgs = (lookups.imagesBySpecies && lookups.imagesBySpecies[row.id]) || [];
    var primary = null;
    for (var i = 0; i < imgs.length; i++) { if (imgs[i].is_primary) { primary = imgs[i]; break; } }
    if (!primary && imgs.length) {
      primary = imgs.slice().sort(function (a, b) { return ((a.sort_order || 0) - (b.sort_order || 0)) || String(a.url || '').localeCompare(String(b.url || '')); })[0];
    }
    var codes = (lookups.countriesBySpecies && lookups.countriesBySpecies[row.id]) || [];
    var countryNames = [];
    var continents = [];
    codes.forEach(function (code) {
      var c = (lookups.countryByCode || {})[code];
      if (!c) return;
      if (countryNames.indexOf(c.name) === -1) countryNames.push(c.name);
      if (c.continent && continents.indexOf(c.continent) === -1) continents.push(c.continent);
    });
    var dbRefs = (lookups.refsBySpecies && lookups.refsBySpecies[row.id]) || [];
    var refs = dbRefs.map(function (r) {
      return { title: r.title, url: r.url || null, source: r.source || null, verified_at: r.verified_at || null };
    });
    if (!refs.length && row.reference_rd) {
      refs = [{ title: 'The Reptile Database', url: row.reference_rd, source: 'reptile-database', verified_at: null }];
    }
    var family = (typeof row.family === 'string' && row.family) || famById[row.family_id] || '';
    var hasCommonName = typeof row.common_name === 'string' && !!row.common_name;
    var ratingUnknown = row.rating === null || row.rating === undefined;
    return {
      id: row.id,
      slug: row.id,
      name: hasCommonName ? row.common_name : row.scientific_name,
      displayNameIsScientific: !hasCommonName,
      scientific: row.scientific_name,
      rating: ratingUnknown ? null : row.rating,
      ratingLabel: row.rating_label || (ratingUnknown ? 'Venom status unknown' : ''),
      // Venom seed 006 (2026-12-08): 'family_inferred' / 'genus_inferred' from
      // species.venom_basis (migration 024). NULL for the 326 profiled species
      // and for species still unknown — an inferred rating must never read as
      // species-verified in the UI (see ratingMarkup / venomBanner).
      venomBasis: row.venom_basis || null,
      venomUnknown: ratingUnknown,
      venom: Array.isArray(row.venom) ? row.venom.slice() : [],
      note: row.note || '',
      family: family,
      category: row.category || '',
      region: row.region || '',
      habitat: row.habitat || '',
      diet: row.diet || '',
      behavior: row.behavior || '',
      status: row.status || '',
      length: row.length || '',
      activity: row.activity || '',
      conservation: row.conservation || '',
      countries: countryNames,
      continents: continents,
      // CSP img-src is https-only: 35 GBIF/Field Museum rows carry http://
      // URLs that the browser blocks as mixed content, so upgrade on ingest.
      image: primary && primary.url ? String(primary.url).replace(/^http:\/\//i, 'https://') : null,
      imageCredit: primary ? (primary.credit || null) : null,
      imageLicense: primary ? (primary.license || null) : null,
      imageSource: primary ? (primary.source_url || null) : null,
      mediaType: 'photo',
      references: refs,
      altNames: [],
      bangla: null,
      lastReviewed: row.last_reviewed || null,
      verification: row.verification || 'editorial',
      genus: row.genus || row.scientific_name.split(' ')[0],
      checklistVersion: row.checklist_version || null,
      isLegacy: !row.checklist_version,
      isProfiled: !!(row.note && row.habitat),
      rdSpId: row.rd_sp_id || null
    };
  }

  // ---------- cached lookups (families / countries: tiny, 24 h TTL) ----------
  var _familiesMem = null;
  var _countriesMem = null;
  async function getFamilies() {
    if (_familiesMem) return _familiesMem;
    var cached = storeParse(FAMILY_CACHE_KEY, null);
    if (cached && cached.savedAt && (Date.now() - cached.savedAt) < LOOKUP_CACHE_TTL_MS && Array.isArray(cached.list)) {
      _familiesMem = indexFamilies(cached.list);
      return _familiesMem;
    }
    var sb = await client();
    if (!sb) return { ok: false, reason: 'client-unavailable' };
    var res;
    try { res = await sb.from('families').select('id,name').order('name').order('id'); }
    catch (e) { return err('fetch-failed: ' + failMsg(e)); }
    if (res.error) return err('fetch-failed: ' + failMsg(res.error));
    var list = res.data || [];
    storeSet(FAMILY_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), list: list }));
    _familiesMem = indexFamilies(list);
    return _familiesMem;
  }
  function indexFamilies(list) {
    var byId = {}, byName = {};
    list.forEach(function (f) { byId[f.id] = f.name; byName[f.name] = f.id; });
    return { ok: true, list: list, byId: byId, byName: byName };
  }
  async function getCountries() {
    if (_countriesMem) return _countriesMem;
    var cached = storeParse(COUNTRY_CACHE_KEY, null);
    if (cached && cached.savedAt && (Date.now() - cached.savedAt) < LOOKUP_CACHE_TTL_MS && Array.isArray(cached.list)) {
      _countriesMem = indexCountries(cached.list);
      return _countriesMem;
    }
    var sb = await client();
    if (!sb) return { ok: false, reason: 'client-unavailable' };
    var res;
    try { res = await sb.from('countries').select('code,name,continent').order('name').order('code'); }
    catch (e) { return err('fetch-failed: ' + failMsg(e)); }
    if (res.error) return err('fetch-failed: ' + failMsg(res.error));
    var list = res.data || [];
    storeSet(COUNTRY_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), list: list }));
    _countriesMem = indexCountries(list);
    return _countriesMem;
  }
  function indexCountries(list) {
    var byCode = {};
    list.forEach(function (c) { byCode[c.code] = c; });
    return { ok: true, list: list, byCode: byCode };
  }

  // ---------- total count + DB-browse gate ----------
  var _totalMem = null; // { total, savedAt }
  async function getTotalCount(opts) {
    opts = opts || {};
    if (_totalMem && !opts.force && (Date.now() - _totalMem.savedAt) < PAGE_CACHE_TTL_MS) {
      return { ok: true, total: _totalMem.total, source: 'memory' };
    }
    var sb = await client();
    if (!sb) return err('not-configured');
    var res;
    // Checklist taxa only (migration 023): the 7 legacy rows kept under old
    // names are not checklist taxa — counting them would show 4,259, but the
    // honest public total is the 4,252 recognised living species.
    try { res = await sb.from('species').select('id', { count: 'exact', head: true }).eq('archived', false).not('checklist_version', 'is', null); }
    catch (e) { return err('fetch-failed: ' + failMsg(e)); }
    if (res.error) return err('fetch-failed: ' + failMsg(res.error));
    var total = typeof res.count === 'number' ? res.count : 0;
    _totalMem = { total: total, savedAt: Date.now() };
    return { ok: true, total: total, source: 'live' };
  }
  async function isDbBrowseAvailable() {
    if (!isConfigured()) return false;
    var r = await getTotalCount();
    return !!(r.ok && r.total > DB_BROWSE_THRESHOLD);
  }

  // ---------- page cache (bounded: entries + bytes + TTL) ----------
  // This REPLACES the whole-set writeCache() for the paginated path: a
  // whole 4,252-row set serializes to ~9 MB and silently falls back to the
  // in-memory shim in sync.js (lost on reload). Pages are ~24 rows each.
  var _pageMem = new Map();
  function normalizeOpts(opts) {
    opts = opts || {};
    return {
      page: Math.max(1, Math.floor(Number(opts.page)) || 1),
      pageSize: Math.min(100, Math.max(1, Math.floor(Number(opts.pageSize)) || DEFAULT_PAGE_SIZE)),
      search: String(opts.search || '').trim(),
      family: String(opts.family || ''),
      category: String(opts.category || ''),
      rating: String(opts.rating || ''),
      country: String(opts.country || ''),
      venomType: String(opts.venomType || ''),
      photo: (opts.photo === 'has' || opts.photo === 'none') ? opts.photo : '',
      profileScope: opts.profileScope === 'full' ? 'full' : 'all',
      sort: String(opts.sort || 'az')
    };
  }
  function pageKey(opts) { return JSON.stringify(normalizeOpts(opts)); }
  function readPageStore() {
    var store = storeParse(PAGE_CACHE_KEY, null);
    if (!store || typeof store !== 'object' || !store.entries) return { entries: {} };
    return store;
  }
  function getCachedPage(opts) {
    var key = pageKey(opts);
    var mem = _pageMem.get(key);
    if (mem && (Date.now() - mem.savedAt) < PAGE_CACHE_TTL_MS) return mem.result;
    if (mem) _pageMem.delete(key);
    var store = readPageStore();
    var entry = store.entries[key];
    if (entry && (Date.now() - entry.savedAt) < PAGE_CACHE_TTL_MS) {
      _pageMem.set(key, { savedAt: entry.savedAt, result: entry.result });
      return entry.result;
    }
    return null;
  }
  function setCachedPage(opts, result) {
    var key = pageKey(opts);
    var record = { savedAt: Date.now(), result: result };
    _pageMem.set(key, record);
    while (_pageMem.size > MEMORY_PAGE_MAX) _pageMem.delete(_pageMem.keys().next().value);
    var store = readPageStore();
    store.entries[key] = record;
    var keys = Object.keys(store.entries);
    while (keys.length > PAGE_CACHE_MAX_ENTRIES) { delete store.entries[keys.shift()]; keys = Object.keys(store.entries); }
    var serialized = JSON.stringify(store);
    while (serialized.length > PAGE_CACHE_MAX_BYTES && Object.keys(store.entries).length > 1) {
      delete store.entries[Object.keys(store.entries)[0]];
      serialized = JSON.stringify(store);
    }
    storeSet(PAGE_CACHE_KEY, serialized);
  }
  function invalidatePageCache() {
    _pageMem.clear();
    storeRemove(PAGE_CACHE_KEY);
    _totalMem = null;
  }
  // Prime page 1 from an already-fetched row set (used by sync.js when the
  // whole-set fetch succeeds but is too large to persist via writeCache).
  function primePageCache(rows, total) {
    if (!Array.isArray(rows) || !rows.length) return false;
    var page = rows.slice(0, DEFAULT_PAGE_SIZE);
    setCachedPage({ page: 1, pageSize: DEFAULT_PAGE_SIZE, sort: 'az' },
      { ok: true, rows: page, total: total, page: 1, pageSize: DEFAULT_PAGE_SIZE, source: 'live' });
    return true;
  }
  // A cached row is only usable while its page is fresh (same 10-min TTL
  // as getCachedPage). Without this check a row cached before a database
  // change (e.g. the photo seed) was served forever: fetchSpeciesById
  // returned the stale photo-less row and never queried the live DB, so a
  // species page showed "No verified photograph available" on one origin
  // (whose localStorage held the stale page) while another origin showed
  // the photo (photo-visibility bug, 2026-12-08).
  function rowEntryIsFresh(entry) {
    return !!entry && typeof entry.savedAt === 'number' &&
      (Date.now() - entry.savedAt) < PAGE_CACHE_TTL_MS;
  }
  function getCachedRowById(id) {
    var found = null;
    _pageMem.forEach(function (entry) {
      if (found) return;
      if (!rowEntryIsFresh(entry)) return;
      (entry.result.rows || []).forEach(function (r) { if (r && r.id === id) found = r; });
    });
    if (found) return found;
    var store = readPageStore();
    Object.keys(store.entries).forEach(function (k) {
      if (found) return;
      var entry = store.entries[k];
      if (!rowEntryIsFresh(entry)) return;
      ((entry.result || {}).rows || []).forEach(function (r) { if (r && r.id === id) found = r; });
    });
    return found;
  }

  // ---------- offline packs ----------
  function packUrl(file) {
    if (typeof document !== 'undefined' && document.baseURI) return new URL(file, document.baseURI).href;
    return file;
  }
  function packFetch(file) {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    return fetch(packUrl(file)).then(function (r) { return r && r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  var _manifestMem = null;
  async function loadPackManifest() {
    if (_manifestMem) return _manifestMem;
    var cached = storeParse(FACET_CACHE_KEY, null);
    if (cached && cached.savedAt && (Date.now() - cached.savedAt) < FACET_CACHE_TTL_MS && cached.manifest) {
      _manifestMem = cached.manifest;
      return _manifestMem;
    }
    var manifest = await packFetch('packs/manifest.json');
    if (!manifest || !Array.isArray(manifest.families)) {
      // Offline with an expired cached manifest: the stale snapshot is
      // still the honest best available (its generatedAt says how old).
      if (cached && cached.manifest && Array.isArray(cached.manifest.families)) { _manifestMem = cached.manifest; return _manifestMem; }
      return null;
    }
    _manifestMem = manifest;
    storeSet(FACET_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), manifest: manifest }));
    return manifest;
  }
  function getPackRows(familySlug) {
    var store = storeParse(PACK_CACHE_KEY, null);
    if (!store || !store.packs) return null;
    var pack = store.packs[familySlug];
    if (!pack || !Array.isArray(pack.species)) return null;
    if (pack.savedAt && (Date.now() - pack.savedAt) > PACK_CACHE_TTL_MS) return null;
    return pack.species;
  }
  // Every row from every downloaded (unexpired) pack, de-duplicated by id.
  function getAllPackRows() {
    var store = storeParse(PACK_CACHE_KEY, null);
    if (!store || !store.packs) return [];
    var rows = [];
    var seen = {};
    Object.keys(store.packs).forEach(function (slug) {
      var packRows = getPackRows(slug);
      if (!packRows) return;
      packRows.forEach(function (r) {
        if (validMappedRow(r) && !seen[r.id]) { seen[r.id] = true; rows.push(r); }
      });
    });
    return rows;
  }
  function findPackRow(id) {
    var rows = getAllPackRows();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].id === id || rows[i].slug === id) return rows[i];
    }
    return null;
  }
  function isOffline() {
    try { return typeof navigator !== 'undefined' && navigator.onLine === false; }
    catch (e) { return false; }
  }
  // Pack rows carry country NAMES; the browse filter carries a code.
  // Resolve code -> name from the cached country lookup first, then (only
  // when online) the live lookup. Unresolvable codes fall back to matching
  // the filter value itself against the names.
  async function packCountryName(code) {
    var cached = storeParse(COUNTRY_CACHE_KEY, null);
    var list = (cached && Array.isArray(cached.list)) ? cached.list : [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].code).toLowerCase() === String(code).toLowerCase()) return list[i].name;
    }
    if (isOffline()) return null;
    try {
      var countries = await getCountries();
      if (countries.ok && countries.byCode) {
        var entry = countries.byCode[code] || countries.byCode[String(code).toUpperCase()] || countries.byCode[String(code).toLowerCase()];
        if (entry) return entry.name;
      }
    } catch (e) { /* fall through to name matching */ }
    return null;
  }
  // The pack-side equivalent of buildPageQuery's filters, over mapped rows.
  function packRowMatches(r, o, countryName) {
    if (o.family && String(r.family || '').toLowerCase() !== o.family.toLowerCase()) return false;
    if (o.category && r.category !== o.category) return false;
    if (o.rating === 'venomous' && !(r.rating > 0)) return false;
    if (o.rating === 'non' && r.rating !== 0) return false;
    if (o.rating === 'high' && !(r.rating >= 4)) return false;
    if (o.rating === 'mild' && !(r.rating >= 1 && r.rating <= 2)) return false;
    if (o.rating === 'unknown' && !(r.rating === null || r.rating === undefined)) return false;
    // 'No venom' means verified non-venomous (rating 0, no inferred basis,
    // no venom types) — an empty venom array alone also matches every
    // inferred-venomous and venom-unknown checklist row, which must never
    // be presented as having no venom.
    if (o.venomType === '__none__' && !(r.rating === 0 && !r.venomBasis && !(r.venom || []).length)) return false;
    if (o.venomType && o.venomType !== '__none__' && (r.venom || []).indexOf(o.venomType) === -1) return false;
    if (o.profileScope === 'full' && !(r.note && r.habitat)) return false;
    if (o.photo === 'has' && !r.image) return false;
    if (o.photo === 'none' && r.image) return false;
    if (o.country) {
      var want = String(countryName || o.country).toLowerCase();
      var recorded = (r.countries || []).some(function (c) { return String(c).toLowerCase() === want; });
      if (!recorded) return false;
    }
    if (o.search) {
      var hay = [r.name, r.scientific, r.family, r.genus, r.category, r.bangla || '']
        .concat(r.altNames || []).join(' ').toLowerCase();
      if (hay.indexOf(o.search.toLowerCase()) === -1) return false;
    }
    return true;
  }
  // Total order for pack rows: the requested sort, then name / scientific
  // name / id, so equal ratings or names can never shuffle between pages.
  function comparePackRows(sort) {
    return function (a, b) {
      if (sort === 'low' || sort === 'high') {
        var ra = (a.rating === null || a.rating === undefined) ? null : a.rating;
        var rb = (b.rating === null || b.rating === undefined) ? null : b.rating;
        if (ra === null && rb !== null) return 1; // unknown venom last, both ways
        if (rb === null && ra !== null) return -1;
        if (ra !== null && rb !== null && ra !== rb) return sort === 'low' ? ra - rb : rb - ra;
      }
      return String(a.name || '').localeCompare(String(b.name || '')) ||
        String(a.scientific || '').localeCompare(String(b.scientific || '')) ||
        String(a.id || '').localeCompare(String(b.id || ''));
    };
  }
  // One filtered/sorted/paginated page from the downloaded packs, or null
  // when no relevant pack is downloaded (a family browse needs that
  // family's pack; other browses use every downloaded pack). The total is
  // the count within the downloaded packs — source:'pack' says so, and the
  // result is deliberately NOT page-cached, so a subset total can never be
  // served as the live total after reconnecting.
  async function fetchPackPage(o) {
    var rows;
    if (o.family) {
      rows = getPackRows(slugifyFamily(o.family));
      if (!rows) return null;
    } else {
      rows = getAllPackRows();
      if (!rows.length) return null;
    }
    var countryName = o.country ? await packCountryName(o.country) : null;
    var filtered = rows.filter(function (r) { return validMappedRow(r) && packRowMatches(r, o, countryName); });
    filtered.sort(comparePackRows(o.sort));
    var from = (o.page - 1) * o.pageSize;
    return { ok: true, rows: filtered.slice(from, from + o.pageSize), total: filtered.length, page: o.page, pageSize: o.pageSize, source: 'pack' };
  }
  function storePackRows(familySlug, species, generatedAt) {
    var store = storeParse(PACK_CACHE_KEY, null) || { packs: {} };
    if (!store.packs) store.packs = {};
    store.packs[familySlug] = { savedAt: Date.now(), generatedAt: generatedAt || null, species: species };
    var serialized = JSON.stringify(store);
    while (serialized.length > PACK_CACHE_MAX_BYTES && Object.keys(store.packs).length > 1) {
      delete store.packs[Object.keys(store.packs)[0]];
      serialized = JSON.stringify(store);
    }
    var persisted = storeSet(PACK_CACHE_KEY, serialized);
    // Honest persistence check: an oversized pack (e.g. Colubridae) can
    // exceed the localStorage quota, in which case storeSet fell back to
    // memory and the pack would vanish on reload — report that instead
    // of claiming it was saved offline. (The read-back alone cannot tell:
    // storeGet returns the in-memory shadow after a failed setItem.)
    if (!persisted) return false;
    try {
      var back = storeParse(PACK_CACHE_KEY, null);
      return !!(back && back.packs && back.packs[familySlug] &&
        Array.isArray(back.packs[familySlug].species) &&
        back.packs[familySlug].species.length === species.length);
    } catch (e) { return false; }
  }
  function slugifyFamily(name) {
    return String(name || '').toLowerCase().trim()
      .replace(/['']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'family';
  }
  // Download one family's offline pack, validate every row, and seed the
  // page cache + pack cache. Returns { ok, family, count } or { ok:false }.
  async function downloadPack(familySlug) {
    var slug = slugifyFamily(familySlug);
    var data = await packFetch('packs/' + slug + '.json');
    if (!data || !Array.isArray(data.species)) return err('pack-unavailable: packs/' + slug + '.json');
    // Pack rows are already in the mapped shape (see
    // scripts/generate_offline_packs.js) — validate them as mapped rows,
    // not DB rows (scientific, not scientific_name).
    var bad = data.species.filter(function (r) { return !validMappedRow(r); });
    if (bad.length) return err('pack-invalid: ' + bad.length + ' row(s) without id/scientific in packs/' + slug + '.json');
    var rows = data.species;
    if (!storePackRows(slug, rows, data.generatedAt || null)) return err('pack-too-large: packs/' + slug + '.json does not fit this browser\'s offline storage');
    setCachedPage({ page: 1, pageSize: DEFAULT_PAGE_SIZE, family: data.family || '', sort: 'az' },
      { ok: true, rows: rows.slice(0, DEFAULT_PAGE_SIZE), total: rows.length, page: 1, pageSize: DEFAULT_PAGE_SIZE, source: 'pack' });
    return { ok: true, family: data.family || slug, count: rows.length, source: 'pack', generatedAt: data.generatedAt || null, expiresInDays: 30 };
  }

  // ---------- query building ----------
  function escapeLike(term) {
    return String(term).replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
  }
  // Applies the filters of normalized opts to a PostgREST query builder.
  // Returns the builder (or { error } when the family name is unknown).
  // Pure builder manipulation — no network — so tests can assert the exact
  // query shape against a mock client.
  async function buildPageQuery(sb, o) {
    var cols = SPECIES_COLUMNS;
    if (o.country) cols += ',species_countries!inner(country_code)';
    if (o.photo === 'has') cols += ',species_images!inner(species_id)';
    else if (o.photo === 'none') cols += ',species_images!left(species_id)';
    var q = sb.from('species').select(cols, { count: 'exact' }).eq('archived', false).not('checklist_version', 'is', null); // checklist taxa only — the 7 legacy rows under old names are not separate taxa (see getTotalCount)
    if (o.search) {
      // Name search, plus family-name search: a term matching a family
      // (e.g. "Elapidae") returns that family's species too, as the
      // search placeholder promises. Country search stays on the
      // country filter (a join-wide OR is not expressible here).
      var term = escapeLike(o.search);
      var famIds = [];
      try {
        var allFams = await getFamilies();
        if (allFams.ok) {
          var needle = o.search.toLowerCase();
          (allFams.list || []).forEach(function (f) {
            if (f.name && f.name.toLowerCase().indexOf(needle) !== -1) famIds.push(f.id);
          });
        }
      } catch (e) { famIds = []; }
      if (famIds.length && /^[a-zA-Z0-9 ]+$/.test(o.search)) {
        q = q.or(SEARCH_TEXT_COL + '.ilike.%' + term + '%,family_id.in.(' + famIds.join(',') + ')');
      } else {
        q = q.ilike(SEARCH_TEXT_COL, '%' + term + '%');
      }
    }
    if (o.family) {
      var fams = await getFamilies();
      if (!fams.ok) return { error: fams.reason };
      var fid = fams.byName[o.family];
      if (fid === undefined || fid === null) return { error: 'unknown-family: ' + o.family };
      q = q.eq('family_id', fid);
    }
    if (o.category) q = q.eq('category', o.category);
    if (o.rating === 'venomous') q = q.gt('rating', 0);
    else if (o.rating === 'non') q = q.eq('rating', 0);
    else if (o.rating === 'high') q = q.gte('rating', 4);
    else if (o.rating === 'mild') q = q.gte('rating', 1).lte('rating', 2);
    else if (o.rating === 'unknown') q = q.is('rating', null);
    // See packRowMatches: 'No venom' is verified rating 0 only, never
    // merely an empty venom-type array (inferred/unknown rows have one too).
    if (o.venomType === '__none__') q = q.eq('venom', '{}').eq('rating', 0).is('venom_basis', null);
    else if (o.venomType) q = q.contains('venom', [o.venomType]);
    if (o.country) q = q.eq('species_countries.country_code', o.country);
    if (o.photo === 'none') q = q.is('species_images', null);
    if (o.profileScope === 'full') q = q.not('note', 'is', null).not('habitat', 'is', null);
    // Every sort ends in the unique id: common_name repeats and is NULL for
    // checklist rows, so without it range pages can repeat/skip rows
    // between requests (Postgres gives no order within ties).
    if (o.sort === 'low') {
      q = q.order('rating', { ascending: true, nullsFirst: false }).order('common_name', { ascending: true, nullsFirst: false }).order('scientific_name', { ascending: true }).order('id', { ascending: true });
    } else if (o.sort === 'high') {
      q = q.order('rating', { ascending: false, nullsFirst: false }).order('common_name', { ascending: true, nullsFirst: false }).order('scientific_name', { ascending: true }).order('id', { ascending: true });
    } else {
      q = q.order('common_name', { ascending: true, nullsFirst: false }).order('scientific_name', { ascending: true }).order('id', { ascending: true });
    }
    var from = (o.page - 1) * o.pageSize;
    q = q.range(from, from + o.pageSize - 1);
    return q;
  }

  async function fetchPageImages(sb, ids) {
    if (!ids.length) return {};
    var res;
    try {
      res = await sb.from('species_images').select(IMAGE_COLUMNS).in('species_id', ids).order('species_id').order('sort_order').order('url'); // (species_id,url) is unique — sort_order alone ties
    } catch (e) { return {}; }
    if (res.error || !Array.isArray(res.data)) return {};
    var bySpecies = {};
    res.data.forEach(function (im) { (bySpecies[im.species_id] = bySpecies[im.species_id] || []).push(im); });
    return bySpecies;
  }

  // ---------- public fetches ----------
  // One page of species for the browse list. Cache-first (page cache),
  // then the pack cache for a single-family browse, then the live DB.
  // Never throws; { ok:false } lets the caller render the static set.
  async function fetchSpeciesPage(opts) {
    var o = normalizeOpts(opts);
    var cached = getCachedPage(o);
    if (cached) return cached;
    // A downloaded offline pack serves a single-family browse without network.
    if (o.family && !o.search && !o.country && !o.category && !o.rating && !o.venomType && !o.photo && o.profileScope !== 'full') {
      var slug = slugifyFamily(o.family);
      var packRows = getPackRows(slug);
      if (packRows) {
        var sorted = packRows.slice().sort(comparePackRows(o.sort));
        var from = (o.page - 1) * o.pageSize;
        var result = { ok: true, rows: sorted.slice(from, from + o.pageSize), total: sorted.length, page: o.page, pageSize: o.pageSize, source: 'pack' };
        setCachedPage(o, result);
        return result;
      }
    }
    // Offline, a downloaded pack serves the filtered browse directly
    // (search/filters/sort/pagination applied to the pack rows) instead of
    // waiting for the live query to fail. Online behaviour is unchanged:
    // the pack is only a fallback when the DB cannot answer.
    if (isOffline()) {
      var offlinePack = await fetchPackPage(o);
      if (offlinePack) return offlinePack;
    }
    var sb = await client();
    if (!sb) {
      var unconfiguredPack = await fetchPackPage(o);
      return unconfiguredPack || err('not-configured');
    }
    var q;
    try { q = await buildPageQuery(sb, o); } catch (e) {
      var buildThrowPack = await fetchPackPage(o);
      return buildThrowPack || err('fetch-failed: ' + failMsg(e));
    }
    if (q && q.error) {
      if (String(q.error).indexOf('unknown-family:') === 0) {
        var empty = { ok: true, rows: [], total: 0, page: o.page, pageSize: o.pageSize, source: 'live' };
        setCachedPage(o, empty);
        return empty;
      }
      var buildFailPack = await fetchPackPage(o);
      return buildFailPack || err('fetch-failed: ' + q.error);
    }
    var res;
    try { res = await q; } catch (e) {
      var throwPack = await fetchPackPage(o);
      return throwPack || err('fetch-failed: ' + failMsg(e));
    }
    if (res.error) {
      var errorPack = await fetchPackPage(o);
      return errorPack || err('fetch-failed: ' + failMsg(res.error));
    }
    var rows = (res.data || []).filter(validPaginatedRow);
    var fams = await getFamilies();
    var famById = (fams.ok && fams.byId) || {};
    var ids = rows.map(function (r) { return r.id; });
    var imagesBySpecies = await fetchPageImages(sb, ids);
    // Recorded countries for the page rows, so browse cards show the
    // enriched distribution instead of "Range not yet verified" for the
    // 3,926 checklist-only species that have recorded countries (seed 007/008;
    // 4,245 of all 4,252 checklist species have a recorded country).
    var countriesBySpecies = {};
    var countryByCode = {};
    try {
      var linksRes = ids.length ? await sb.from('species_countries').select('species_id,country_code').in('species_id', ids).order('species_id').order('country_code') : null;
      if (linksRes && !linksRes.error && Array.isArray(linksRes.data)) {
        linksRes.data.forEach(function (l) { (countriesBySpecies[l.species_id] = countriesBySpecies[l.species_id] || []).push(l.country_code); });
        var countries = await getCountries();
        if (countries.ok) countryByCode = countries.byCode;
      }
    } catch (e) { countriesBySpecies = {}; }
    var mapped = rows.map(function (r) { return mapSpeciesRow(r, { familiesById: famById, imagesBySpecies: imagesBySpecies, countriesBySpecies: countriesBySpecies, countryByCode: countryByCode }); });
    var out = { ok: true, rows: mapped, total: typeof res.count === 'number' ? res.count : mapped.length, page: o.page, pageSize: o.pageSize, source: 'live' };
    setCachedPage(o, out);
    return out;
  }

  // One species by id/slug, with images, references and countries.
  // Checks the page cache first (a card already rendered has its row).
  async function fetchSpeciesById(id, opts) {
    var slug = String(id || '').trim();
    if (!slug) return err('not-found: empty id');
    var cachedRow = (opts && opts.fresh) ? null : getCachedRowById(slug);
    if (cachedRow) return { ok: true, species: cachedRow, source: 'cache' };
    // Downloaded offline packs are searched before the live DB, so a
    // species in a downloaded family opens offline (and instantly online).
    // opts.fresh keeps its meaning — live DB first — with the pack as the
    // fallback when the DB cannot answer.
    var packRow = findPackRow(slug);
    if (packRow && !(opts && opts.fresh)) return { ok: true, species: packRow, source: 'pack' };
    var packFallback = function () {
      return packRow ? { ok: true, species: packRow, source: 'pack' } : null;
    };
    var sb = await client();
    if (!sb) return packFallback() || err('not-configured');
    var res, images, refs, links, countries;
    try {
      res = await sb.from('species').select(SPECIES_COLUMNS).eq('archived', false).eq('id', slug).maybeSingle();
      if (res.error) return packFallback() || err('fetch-failed: ' + failMsg(res.error));
      if (!res.data) return packFallback() || err('not-found: ' + slug);
      var row = res.data;
      if (!validPaginatedRow(row)) return packFallback() || err('not-found: ' + slug);
      var lookups = {};
      var fams = await getFamilies();
      if (fams.ok) lookups.familiesById = fams.byId;
      images = await sb.from('species_images').select(IMAGE_COLUMNS).eq('species_id', slug).order('sort_order').order('url');
      if (!images.error && Array.isArray(images.data)) {
        lookups.imagesBySpecies = {};
        lookups.imagesBySpecies[slug] = images.data;
      }
      refs = await sb.from('species_references').select(REF_COLUMNS).eq('species_id', slug).order('title').order('url').order('id');
      if (!refs.error && Array.isArray(refs.data)) {
        lookups.refsBySpecies = {};
        lookups.refsBySpecies[slug] = refs.data;
      }
      links = await sb.from('species_countries').select('species_id,country_code').eq('species_id', slug).order('species_id').order('country_code');
      countries = await getCountries();
      if (!links.error && Array.isArray(links.data) && countries.ok) {
        lookups.countriesBySpecies = {};
        lookups.countriesBySpecies[slug] = links.data.map(function (l) { return l.country_code; });
        lookups.countryByCode = countries.byCode;
      }
      return { ok: true, species: mapSpeciesRow(row, lookups), source: 'live' };
    } catch (e) { return packFallback() || err('fetch-failed: ' + failMsg(e)); }
  }

  // One random species: exact count, random offset, single row.
  async function fetchRandomSpecies() {
    var total = await getTotalCount();
    if (!total.ok) return err(total.reason || 'not-configured');
    if (!total.total) return err('not-found: empty species table');
    var offset = Math.floor(Math.random() * total.total);
    var sb = await client();
    if (!sb) return err('not-configured');
    var res;
    try {
      res = await sb.from('species').select('id').eq('archived', false).not('checklist_version', 'is', null).order('id').range(offset, offset); // offset/total must use the same checklist set
    } catch (e) { return err('fetch-failed: ' + failMsg(e)); }
    if (res.error || !res.data || !res.data.length) return err('fetch-failed: random offset returned no row');
    return fetchSpeciesById(res.data[0].id);
  }

  // Facets for the browse UI: total + per-family counts. The offline-pack
  // manifest is the primary source (exact counts, computed once at pack
  // generation); the fallback is a live head count + family names without
  // counts (never a guessed count).
  async function fetchFacets() {
    var manifest = await loadPackManifest();
    if (manifest && typeof manifest.speciesCount === 'number' && Array.isArray(manifest.families)) {
      return { ok: true, total: manifest.speciesCount, families: manifest.families, source: 'packs' };
    }
    var total = await getTotalCount();
    if (!total.ok) return err(total.reason || 'not-configured');
    var fams = await getFamilies();
    var families = (fams.ok ? fams.list : []).map(function (f) { return { name: f.name, slug: slugifyFamily(f.name), count: null }; });
    return { ok: true, total: total.total, families: families, source: 'live' };
  }

  // Hero-stat counts: venomous (rating>0), non-venomous (rating=0) and
  // unknown (rating IS NULL). Three head queries — counts only, no rows.
  // All three are scoped to checklist taxa (checklist_version NOT NULL) so
  // they sum to the 4,252 checklist total: live values are 1,810 / 2,143 /
  // 299 (after seed 011 venom round 4: 319 verified + 374 species-level
  // sourced + 3,260 inferred). The 7 legacy rows are rated but are NOT
  // checklist taxa, so they are excluded here (unscoped, the split would
  // sum to the 4,259-row total instead — that mismatch is what
  // the user flagged on 2026-12-07: 879 + 854 does not add up to 4,252).
  async function fetchRatingCounts() {
    var sb = await client();
    if (!sb) return err('not-configured');
    try {
      var ven = await sb.from('species').select('id', { count: 'exact', head: true }).eq('archived', false).not('checklist_version', 'is', null).gt('rating', 0);
      var non = await sb.from('species').select('id', { count: 'exact', head: true }).eq('archived', false).not('checklist_version', 'is', null).eq('rating', 0);
      var unk = await sb.from('species').select('id', { count: 'exact', head: true }).eq('archived', false).not('checklist_version', 'is', null).is('rating', null);
      if (ven.error || non.error || unk.error) return err('fetch-failed: rating counts');
      return { ok: true, venomous: ven.count || 0, non: non.count || 0, unknown: unk.count || 0, source: 'live' };
    } catch (e) { return err('fetch-failed: ' + failMsg(e)); }
  }


  async function headCount(build) {
    var sb = await client(); if (!sb) return null;
    try { var res = await build(sb); if (res.error) return null; return typeof res.count === 'number' ? res.count : null; }
    catch (e) { return null; }
  }
  function checklistHead(sb, cols) {
    return sb.from('species').select(cols || 'id', { count: 'exact', head: true }).eq('archived', false).not('checklist_version', 'is', null);
  }
  async function fetchSiteStats() {
    var sb = await client(); if (!sb) return err('not-configured');
    var specs = {
      checklistSpecies: function () { return checklistHead(sb); },
      venomous: function () { return checklistHead(sb).gt('rating', 0); },
      nonVenomous: function () { return checklistHead(sb).eq('rating', 0); },
      venomUnknown: function () { return checklistHead(sb).is('rating', null); },
      familyInferredVenom: function () { return checklistHead(sb).eq('venom_basis', 'family_inferred'); },
      genusInferredVenom: function () { return checklistHead(sb).eq('venom_basis', 'genus_inferred'); },
      checklistNamed: function () { return checklistHead(sb).not('common_name', 'is', null); },
      checklistConservation: function () { return checklistHead(sb).not('conservation', 'is', null); },
      profiledChecklistSpecies: function () { return checklistHead(sb).not('note', 'is', null).not('habitat', 'is', null); },
      checklistWithPhoto: function () { return checklistHead(sb, 'id,species_images!inner(species_id)'); },
      checklistWithoutPhoto: function () { return checklistHead(sb, 'id,species_images!left(species_id)').is('species_images', null); }
    };
    var out = { ok: true, source: 'live' };
    var keys = Object.keys(specs);
    for (var i = 0; i < keys.length; i++) {
      var v = await headCount(specs[keys[i]]);
      if (v === null) return err('fetch-failed: site stats');
      out[keys[i]] = v;
    }
    out.inferredVenom = out.familyInferredVenom + out.genusInferredVenom;
    out.checklistUnnamed = out.checklistSpecies - out.checklistNamed;
    out.checklistNoConservation = out.checklistSpecies - out.checklistConservation;
    return out;
  }
  async function fetchAtlasChecklist() {
    var sb = await client(); if (!sb) return err('not-configured');
    var countriesRes = await getCountries(); if (!countriesRes.ok) return err(countriesRes.reason || 'countries-unavailable');
    var byCode = {};
    countriesRes.list.forEach(function (c) { byCode[c.code] = { code: c.code, name: c.name, continent: c.continent || '', total: 0, venomous: 0, mild: 0, non: 0, unknown: 0, inferred: 0, atRisk: 0, hasPhoto: 0, noPhoto: 0 }; });
    var speciesCountries = {}; var seenSpecies = {};
    try {
      for (var from = 0; ; from += 1000) {
        var res = await sb.from('species_countries')
          .select('country_code,species!inner(id,rating,venom_basis,conservation,checklist_version,archived)')
          .eq('species.archived', false).not('species.checklist_version', 'is', null)
          .order('country_code').order('species_id').range(from, from + 999); // (country_code,species_id) unique — country_code alone ties across range pages
        if (res.error) return err('fetch-failed: atlas links');
        var rows = res.data || [];
        rows.forEach(function (r) {
          var sp = r.species || {}; var bucket = byCode[r.country_code];
          if (!bucket || !sp.id) return;
          seenSpecies[sp.id] = true;
          (speciesCountries[sp.id] = speciesCountries[sp.id] || []).push(r.country_code);
          bucket.total++;
          if (sp.rating === null || sp.rating === undefined) bucket.unknown++;
          else if (sp.rating === 0) bucket.non++;
          else if (sp.rating <= 2) bucket.mild++;
          else bucket.venomous++;
          if (sp.venom_basis === 'family_inferred' || sp.venom_basis === 'genus_inferred') bucket.inferred++;
          if (['Critically Endangered','Endangered','Vulnerable'].indexOf(sp.conservation) >= 0) bucket.atRisk++;
        });
        if (rows.length < 1000) break;
      }
      var photoSpecies = {};
      for (var f2 = 0; ; f2 += 1000) {
        var ires = await sb.from('species_images').select('species_id').order('species_id').order('url').range(f2, f2 + 999); // (species_id,url) unique
        if (ires.error) return err('fetch-failed: atlas photos');
        var irows = ires.data || [];
        irows.forEach(function (r) { photoSpecies[r.species_id] = true; });
        if (irows.length < 1000) break;
      }
      Object.keys(speciesCountries).forEach(function (id) {
        speciesCountries[id].forEach(function (code) {
          if (photoSpecies[id]) byCode[code].hasPhoto++; else byCode[code].noPhoto++;
        });
      });
    } catch (e) { return err('fetch-failed: ' + failMsg(e)); }
    return { ok: true, source: 'live', totalSpecies: Object.keys(seenSpecies).length, countries: byCode };
  }

  var api = {
    isConfigured: isConfigured,
    isDbBrowseAvailable: isDbBrowseAvailable,
    getTotalCount: getTotalCount,
    fetchSpeciesPage: fetchSpeciesPage,
    fetchSpeciesById: fetchSpeciesById,
    fetchRandomSpecies: fetchRandomSpecies,
    fetchFacets: fetchFacets,
    fetchRatingCounts: fetchRatingCounts,
    fetchSiteStats: fetchSiteStats,
    fetchAtlasChecklist: fetchAtlasChecklist,
    getCountries: getCountries,
    downloadPack: downloadPack,
    loadPackManifest: loadPackManifest,
    getCachedPage: getCachedPage,
    getCachedRowById: getCachedRowById,
    primePageCache: primePageCache,
    invalidatePageCache: invalidatePageCache,
    slugifyFamily: slugifyFamily,
    // Test-only internals (pure functions; no network unless noted).
    _internals: {
      PAGE_CACHE_KEY: PAGE_CACHE_KEY,
      PACK_CACHE_KEY: PACK_CACHE_KEY,
      FACET_CACHE_KEY: FACET_CACHE_KEY,
      PAGE_CACHE_TTL_MS: PAGE_CACHE_TTL_MS,
      PACK_CACHE_TTL_MS: PACK_CACHE_TTL_MS,
      PAGE_CACHE_MAX_ENTRIES: PAGE_CACHE_MAX_ENTRIES,
      PAGE_CACHE_MAX_BYTES: PAGE_CACHE_MAX_BYTES,
      DB_BROWSE_THRESHOLD: DB_BROWSE_THRESHOLD,
      DEFAULT_PAGE_SIZE: DEFAULT_PAGE_SIZE,
      SPECIES_COLUMNS: SPECIES_COLUMNS,
      mapSpeciesRow: mapSpeciesRow,
      validPaginatedRow: validPaginatedRow,
      validMappedRow: validMappedRow,
      pageKey: pageKey,
      normalizeOpts: normalizeOpts,
      escapeLike: escapeLike,
      buildPageQuery: buildPageQuery,
      setCachedPage: setCachedPage,
      storePackRows: storePackRows,
      getPackRows: getPackRows,
      getAllPackRows: getAllPackRows,
      findPackRow: findPackRow,
      fetchPackPage: fetchPackPage,
      setClientOverride: function (c) { _clientOverride = c; },
      clearClientOverride: function () { _clientOverride = null; },
      clearMemoryCaches: function () { _pageMem.clear(); _familiesMem = null; _countriesMem = null; _manifestMem = null; _totalMem = null; }
    }
  };

  if (typeof window !== 'undefined') window.SnakeMeniaPagination = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
