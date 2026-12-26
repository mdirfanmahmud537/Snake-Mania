// Sync suite (V5.0 Phase 2+3) — published-content + dashboard sync.
// Tests supabase/sync.js against a MOCK Supabase client (no live backend:
// no credentials exist) and the unconfigured page boot (static data only).
// The mock records every query so tests can assert the exact tables,
// filters and write sequences the sync module issues.
//
// Run: node /tmp/test_sync.js
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

// Repo root first: the test runs from the repo, so __dirname/.. is the
// project dir (works on any machine, including the GitHub runner).
const DIR = path.resolve(__dirname, '..') + path.sep;
// Fallback for the /tmp-copy case: when run from /tmp, __dirname is /tmp;
// the project lives under ~/workspace.
const PROJECT = fs.existsSync(path.join(DIR, 'supabase/sync.js'))
  ? DIR
  : path.join(process.env.HOME || '/home/hatch', 'workspace/snake-mania/upgraded/snake-encyclopedia') + path.sep;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function collector() {
  const c = { pass: 0, fail: 0 };
  c.check = (name, ok, extra) => {
    console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
    if (ok) c.pass++; else c.fail++;
  };
  return c;
}

// ---------- mock Supabase client ----------
// `stub(table, q)` returns { data, error }. Every call is recorded in
// client.calls with table/op/filters so tests can assert query shapes.
function makeClient(stub) {
  const calls = [];
  function qb(table) {
    const q = {
      _table: table, _op: 'select', _filters: [], _cols: null, _rows: null, _patch: null,
      select(cols) { this._cols = cols; return this; },
      eq(col, val) { this._filters.push(['eq', col, val]); return this; },
      neq(col, val) { this._filters.push(['neq', col, val]); return this; },
      not(col, op, val) { this._filters.push(['not', col, op, val]); return this; },
      in(col, vals) { this._filters.push(['in', col, vals]); return this; },
      or(str) { this._filters.push(['or', str]); return this; },
      order(col, opts) { this._filters.push(['order', col, opts]); return this; },
      limit(n) { this._filters.push(['limit', n]); return this; },
      range(a, b) { this._filters.push(['range', a, b]); return this; },
      insert(rows) { this._op = 'insert'; this._rows = rows; return this; },
      update(patch) { this._op = 'update'; this._patch = patch; return this; },
      delete() { this._op = 'delete'; return this; },
      upsert(rows, opts) { this._op = 'upsert'; this._rows = rows; this._opts = opts; return this; },
      single() { return this._run().then((r) => ({ data: (r.data || [])[0] || null, error: r.error })); },
      maybeSingle() { return this._run().then((r) => ({ data: (r.data || [])[0] || null, error: r.error })); },
      then(resolve, reject) { return this._run().then(resolve, reject); },
      _run() {
        calls.push({ table, op: this._op, cols: this._cols, filters: this._filters.slice(), rows: this._rows, patch: this._patch });
        return Promise.resolve(stub(table, this));
      },
    };
    return q;
  }
  return {
    calls,
    from: (t) => qb(t),
    rpc: (name, args) => {
      calls.push({ rpc: name, args });
      return Promise.resolve(stub.rpc ? stub.rpc(name, args) : { data: 'uuid-1', error: null });
    },
    // Edge Functions (V8.0 §2: invokeDeleteAccount). A stub may define
    // stub.invoke(name, opts); the default pretends the delete-account
    // function completed the request. Tests that need a missing client
    // delete client.functions after makeClient.
    functions: {
      invoke: (name, opts) => {
        calls.push({ invoke: name, body: opts && opts.body });
        return Promise.resolve(stub.invoke ? stub.invoke(name, opts)
          : { data: { ok: true, status: 'completed', request_id: 'req-1' }, error: null });
      },
    },
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: () => {},
  };
}

function mockAuth(configured, client) {
  return {
    isConfigured: () => !!configured,
    loadClient: async () => client,
    getSession: async () => ({ configured: !!configured, session: null }),
    restoreSession: async () => ({ configured: !!configured, session: null, expired: false }),
    onAuthChange: () => () => {},
    getUserRole: async () => ({ configured: true, role: 'user' }),
    signOut: async () => ({}),
    signIn: async () => ({}),
    migrateGuestFavourites: async () => ({ migrated: 0 }),
    migrateGuestCollections: async () => ({ migrated: 0 }),
  };
}

// Boot a fresh jsdom window with data.js + sync.js (+ optional extra files).
// `auth` is installed as window.SnakeMeniaAuth BEFORE sync.js loads.
function bootSync(auth, extraFiles) {
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', (e) => { errors.push(String((e && e.message) || e)); });
  const dom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>', {
    url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  });
  const { window } = dom;
  window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  if (auth) window.SnakeMeniaAuth = auth;
  const load = (f) => {
    const s = window.document.createElement('script');
    s.textContent = fs.readFileSync(path.join(PROJECT, f), 'utf8');
    window.document.body.appendChild(s);
  };
  for (const f of ['data.js', 'supabase/sync.js'].concat(extraFiles || [])) load(f);
  return { window, Sync: window.SnakeMeniaSync, errors };
}

// ---------- fixture data ----------
function speciesRow(i) {
  return {
    id: i === 0 ? 'king-cobra' : 'mock-' + i,
    common_name: i === 0 ? 'King Cobra' : 'Mock Snake ' + i,
    scientific_name: i === 0 ? 'Ophiophagus hannah' : 'Mockus testus ' + i,
    family_id: 1, category: 'Elapid', status: 'Venomous',
    rating: 5, rating_label: 'Very high potential severity',
    venom: ['Neurotoxic'], note: 'Mock note ' + i, region: 'Asia',
    habitat: 'Forest', diet: 'Other snakes', behavior: 'Terrestrial',
    length: '3.0–4.0 m', activity: 'Diurnal', conservation: 'Vulnerable',
    verification: 'editorial', last_reviewed: '2026-12-01', archived: false,
    updated_at: '2026-12-01T00:00:00Z',
  };
}
function liveStub() {
  return (table, q) => {
    if (table === 'species' && q._cols === 'updated_at') {
      return { data: [{ updated_at: '2026-12-01T00:00:00Z' }], error: null };
    }
    if (table === 'species') {
      const rows = [];
      for (let i = 0; i < 326; i++) rows.push(speciesRow(i));
      return { data: rows, error: null };
    }
    if (table === 'families') return { data: [{ id: 1, name: 'Elapidae' }, { id: 2, name: 'Viperidae' }], error: null };
    if (table === 'species_images') {
      return { data: [{ species_id: 'king-cobra', url: 'https://example.com/kc.jpg', credit: 'Tester', license: 'CC BY 4.0', source_url: 'https://example.com/kc', is_primary: true, sort_order: 0 }], error: null };
    }
    if (table === 'species_references') return { data: [], error: null }; // seed has zero references
    if (table === 'species_countries') return { data: [{ species_id: 'king-cobra', country_code: 'bd' }], error: null };
    if (table === 'countries') return { data: [{ code: 'bd', name: 'Bangladesh', continent: 'Asia' }], error: null };
    if (table === 'app_settings') return { data: [], error: null };
    if (table === 'content_versions') return { data: [], error: null };
    if (table === 'admin_audit_logs') return { data: [], error: null };
    if (table === 'favourites') return { data: [], error: null };
    return { data: [], error: null };
  };
}

async function run() {
  const c = collector();

  // ---- 1. Unconfigured: fetchPublishedSpecies fails cleanly, static data renders 326 ----
  {
    const { window, Sync } = bootSync(mockAuth(false, null));
    const r = await Sync.fetchPublishedSpecies();
    c.check('unconfigured fetchPublishedSpecies returns {ok:false} cleanly (no throw)',
      r && r.ok === false && r.reason === 'not-configured', JSON.stringify(r));
    c.check('unconfigured getContentVersion returns {ok:false}',
      (await Sync.getContentVersion()).ok === false);
    c.check('unconfigured subscribeSpeciesChanges returns a callable unsubscribe',
      typeof Sync.subscribeSpeciesChanges(function () {}) === 'function');
    c.check('unconfigured publishSpeciesEdit returns {ok:false}',
      (await Sync.publishSpeciesEdit('king-cobra', { note: 'x' }, 'u1')).ok === false);
    // Static page boot (helpers-style): 326 species, offline badge, no JS errors.
    const { boot } = require(path.join(PROJECT, 'tests/helpers.js'));
    const b = boot('http://localhost/', null, ['data.js', 'script.js']);
    await sleep(50);
    // data.js declares `const SNAKES` — a global binding, not a window
    // property — so read it through eval, like the page's own code does.
    const staticCount = b.window.eval('typeof SNAKES !== "undefined" ? SNAKES.length : 0');
    c.check('unconfigured page renders static data: 326 species',
      staticCount === 326, 'got ' + staticCount);
    const badge = b.window.document.getElementById('netStatus');
    c.check('unconfigured page shows offline badge',
      badge && /(Offline|Database unavailable)/.test(badge.textContent), badge && badge.textContent);
    c.check('unconfigured page boot has no JS errors', b.errors.length === 0, b.errors.slice(0, 2).join(' | '));
  }

  // ---- 2. Configured live fetch: mapping + counts ----
  {
    const client = makeClient(liveStub());
    const { Sync } = bootSync(mockAuth(true, client));
    const r = await Sync.fetchPublishedSpecies({ force: true });
    c.check('configured fetchPublishedSpecies ok:true with 326 species',
      r.ok === true && r.species && r.species.length === 326, 'got ' + (r.species && r.species.length));
    const kc = (r.species || []).find((s) => s.id === 'king-cobra');
    c.check('mapped species: DB name/family resolved (King Cobra / Elapidae)',
      kc && kc.name === 'King Cobra' && kc.family === 'Elapidae', kc && kc.name + ' / ' + kc.family);
    c.check('mapped species: countries are NAMES from the countries table (Bangladesh)',
      kc && kc.countries && kc.countries.includes('Bangladesh'), JSON.stringify(kc && kc.countries));
    c.check('mapped species: continents derived from DB country links (Asia)',
      kc && kc.continents && kc.continents.includes('Asia'), JSON.stringify(kc && kc.continents));
    c.check('mapped species: primary DB image + credit + licence win',
      kc && kc.image === 'https://example.com/kc.jpg' && kc.imageCredit === 'Tester' && kc.imageLicense === 'CC BY 4.0',
      kc && kc.image + ' / ' + kc.imageCredit);
    c.check('mapped species: references fall back to static data.js when DB has none',
      kc && Array.isArray(kc.references) && kc.references.length >= 1, 'refs=' + (kc && kc.references.length));
    c.check('mapped species: bangla + altNames enriched from static data.js',
      kc && kc.bangla === 'রাজগোখরা', 'bangla=' + (kc && kc.bangla));
    c.check('species query filters archived=false (publication gate)',
      client.calls.some((x) => x.table === 'species' && x.filters.some((f) => f[0] === 'eq' && f[1] === 'archived' && f[2] === false)),
      JSON.stringify(client.calls.filter((x) => x.table === 'species').map((x) => x.filters)));
    c.check('all mapped species pass the shape check (id/name/scientific)',
      r.species.every((s) => s.id && s.name && s.scientific));
  }

  // ---- 3. Live fetch failure: clean {ok:false}, no throw, static data untouched ----
  {
    const badClient = makeClient(() => ({ data: null, error: { message: 'RLS denied' } }));
    const { Sync } = bootSync(mockAuth(true, badClient));
    let r;
    try { r = await Sync.fetchPublishedSpecies({ force: true }); } catch (e) { r = { threw: true }; }
    c.check('failed live fetch returns {ok:false} and never throws',
      r && r.ok === false && !r.threw, JSON.stringify(r));
  }

  // ---- 4. Cache: fresh cache served without network; stale refetches; invalidate clears ----
  {
    const client = makeClient(liveStub());
    const { window, Sync } = bootSync(mockAuth(true, client));
    const before = client.calls.length;
    const r1 = await Sync.fetchPublishedSpecies({ force: true });
    c.check('first fetch is live', r1.ok && r1.source === 'live', r1.source);
    const callsAfterFirst = client.calls.length;
    const r2 = await Sync.fetchPublishedSpecies();
    c.check('second fetch serves the fresh cache (no new network calls)',
      r2.ok && r2.source === 'cache' && client.calls.length === callsAfterFirst,
      'source=' + r2.source + ' calls=' + client.calls.length + ' vs ' + callsAfterFirst);
    c.check('cached species are the live set (326)', r2.species.length === 326);
    // Age the cache past the 24h TTL -> next fetch goes live again.
    const raw = JSON.parse(window.localStorage.getItem(Sync._internals.CACHE_KEY));
    raw.fetchedAt = Date.now() - Sync._internals.CACHE_TTL_MS - 1000;
    window.localStorage.setItem(Sync._internals.CACHE_KEY, JSON.stringify(raw));
    const callsBeforeStale = client.calls.length;
    const r3 = await Sync.fetchPublishedSpecies();
    c.check('stale cache refetches live', r3.ok && r3.source === 'live' && client.calls.length > callsBeforeStale, r3.source);
    Sync.invalidateCache();
    c.check('invalidateCache clears the cache', window.localStorage.getItem(Sync._internals.CACHE_KEY) === null);
    void before;
  }

  // ---- 5. Content version: app_settings value, else max(updated_at) ----
  {
    const clientV = makeClient((table, q) => {
      if (table === 'app_settings') return { data: [{ value: 7 }], error: null };
      return { data: [], error: null };
    });
    const { Sync: SyncV } = bootSync(mockAuth(true, clientV));
    const v = await SyncV.getContentVersion();
    c.check('getContentVersion reads app_settings number', v.ok && v.version === 7 && v.source === 'app_settings', JSON.stringify(v));

    const clientF = makeClient(liveStub()); // app_settings empty -> fallback
    const { Sync: SyncF } = bootSync(mockAuth(true, clientF));
    const vf = await SyncF.getContentVersion();
    c.check('getContentVersion falls back to max(updated_at) when unset',
      vf.ok && vf.version === '2026-12-01T00:00:00Z' && vf.source === 'max-updated-at', JSON.stringify(vf));
  }

  // ---- 6. Merge helpers (pure) ----
  {
    const { Sync } = bootSync(mockAuth(false, null));
    const I = Sync._internals;
    c.check('mergeIdLists: local [a,b] + cloud [b,c] = [a,b,c], no duplicates',
      JSON.stringify(I.mergeIdLists(['a', 'b'], ['b', 'c'])) === JSON.stringify(['a', 'b', 'c']));
    const mergedCols = I.mergeCollections(
      [{ id: 'c1', name: 'Desert', speciesIds: ['x'] }],
      [{ id: 'uuid-1', name: 'desert', speciesIds: ['y'] }]);
    c.check('mergeCollections: same-name union keeps the cloud id',
      mergedCols.length === 1 && mergedCols[0].id === 'uuid-1' && JSON.stringify(mergedCols[0].speciesIds) === JSON.stringify(['y', 'x']),
      JSON.stringify(mergedCols));
    const renamed = I.mergeCollections(
      [{ id: 'uuid-1', name: 'Desert Nights', speciesIds: ['x'] }],
      [{ id: 'uuid-1', name: 'Desert', speciesIds: ['y'] }]);
    c.check('mergeCollections: rename by cloud id does not duplicate',
      renamed.length === 1 && renamed[0].name === 'Desert Nights', JSON.stringify(renamed));
    c.check('mergeCollections: name-only match keeps the cloud name (no guest rename)',
      mergedCols[0].name === 'desert', JSON.stringify(mergedCols));
    const carried = I.mergeCollections(
      [{ id: 'c9', name: 'New', speciesIds: [], description: 'mine', is_public: true }],
      [{ id: 'uuid-1', name: 'Desert', speciesIds: ['y'], description: 'dry places', is_public: true }]);
    c.check('mergeCollections: description/is_public carried for cloud and local-only collections',
      carried[0].description === 'dry places' && carried[0].is_public === true
        && carried[1].description === 'mine' && carried[1].is_public === true,
      JSON.stringify(carried));
    const rekeyed = I.mergeCollections(
      [{ id: 'uuid-1', name: 'Desert Nights', speciesIds: [] },
       { id: 'c2', name: 'Desert', speciesIds: ['z'] },
       { id: 'c3', name: 'desert nights', speciesIds: ['w'] }],
      [{ id: 'uuid-1', name: 'Desert', speciesIds: ['y'] }]);
    c.check('mergeCollections: id-matched rename re-keys byName (old name no longer matches, new name does)',
      rekeyed.length === 2 && rekeyed[0].name === 'Desert Nights'
        && JSON.stringify(rekeyed[0].speciesIds) === JSON.stringify(['y', 'w'])
        && rekeyed[1].name === 'Desert',
      JSON.stringify(rekeyed));
    const journalMerged = I.mergeJournalEntries(
      [{ id: 'j1', date: '2026-12-01', notes: 'local newer', updatedAt: '2026-12-02T00:00:00.000Z' },
       { id: 'j2', date: '2026-12-01', notes: 'local older', updatedAt: '2026-11-01T00:00:00.000Z' },
       { id: 'j3', date: '2026-12-01', notes: 'local no stamp' }],
      [{ id: 'j1', date: '2026-12-01', notes: 'cloud older', updatedAt: '2026-12-01T00:00:00.000Z' },
       { id: 'j2', date: '2026-12-01', notes: 'cloud newer', updatedAt: '2026-12-01T00:00:00.000Z' },
       { id: 'j3', date: '2026-12-01', notes: 'cloud stamped', updatedAt: '2026-12-01T00:00:00.000Z' }]);
    const journalById = {};
    journalMerged.forEach((e) => { journalById[e.id] = e.notes; });
    c.check('mergeJournalEntries: newer updatedAt wins per id; unstamped local loses to stamped cloud',
      journalById.j1 === 'local newer' && journalById.j2 === 'cloud newer' && journalById.j3 === 'cloud stamped',
      JSON.stringify(journalById));
    const fromRow = I.journalFromRow({ id: 'j9', title: 'T', body: 'Country: Bangladesh\nsaw one', species_id: 'king-cobra', created_at: '2026-11-15T00:00:00.000Z', updated_at: '2026-12-01T10:00:00.000Z' });
    c.check('journalFromRow: carries updatedAt (and splits country/notes)',
      fromRow.updatedAt === '2026-12-01T10:00:00.000Z' && fromRow.country === 'Bangladesh' && fromRow.notes === 'saw one',
      JSON.stringify(fromRow));
    const h = I.mergeQuizHistory(
      [{ date: '2026-12-01', diff: 'mixed', daily: false, score: 4, total: 5 }],
      [{ date: '2026-12-01', diff: 'mixed', daily: false, score: 4, total: 5 }, { date: '2026-11-30', diff: 'expert', daily: false, score: 6, total: 8 }]);
    c.check('mergeQuizHistory: identical runs deduped, newest first',
      h.length === 2 && h[0].date === '2026-12-01', JSON.stringify(h.map((x) => x.date)));
    const stats = I.mergeQuizStats({ totalQ: 99, correctQ: 99, cobraCorrect: 2, days: ['2026-12-01'], badges: ['first-quiz'] },
      { totalQ: 50, correctQ: 40, cobraCorrect: 5, days: ['2026-11-30'], badges: ['perfect'] }, h);
    c.check('mergeQuizStats: totals never shrink — larger side pair wins (99/99, not the 13/10 history sums), cobra max, days/badges union',
      stats.totalQ === 99 && stats.correctQ === 99 && stats.cobraCorrect === 5 && stats.days.length === 2 && stats.badges.length === 2,
      JSON.stringify(stats));
    // Totals-never-shrink guards: cloud larger, history larger than
    // both sides, and the pair rule (no mixing one side's total with
    // the other's correct count).
    const cloudBigger = I.mergeQuizStats({ totalQ: 50, correctQ: 40 }, { totalQ: 99, correctQ: 90 }, h);
    c.check('mergeQuizStats: cloud-larger totals win (99/90 over local 50/40)',
      cloudBigger.totalQ === 99 && cloudBigger.correctQ === 90, JSON.stringify(cloudBigger));
    const historyBigger = I.mergeQuizStats({ totalQ: 5, correctQ: 5 }, { totalQ: 8, correctQ: 4 }, h);
    c.check('mergeQuizStats: totals floored at the merged history sums (13/10)',
      historyBigger.totalQ === 13 && historyBigger.correctQ === 10, JSON.stringify(historyBigger));
    const pairRule = I.mergeQuizStats({ totalQ: 50, correctQ: 40 }, { totalQ: 99, correctQ: 10 }, h);
    c.check('mergeQuizStats: totalQ/correctQ stay a pair from the larger-totalQ side (99/10, not 99/40)',
      pairRule.totalQ === 99 && pairRule.correctQ === 10, JSON.stringify(pairRule));
    c.check('mergeRecentIds: local-first, capped at 10',
      I.mergeRecentIds(['a', 'b'], ['b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']).length === 10);
    const mapped = I.mapSpeciesRow(
      { id: 'mock-x', common_name: 'No Photo Snake', scientific_name: 'Mockus nophoto', family_id: 999, category: 'Colubrid', status: 'Non-venomous', rating: 0, rating_label: 'Non-venomous', venom: [], note: '', region: '', habitat: '', diet: '', behavior: '', length: '', activity: '', conservation: '', verification: 'editorial', last_reviewed: null, archived: false },
      {}, {}, {}, {}, {}, {});
    c.check('mapSpeciesRow survives missing image/countries/references without throwing',
      mapped && mapped.id === 'mock-x' && mapped.image === null && mapped.countries.length === 0 && mapped.references.length === 0);
  }

  // ---- 7. Favourites merge + unfavourite removes from BOTH sides ----
  {
    const client = makeClient((table, q) => {
      if (table === 'favourites' && q._op === 'select') return { data: [{ species_id: 'b' }, { species_id: 'c' }], error: null };
      return { data: [], error: null };
    });
    const { Sync } = bootSync(mockAuth(true, client));
    const r = await Sync.mergeFavourites('user-1', ['a', 'b']);
    c.check('mergeFavourites: local [a,b] + cloud [b,c] = [a,b,c]',
      r.ok && JSON.stringify(r.ids) === JSON.stringify(['a', 'b', 'c']), JSON.stringify(r));
    const upsert = client.calls.find((x) => x.table === 'favourites' && x.op === 'upsert');
    c.check('mergeFavourites writes the union to the cloud (upsert a,b,c)',
      !!upsert && upsert.rows.length === 3, JSON.stringify(upsert && upsert.rows));
    // Unfavourite 'b': sync the reduced set and confirm a delete is issued
    // for exactly the dropped id (plain .eq() filter, not a `not in` query).
    client.calls.length = 0;
    const r2 = await Sync.syncFavourites('user-1', ['a', 'c']);
    const del = client.calls.find((x) => x.table === 'favourites' && x.op === 'delete');
    c.check('unfavourite removes from the cloud too (delete call issued for the dropped id)',
      r2.ok && !!del && del.filters.some((f) => f[0] === 'eq' && f[1] === 'species_id' && f[2] === 'b'),
      JSON.stringify(client.calls.map((x) => [x.op, x.filters])));
  }

  // ---- 7b. Collection rename reaches the cloud; journal edits + dates sync ----
  {
    const client = makeClient((table, q) => {
      if (table === 'collections' && q._op === 'select') {
        return { data: [{ id: 'uuid-1', name: 'Desert', description: 'dry places', is_public: true }], error: null };
      }
      if (table === 'collection_items' && q._op === 'select') return { data: [{ species_id: 'y' }], error: null };
      return { data: [], error: null };
    });
    const { Sync } = bootSync(mockAuth(true, client));
    const r = await Sync.syncCollections('user-1', [{ id: 'uuid-1', name: 'Desert Nights', speciesIds: ['x'] }]);
    const ren = client.calls.find((x) => x.table === 'collections' && x.op === 'update');
    c.check('syncCollections: id-matched rename issues a collections UPDATE with the new name',
      r.ok === true && !!ren && ren.patch && ren.patch.name === 'Desert Nights'
        && ren.filters.some((f) => f[0] === 'eq' && f[1] === 'id' && f[2] === 'uuid-1')
        && ren.filters.some((f) => f[0] === 'eq' && f[1] === 'user_id' && f[2] === 'user-1'),
      JSON.stringify(client.calls.filter((x) => x.table === 'collections')));
    c.check('syncCollections: merged rename keeps cloud description/is_public',
      r.collections.length === 1 && r.collections[0].name === 'Desert Nights'
        && r.collections[0].description === 'dry places' && r.collections[0].is_public === true,
      JSON.stringify(r.collections));

    const failClient = makeClient((table, q) => {
      if (table === 'collections' && q._op === 'select') {
        return { data: [{ id: 'uuid-1', name: 'Desert', description: '', is_public: false }], error: null };
      }
      if (table === 'collections' && q._op === 'update') return { data: null, error: { message: 'rename denied' } };
      if (table === 'collection_items' && q._op === 'select') return { data: [], error: null };
      return { data: [], error: null };
    });
    const { Sync: SyncFail } = bootSync(mockAuth(true, failClient));
    const rf = await SyncFail.syncCollections('user-1', [{ id: 'uuid-1', name: 'Desert Nights', speciesIds: [] }]);
    c.check('syncCollections: a failed rename update is surfaced (ok:false), never swallowed',
      rf.ok === false && /rename denied/.test(rf.error || '') && rf.collections[0].name === 'Desert Nights',
      JSON.stringify(rf));
  }
  {
    const client = makeClient((table, q) => {
      if (table === 'journals' && q._op === 'select') {
        return { data: [{ id: 'uuid-j1', title: 'Old title', body: 'Country: Bangladesh\nold notes', species_id: 'king-cobra', created_at: '2026-11-01T00:00:00.000Z', updated_at: '2026-11-02T00:00:00.000Z' }], error: null };
      }
      if (table === 'journals' && q._op === 'insert') return { data: [{ id: 'uuid-j2' }], error: null };
      return { data: [], error: null };
    });
    const { Sync } = bootSync(mockAuth(true, client));
    const r = await Sync.syncJournals('user-1', [
      { id: 'uuid-j1', date: '2026-11-01', title: 'New title', speciesId: 'monocled-cobra', country: 'Bangladesh', notes: 'new notes', updatedAt: '2026-12-01T00:00:00.000Z' },
      { id: 'jlocal', date: '2026-11-15', speciesId: 'king-cobra', country: 'Bangladesh', notes: 'backdated entry', updatedAt: '2026-12-01T00:00:00.000Z' },
    ]);
    const upd = client.calls.find((x) => x.table === 'journals' && x.op === 'update');
    c.check('syncJournals: newer local entry updates title/body/species_id on the cloud row',
      r.ok === true && !!upd && upd.patch.title === 'New title'
        && upd.patch.body === 'Country: Bangladesh\nnew notes'
        && upd.patch.species_id === 'monocled-cobra'
        && upd.filters.some((f) => f[0] === 'eq' && f[1] === 'id' && f[2] === 'uuid-j1')
        && upd.filters.some((f) => f[0] === 'eq' && f[1] === 'user_id' && f[2] === 'user-1'),
      JSON.stringify(client.calls.filter((x) => x.table === 'journals')));
    const ins = client.calls.find((x) => x.table === 'journals' && x.op === 'insert');
    const insRow = ins && (Array.isArray(ins.rows) ? ins.rows[0] : ins.rows);
    c.check('syncJournals: insert carries created_at from the entry date (backdated entry keeps its date)',
      !!insRow && insRow.created_at === '2026-11-15T00:00:00.000Z' && insRow.species_id === 'king-cobra',
      JSON.stringify(insRow));
    c.check('syncJournals: merged entries carry updatedAt and the new cloud id',
      r.entries.some((e) => e.id === 'uuid-j1' && e.updatedAt === '2026-12-01T00:00:00.000Z')
        && r.entries.some((e) => e.id === 'uuid-j2'),
      JSON.stringify(r.entries));
  }
  {
    // Quiz write-through merge: cloud totals (99/99) must survive a
    // stale local copy (50/40) — the saveQuizPrefs overwrite used to
    // shrink them.
    const client = makeClient((table, q) => {
      if (table === 'user_preferences' && q._op === 'select') {
        return { data: [{ prefs: { quiz_history: [], quiz_stats: { totalQ: 99, correctQ: 99, cobraCorrect: 1, days: [], badges: [] } } }], error: null };
      }
      return { data: [], error: null };
    });
    const { Sync } = bootSync(mockAuth(true, client));
    const r = await Sync.syncQuizPrefs('user-1',
      [{ date: '2026-12-01', diff: 'mixed', daily: false, score: 4, total: 5 }],
      { totalQ: 50, correctQ: 40, cobraCorrect: 0, days: [], badges: [] });
    const up = client.calls.find((x) => x.table === 'user_preferences' && x.op === 'upsert');
    const upRow = up && (Array.isArray(up.rows) ? up.rows[0] : up.rows);
    c.check('syncQuizPrefs: totals never shrink through the merge (cloud 99/99 survives local 50/40)',
      r.ok === true && r.stats.totalQ === 99 && r.stats.correctQ === 99
        && upRow && upRow.prefs.quiz_stats.totalQ === 99 && upRow.prefs.quiz_stats.correctQ === 99,
      JSON.stringify(r.stats) + ' ' + JSON.stringify(upRow && upRow.prefs.quiz_stats));
  }

  // ---- 8. Account-switch isolation via namespaced keys ----
  {
    const { window, Sync } = bootSync(mockAuth(false, null));
    const keyA = Sync.localKey('snake-menia-favs', '11111111-1111-1111-1111-111111111111');
    const keyB = Sync.localKey('snake-menia-favs', '22222222-2222-2222-2222-222222222222');
    c.check('localKey differs per user id', keyA !== keyB && keyA !== 'snake-menia-favs', keyA + ' vs ' + keyB);
    c.check('guest key stays un-namespaced', Sync.localKey('snake-menia-favs', null) === 'snake-menia-favs');
    window.localStorage.setItem(keyA, JSON.stringify(['king-cobra']));
    c.check('user A data is invisible under user B key',
      window.localStorage.getItem(keyB) === null);
    c.check('same user id always maps to the same key (stable hash)',
      Sync.localKey('snake-menia-favs', '11111111-1111-1111-1111-111111111111') === keyA);
  }

  // ---- 9. publishSpeciesEdit: ONE atomic RPC; failure is honest ----
  // V7.0 (011), V8.0 (017): the client no longer issues separate species
  // UPDATE + content_versions INSERT + app_settings upsert + audit
  // INSERT calls (any of which could fail while the others succeeded).
  // It reads the current version, then calls the publish_species_edit
  // RPC once; the RPC does the update + version row + bump + audit in
  // ONE server transaction, so a failure changes NOTHING. 017 replaced
  // the 011 species-specific advisory lock with a GLOBAL row lock on
  // the single app_settings content_version row, and the RPC returns
  // the global version as content_version — the per-species optimistic
  // version (version) and the global version (content_version) are
  // DIFFERENT numbers and must not be confused (sync.js used to copy
  // data.version into both fields). The tests therefore assert the
  // single rpc call (with the right args), the contentVersion mapping,
  // and the ABSENCE of separate table writes.
  {
    // The RPC stub returns the real 017 shape: { version, content_version, action }.
    const client = makeClient(Object.assign((table, q) => {
      if (table === 'content_versions' && q._op === 'select') return { data: [], error: null };
      return { data: [], error: null };
    }, {
      rpc: (name, args) => ({ data: { version: 1, content_version: 7, action: 'species.update' }, error: null }),
    }));
    const { Sync } = bootSync(mockAuth(true, client));
    const r = await Sync.publishSpeciesEdit('king-cobra', { note: 'Updated note', rating: 5 }, 'admin-1');
    c.check('publishSpeciesEdit ok:true with version 1 and contentVersion 7 (017 global version, NOT the species version)',
      r.ok === true && r.version === 1 && r.contentVersion === 7, JSON.stringify(r));
    const rpcCalls = client.calls.filter((x) => x.rpc === 'publish_species_edit');
    c.check('publishSpeciesEdit issues exactly ONE atomic rpc call',
      rpcCalls.length === 1 && rpcCalls[0].args.p_species_id === 'king-cobra'
        && rpcCalls[0].args.p_expected_version === 0
        && rpcCalls[0].args.p_patch.note === 'Updated note'
        && rpcCalls[0].args.p_patch.rating === 5
        && rpcCalls[0].args.p_actor === 'admin-1'
        && rpcCalls[0].args.p_action === 'species.update',
      JSON.stringify(rpcCalls));
    c.check('publishSpeciesEdit reads the current version first (optimistic lock)',
      client.calls.some((x) => x.table === 'content_versions' && x.op === 'select'));
    c.check('publishSpeciesEdit issues NO separate species update (update is inside the RPC)',
      !client.calls.some((x) => x.table === 'species'));
    c.check('publishSpeciesEdit issues NO separate content_versions insert (version row is inside the RPC)',
      !client.calls.some((x) => x.table === 'content_versions' && x.op !== 'select'));
    c.check('publishSpeciesEdit issues NO separate app_settings write (bump is inside the RPC)',
      !client.calls.some((x) => x.table === 'app_settings'));
    c.check('publishSpeciesEdit issues NO separate audit insert (audit is inside the RPC)',
      !client.calls.some((x) => x.table === 'admin_audit_logs'));

    const badClient = makeClient(Object.assign((table, q) => {
      if (table === 'content_versions' && q._op === 'select') return { data: [], error: null };
      return { data: [], error: null };
    }, {
      rpc: (name, args) => ({ data: null, error: { message: 'RLS: not an admin' } }),
    }));
    const { Sync: SyncBad } = bootSync(mockAuth(true, badClient));
    const rb = await SyncBad.publishSpeciesEdit('king-cobra', { note: 'x' }, 'user-9');
    c.check('publishSpeciesEdit failure returns ok:false with the exact DB error',
      rb.ok === false && /not an admin/.test(rb.error || ''), JSON.stringify(rb));
    c.check('failed edit writes NO version/audit rows (only the version-read select + the failed rpc)',
      !badClient.calls.some((x) => (x.table === 'content_versions' || x.table === 'admin_audit_logs') && x.op !== 'select')
        && !badClient.calls.some((x) => x.table === 'species' || x.table === 'app_settings'));
  }

  // ---- 10. createSpeciesDraft: slug uniqueness + draft flag ----
  {
    const clientTaken = makeClient((table, q) => {
      if (table === 'species' && q._op === 'select') return { data: [{ id: 'king-cobra' }], error: null };
      return { data: [], error: null };
    });
    const { Sync: SyncTaken } = bootSync(mockAuth(true, clientTaken));
    const rt = await SyncTaken.createSpeciesDraft({ common_name: 'King Cobra', scientific_name: 'Ophiophagus hannah' }, 'admin-1');
    c.check('createSpeciesDraft refuses a taken slug with an honest error',
      rt.ok === false && /slug already exists/.test(rt.error || ''), JSON.stringify(rt));

    const clientFree = makeClient((table, q) => {
      if (table === 'species' && q._op === 'select') return { data: [], error: null };
      return { data: [], error: null };
    });
    const { Sync: SyncFree } = bootSync(mockAuth(true, clientFree));
    const rf = await SyncFree.createSpeciesDraft({ common_name: 'Test Snake', scientific_name: 'Testus novus' }, 'admin-1');
    const ins = clientFree.calls.find((x) => x.table === 'species' && x.op === 'insert');
    const insRow = ins && (Array.isArray(ins.rows) ? ins.rows[0] : ins.rows);
    c.check('createSpeciesDraft inserts a draft (archived=true, slug from name)',
      rf.ok === true && rf.id === 'test-snake' && rf.draft === true && insRow && insRow.archived === true && insRow.id === 'test-snake',
      JSON.stringify(rf) + ' ' + JSON.stringify(insRow));
  }

  // ---- 11. subscribeSpeciesChanges returns an unsubscribe function ----
  {
    const client = makeClient(liveStub());
    const { Sync } = bootSync(mockAuth(true, client));
    const unsub = Sync.subscribeSpeciesChanges(function () {});
    c.check('subscribeSpeciesChanges returns a callable unsubscribe', typeof unsub === 'function');
    let threw = false;
    try { unsub(); } catch (e) { threw = true; }
    c.check('unsubscribe runs without throwing', !threw);
  }

  // ---- 12. End-to-end: configured page swaps to live data + badge goes live ----
  {
    const { JSDOM: JD2 } = require('jsdom');
    const fs2 = require('fs');
    const vc = new VirtualConsole();
    const errors = [];
    vc.on('jsdomError', (e) => { const m = String((e && e.message) || e); if (/Not implemented: navigation/.test(m)) return; errors.push(m); });
    const dom = new JD2(fs2.readFileSync(path.join(PROJECT, 'index.html'), 'utf8'), {
      url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    });
    const { window } = dom;
    window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
    window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    Object.defineProperty(window.HTMLImageElement.prototype, 'complete', { get: () => true, configurable: true });
    Object.defineProperty(window.HTMLImageElement.prototype, 'naturalWidth', { get: () => 100, configurable: true });
    window.addEventListener('error', (e) => errors.push(String(e.message || e.error || e)));
    const client = makeClient(liveStub());
    window.SnakeMeniaAuth = mockAuth(true, client);
    const load = (f) => {
      const s = window.document.createElement('script');
      s.textContent = fs2.readFileSync(path.join(PROJECT, f), 'utf8');
      window.document.body.appendChild(s);
    };
    load('data.js');
    load('supabase/sync.js');
    load('script.js');
    await sleep(300);
    const badge = window.document.getElementById('netStatus');
    const liveSnakes = window.eval('typeof SNAKES !== "undefined" ? SNAKES : []');
    c.check('configured page swaps to live data (mock species present)',
      liveSnakes.some((s) => s.id === 'mock-1' && s.name === 'Mock Snake 1'),
      'SNAKES=' + liveSnakes.length + ' first=' + (liveSnakes[0] && liveSnakes[0].id));
    c.check('configured page badge says live database connected',
      badge && /(Live database connected|Online)/.test(badge.textContent) && /live database/i.test(badge.title||''), badge && badge.textContent);
    c.check('configured page boot has no JS errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    const grid = window.document.getElementById('grid');
    c.check('configured page renders species cards from live data',
      grid && grid.children.length > 0, 'cards=' + (grid && grid.children.length));
  }

  // ---- 9b. bumpContentVersion: RPC-first (017), client fallback ----
  // The 017 bump_content_version RPC does a locked server-side
  // increment. Only on a deployment without 017 (RPC missing / error)
  // does sync.js fall back to the old client-side read-modify-write
  // upsert — and it says so in the result (via: 'client-fallback').
  {
    const rpcClient = makeClient(Object.assign((table, q) => ({ data: [], error: null }), {
      // The real 017 RPC returns { ok, version, speciesCount }.
      rpc: (name, args) => ({ data: { ok: true, version: 7, speciesCount: 326 }, error: null }),
    }));
    const { Sync: SyncRpc } = bootSync(mockAuth(true, rpcClient));
    const rr = await SyncRpc.bumpContentVersion();
    c.check('bumpContentVersion uses the RPC first and returns the server version',
      rr.ok === true && rr.version === 7 && rr.via === 'rpc', JSON.stringify(rr));
    c.check('bumpContentVersion RPC path issues NO app_settings table calls',
      !rpcClient.calls.some((x) => x.table === 'app_settings'));

    const fbClient = makeClient(Object.assign((table, q) => {
      if (table === 'app_settings' && q._op === 'select') return { data: [{ value: { version: 3, speciesCount: 326 } }], error: null };
      if (table === 'species') return { data: [], error: null, count: 326 };
      return { data: [], error: null };
    }, {
      rpc: (name, args) => ({ data: null, error: { message: 'function bump_content_version() does not exist' } }),
    }));
    const { Sync: SyncFb } = bootSync(mockAuth(true, fbClient));
    const rf = await SyncFb.bumpContentVersion();
    c.check('bumpContentVersion falls back to the client-side bump when the RPC is missing',
      rf.ok === true && rf.version === 4 && rf.via === 'client-fallback', JSON.stringify(rf));
    const up = fbClient.calls.find((x) => x.table === 'app_settings' && x.op === 'upsert');
    const upRow = up && (Array.isArray(up.rows) ? up.rows[0] : up.rows);
    c.check('client-fallback upsert writes version 4 to the content_version row',
      upRow && upRow.key === 'content_version' && upRow.value && upRow.value.version === 4,
      JSON.stringify(upRow));
  }

  // ---- 13. account deletion (V8.0 §2, migration 016 + Edge Function) ----
  // request/confirm/cancel go through the deletion RPCs; the actual
  // deletion runs through the delete-account Edge Function
  // (invokeDeleteAccount) with the user's JWT — the request body is
  // EMPTY, so no user id is ever sent from the client. Retry and
  // admin-cancel are separate RPCs; fetchDeletionRequests selects the
  // v2 columns and falls back to the V7 column list on a deployment
  // without 016.
  {
    const deletionStub = () => {
      const fn = (table, q) => {
        if (table === 'account_deletion_requests') {
          if ((q._cols || '').includes('data_purged_at')) {
            return { data: [{ id: 'req-1', status: 'confirmed', requested_at: '2026-12-02T00:00:00Z', confirmed_at: '2026-12-02T00:00:00Z', processing_at: null, completed_at: null, data_purged_at: null, storage_cleaned_at: null, auth_deleted_at: null, failed_step: null, last_error: null, attempt_count: 0, admin_notes: null }], error: null };
          }
          return { data: [{ id: 'req-1', status: 'confirmed', requested_at: '2026-12-02T00:00:00Z', confirmed_at: '2026-12-02T00:00:00Z', completed_at: null, admin_notes: null }], error: null };
        }
        return { data: [], error: null };
      };
      fn.rpc = (name, args) => {
        if (name === 'request_account_deletion') return { data: { request_id: 'req-1', status: 'requested', existing: false }, error: null };
        if (name === 'confirm_account_deletion') return { data: { request_id: 'req-1', status: 'confirmed' }, error: null };
        if (name === 'cancel_account_deletion') return { data: { request_id: 'req-1', status: 'cancelled' }, error: null };
        if (name === 'deletion_retry') return { data: { request_id: 'req-1', status: 'processing' }, error: null };
        if (name === 'process_deletion_request') return { data: { request_id: 'req-1', status: 'data_purged' }, error: null };
        if (name === 'admin_cancel_deletion_request') return { data: { request_id: 'req-1', status: 'cancelled' }, error: null };
        return { data: null, error: { message: 'unknown rpc ' + name } };
      };
      fn.invoke = (name, opts) => {
        if (name === 'delete-account') return { data: { ok: true, status: 'completed', request_id: 'req-1' }, error: null };
        return { data: null, error: { message: 'unknown function ' + name } };
      };
      return fn;
    };

    const client = makeClient(deletionStub());
    const { Sync } = bootSync(mockAuth(true, client));

    const rq = await Sync.requestDeletion();
    c.check('requestDeletion calls request_account_deletion and returns the request id + status',
      rq.ok === true && rq.requestId === 'req-1' && rq.status === 'requested', JSON.stringify(rq));
    const cf = await Sync.confirmDeletion('req-1');
    c.check('confirmDeletion calls confirm_account_deletion with the request id',
      cf.ok === true && cf.status === 'confirmed'
        && client.calls.some((x) => x.rpc === 'confirm_account_deletion' && x.args.p_request_id === 'req-1'),
      JSON.stringify(cf));
    const cc = await Sync.cancelDeletion('req-1');
    c.check('cancelDeletion calls cancel_account_deletion with the request id',
      cc.ok === true && cc.status === 'cancelled', JSON.stringify(cc));

    const inv = await Sync.invokeDeleteAccount();
    c.check('invokeDeleteAccount invokes the delete-account Edge Function and returns completed',
      inv.ok === true && inv.status === 'completed' && inv.requestId === 'req-1', JSON.stringify(inv));
    const invCall = client.calls.find((x) => x.invoke === 'delete-account');
    c.check('invokeDeleteAccount sends an EMPTY body — no user id leaves the browser',
      invCall && invCall.body && Object.keys(invCall.body).length === 0, JSON.stringify(invCall));

    const rt = await Sync.retryDeletion('req-1');
    c.check('retryDeletion calls deletion_retry and returns processing',
      rt.ok === true && rt.status === 'processing', JSON.stringify(rt));
    const ar = await Sync.adminRetryDeletion('req-1');
    c.check('adminRetryDeletion retries then purges (data_purged) and says the Edge Function must finish it',
      ar.ok === true && ar.status === 'data_purged' && /Edge Function/.test(ar.note || ''), JSON.stringify(ar));
    const ac = await Sync.adminCancelDeletion('req-1', 'user asked by email');
    c.check('adminCancelDeletion calls admin_cancel_deletion_request with id + reason',
      ac.ok === true && ac.status === 'cancelled'
        && client.calls.some((x) => x.rpc === 'admin_cancel_deletion_request' && x.args.p_request_id === 'req-1' && x.args.p_reason === 'user asked by email'),
      JSON.stringify(ac));

    const fq = await Sync.fetchDeletionRequests();
    c.check('fetchDeletionRequests returns the v2 columns (data_purged_at, failed_step, attempt_count)',
      fq.ok === true && fq.requests.length === 1 && fq.requests[0].attempt_count === 0
        && Object.prototype.hasOwnProperty.call(fq.requests[0], 'data_purged_at')
        && Object.prototype.hasOwnProperty.call(fq.requests[0], 'failed_step'),
      JSON.stringify(fq.requests[0]));
    const fsel = client.calls.find((x) => x.table === 'account_deletion_requests' && (x.cols || '').includes('data_purged_at'));
    c.check('fetchDeletionRequests selects the v2 columns first',
      !!fsel, fsel && fsel.cols);
    const fqueue = await Sync.fetchDeletionQueue();
    c.check('fetchDeletionQueue returns the admin queue rows',
      fqueue.ok === true && fqueue.requests.length === 1 && fqueue.requests[0].id === 'req-1',
      JSON.stringify(fqueue));

    // Pre-016 deployment: the v2 select errors, the V7 column list is used.
    const legacyClient = makeClient(Object.assign((table, q) => {
      if (table === 'account_deletion_requests') {
        if ((q._cols || '').includes('data_purged_at')) return { data: null, error: { message: 'column "data_purged_at" does not exist' } };
        return { data: [{ id: 'req-1', status: 'confirmed', requested_at: '2026-12-02T00:00:00Z', confirmed_at: '2026-12-02T00:00:00Z', completed_at: null, admin_notes: null }], error: null };
      }
      return { data: [], error: null };
    }, {}));
    const { Sync: SyncLegacy } = bootSync(mockAuth(true, legacyClient));
    const fl = await SyncLegacy.fetchDeletionRequests();
    c.check('fetchDeletionRequests falls back to the V7 column list when the v2 columns do not exist',
      fl.ok === true && fl.requests.length === 1 && fl.requests[0].id === 'req-1'
        && legacyClient.calls.filter((x) => x.table === 'account_deletion_requests').length === 2,
      JSON.stringify(fl));

    // Edge Function failure is honest: a failed/auth_deletion_pending
    // result is ok:false with the real status, never a fake success.
    const failClient = makeClient(Object.assign((table, q) => ({ data: [], error: null }), {
      invoke: (name, opts) => ({ data: { ok: false, error: 'auth user could not be deleted', status: 'auth_deletion_pending', request_id: 'req-1' }, error: null }),
    }));
    const { Sync: SyncFail } = bootSync(mockAuth(true, failClient));
    const fi = await SyncFail.invokeDeleteAccount();
    c.check('invokeDeleteAccount reports an Edge Function failure honestly (ok:false, auth_deletion_pending)',
      fi.ok === false && fi.status === 'auth_deletion_pending' && /auth user/.test(fi.error || ''),
      JSON.stringify(fi));

    // No Edge Functions on this client: honest error, not a throw.
    const noFnClient = makeClient(deletionStub());
    delete noFnClient.functions;
    const { Sync: SyncNoFn } = bootSync(mockAuth(true, noFnClient));
    const nf = await SyncNoFn.invokeDeleteAccount();
    c.check('invokeDeleteAccount without an Edge Functions client returns functions-unavailable',
      nf.ok === false && /functions-unavailable/.test(nf.error || ''), JSON.stringify(nf));
  }

  // ---- Track C: writeCache refuses a set too large to persist ----
  // At 326 species the serialized set is ~700 KB and persists. At 4,252
  // it is ~9 MB — past the ~5 MB localStorage quota — so storeSet() would
  // silently fall back to the in-memory shim (lost on reload) and every
  // load would refetch the whole table. writeCache must return false and
  // leave the previous cache untouched instead.
  {
    const { window, Sync } = bootSync(mockAuth(false, null));
    const I = Sync._internals;
    const makeRow = (i, noteLen) => ({
      id: 'species-' + i, slug: 'species-' + i, name: 'Species ' + i,
      scientific: 'Genus species' + i, rating: 3, ratingLabel: 'Medically significant',
      venom: ['Neurotoxic'], note: 'n'.repeat(noteLen), family: 'Elapidae',
      category: 'Land snake', region: 'Asia', habitat: 'Forest', diet: 'Rodents',
      behavior: 'Nocturnal', status: 'Venomous', length: '1-2 m', activity: 'Nocturnal',
      conservation: 'Least Concern', countries: ['India'], continents: ['Asia'],
      image: null, references: [], altNames: [], bangla: null,
      lastReviewed: '2026-12-01', verification: 'editorial',
    });
    const small = Array.from({ length: 326 }, (_, i) => makeRow(i, 120));
    const smallBytes = JSON.stringify(small).length;
    c.check('326-row set serializes under the writeCache cap (' + I.WRITE_CACHE_MAX_BYTES + ' B)',
      smallBytes < I.WRITE_CACHE_MAX_BYTES, smallBytes + ' bytes');
    c.check('writeCache persists the 326-row set (returns true)',
      I.writeCache(small, 7) === true && window.localStorage.getItem(I.CACHE_KEY) !== null);
    const cachedSmall = I.readCache();
    c.check('readCache returns the persisted 326-row set',
      cachedSmall && cachedSmall.species.length === 326 && cachedSmall.version === 7);
    const big = Array.from({ length: 4252 }, (_, i) => makeRow(i, 300));
    const bigBytes = JSON.stringify(big).length;
    c.check('4,252-row set serializes OVER the writeCache cap (the Track C breaking point)',
      bigBytes > I.WRITE_CACHE_MAX_BYTES, bigBytes + ' bytes');
    c.check('writeCache refuses the 4,252-row set (returns false) and leaves the 326 cache untouched',
      I.writeCache(big, 8) === false &&
      JSON.parse(window.localStorage.getItem(I.CACHE_KEY)).species.length === 326 &&
      JSON.parse(window.localStorage.getItem(I.CACHE_KEY)).version === 7);
  }

  // ---- store fallback + fetchAll total ordering ----
  {
    const { window, Sync } = bootSync(mockAuth(false, null));
    const I = Sync._internals;
    const backing = { 'k1': 'stale' };
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k) => (k in backing ? backing[k] : null),
        setItem: () => { throw new Error('QuotaExceededError'); },
        removeItem: (k) => { delete backing[k]; },
      },
    });
    c.check('storeSet reports a failed setItem as not persisted', I.storeSet('k1', 'fresh') === false);
    c.check('failed setItem: storeGet returns the in-memory value, not the stale persisted one',
      I.storeGet('k1') === 'fresh');
    I.storeRemove('k1');
    c.check('storeRemove clears the in-memory shadow', I.storeGet('k1') === null);

    const client = makeClient(() => ({ data: [], error: null }));
    await I.fetchAll(client, 'species_countries', 'species_id,country_code', ['species_id', 'country_code']);
    const orders = client.calls[client.calls.length - 1].filters.filter((f) => f[0] === 'order').map((f) => f[1]);
    c.check('fetchAll applies every order column (unique composite for range pages)',
      orders.join(',') === 'species_id,country_code', orders.join(','));
  }

  console.log(`\nSync suite: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
