#!/usr/bin/env node
// Snake Menia Premium — offline pack generator (Track C, 2026-12-07)
// Builds the per-family offline packs the paginated loader serves when the
// device is offline: packs/manifest.json + packs/<family-slug>.json.
//
// SOURCE: scripts/import/output/4252-import/staging_4252.json — the 4,252
// Reptile Database checklist taxa (1 Oct 2026), refreshed with the repo's
// applied enrichment seeds (parsed directly from supabase/seed/, the same
// rows the hosted DB carries): seed 005 + 008f verified photos, seeds
// 007b/008b common names, 007c/008d IUCN conservation, 007d/008c recorded
// countries and seed 009 Bangladesh links (country names/continents from
// seeds 001/007a/008a). Fill-only, exactly like the SQL guards: profiled
// rows are never overwritten and unknowns stay unknown (377 species still
// have no common name, 7 no recorded country, 764 no IUCN category,
// 1,029 checklist species no verified photo). Venom is
// the one enriched field beyond the curated overlay below: seed 006
// resolved 1,407 of the 3,933 unknowns by family/genus inference and
// seed 008e (venom round 2, applied 2026-12-20) resolved 137 more
// (131 inferred, labelled; 6 species-level sourced), seed 010
// (venom round 3, applied 2026-12-23) resolved 1,967 more (1,653
// genus-inferred, labelled; 314 species-level sourced) and seed 011
// (venom round 4, user-approved 2026-12-23) resolved 123 more (69
// genus-inferred, labelled; 54 species-level sourced), and the packs
// apply the SAME rules/rows so offline browsing shows the same
// 1,810 venomous / 2,143 non-venomous / 299 unknown split as the live DB. Each pack row is in the supabase/pagination.js
// mapSpeciesRow() shape, so the loader consumes packs and live DB rows
// identically.
//
// Run: node scripts/generate_offline_packs.js
// Re-run after any checklist re-import; output is deterministic apart from
// generatedAt (provenance timestamp in the manifest + pack files).
// The packs are published by scripts/build_dist.js (INCLUDE_DIRS: 'packs').
// Validation is strict: any dropped row, duplicate id, or family-count
// mismatch fails the run — a half-built pack set must never ship.
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const STAGING = path.join(ROOT, 'scripts', 'import', 'output', '4252-import', 'staging_4252.json');
const DEDUPE = path.join(ROOT, 'scripts', 'import', 'output', '4252-import', 'dedupe_report.json');
const OUT_DIR = path.join(ROOT, 'packs');
const Pagination = require('../supabase/pagination.js');

const mapSpeciesRow = Pagination._internals.mapSpeciesRow;
const validPaginatedRow = Pagination._internals.validPaginatedRow;
const slugifyFamily = Pagination.slugifyFamily;

// A mapped (pack) row is valid when it has an id/slug and a scientific
// name — the DB-row validator needs scientific_name, which the mapped
// shape renames to `scientific`.
function validMappedRow(r) {
  return !!r && typeof r.id === 'string' && !!r.id &&
    typeof r.scientific === 'string' && !!r.scientific;
}

function fail(msg) {
  console.error('generate_offline_packs FAILED — ' + msg);
  process.exit(1);
}

const staging = JSON.parse(fs.readFileSync(STAGING, 'utf8'));
const rows = staging.species;
if (!Array.isArray(rows) || !rows.length) fail('staging file has no species array: ' + STAGING);
const checklistVersion = staging.checklist_version || 'Reptile Database checklist 1 Oct 2026';
const citation = staging.citation || 'Uetz P., Freed P., Kudera J. & Hošek J. (eds.) The Reptile Database, http://www.reptile-database.org';

// --- Static enrichment source (data.js, the curated 326) -------------------
// The staging rows are checklist-only: they carry NO rating, venom, note,
// region, countries or photos. For the 312 exact matches (+ 7 accepted-name
// renames) the live DB DOES hold that data (the 002 seed), so a pack built
// from staging alone would wrongly show "Venom status unknown" for e.g. a
// King Cobra. Overlay the curated data.js fields for those taxa — the same
// enrichment supabase/sync.js applies to live rows. The overlay keeps the
// CHECKLIST identity (id/slug, scientific name, RD-reconciled family,
// genus, rd_sp_id); only the descriptive fields come from data.js.
// The 5 unresolved + 2 collision legacy rows have NO checklist row, so
// they are not in the packs at all (they stay DB-only until enriched).
const vm = require('vm');
const staticCtx = {};
vm.createContext(staticCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), staticCtx);
const staticSnakes = vm.runInContext('SNAKES', staticCtx);
if (!Array.isArray(staticSnakes) || !staticSnakes.length) fail('data.js did not yield a SNAKES array');
const staticBySlug = {};
staticSnakes.forEach(function (s) { if (s && s.slug) staticBySlug[s.slug] = s; });

// Accepted-name renames: staging slug (new accepted name) -> data.js slug
// (old name), from dedupe_report.json `accepted_only`.
const dedupe = JSON.parse(fs.readFileSync(DEDUPE, 'utf8'));
const acceptedOldSlugByScientific = {};
(dedupe.accepted_only || []).forEach(function (a) {
  if (a.checklist_scientific && a.current_slug) acceptedOldSlugByScientific[a.checklist_scientific] = a.current_slug;
});
function enrichRow(mapped, dbRow) {
  var donor = staticBySlug[dbRow.slug] || null;
  if (!donor && acceptedOldSlugByScientific[dbRow.scientific_name]) {
    donor = staticBySlug[acceptedOldSlugByScientific[dbRow.scientific_name]] || null;
  }
  if (!donor) return { mapped: mapped, enriched: false };
  // Overlay the descriptive fields; keep the checklist identity + family.
  mapped.name = donor.name || mapped.name;
  mapped.displayNameIsScientific = false;
  mapped.rating = donor.rating;
  mapped.ratingLabel = donor.ratingLabel || '';
  mapped.venomUnknown = false;
  mapped.venom = Array.isArray(donor.venom) ? donor.venom.slice() : [];
  mapped.note = donor.note || donor.profile || '';
  mapped.category = donor.category || mapped.category;
  mapped.region = donor.region || '';
  mapped.habitat = donor.habitat || '';
  mapped.diet = donor.diet || '';
  mapped.behavior = donor.behavior || '';
  mapped.status = donor.status || '';
  mapped.length = donor.length || '';
  mapped.activity = donor.activity || '';
  mapped.conservation = donor.conservation || '';
  mapped.countries = Array.isArray(donor.countries) ? donor.countries.slice() : [];
  mapped.continents = Array.isArray(donor.continents) ? donor.continents.slice() : [];
  mapped.image = donor.image || null;
  mapped.imageCredit = donor.imageCredit || null;
  mapped.imageLicense = donor.imageLicense || null;
  mapped.imageSource = donor.imageSource || null;
  mapped.mediaType = donor.mediaType || 'photo';
  mapped.altNames = Array.isArray(donor.altNames) ? donor.altNames.slice() : [];
  mapped.bangla = donor.bangla || null;
  mapped.lastReviewed = donor.lastReviewed || mapped.lastReviewed;
  mapped.verification = donor.verification || mapped.verification;
  var refs = Array.isArray(donor.references) ? donor.references.slice() : [];
  mapped.references.forEach(function (r) {
    if (r && r.url && !refs.some(function (x) { return x.url === r.url; })) refs.push(r);
  });
  mapped.references = refs;
  return { mapped: mapped, enriched: true };
}

// --- Venom inference (seed 006 mirror) --------------------------------------
// Faithful replica of supabase/seed/006_venom_family_inference.sql (the SQL
// is the source of truth; keep these tables in lockstep with it). Seed 006
// resolved 1,407 of the 3,933 checklist unknowns on the hosted DB by
// family/genus inference; the packs must carry the same ratings or offline
// browsing contradicts the live site (Atheris desaixi read "Venom status
// unknown" offline while the DB rates it venomous). Rules, exactly as the
// SQL: only rows whose rating is still NULL after the curated overlay are
// touched (the 319 profiled checklist species keep their verified ratings
// and venomBasis stays NULL); venomous -> rating 3 / status 'Venomous' /
// label 'Medically significant potential'; non-venomous -> rating 0 /
// status 'Non-venomous' / label 'Non-venomous'; venom TYPE, category,
// common name and verification are never invented. Exclusions stay unknown:
// Emydocephalus (egg-eating sea snakes), the rest of Atractaspididae
// (incl. mildly venomous Homoroselaps / Macrelaps), Micrelapidae and
// Psammodynastidae (mildly venomous, no 0/3 mapping), the rest of
// Xenodermidae, and every mixed family (Colubridae etc.).
const VENOMOUS_FAMILIES = {
  Elapidae: { excludeGenus: 'Emydocephalus' }, // 320
  Viperidae: {}, // 310
};
const VENOMOUS_GENERA = {
  Atractaspididae: ['Atractaspis'], // 22, genus_inferred
};
const NONVENOMOUS_FAMILIES = [
  'Typhlopidae', // 279
  'Leptotyphlopidae', // 142
  'Anomalepididae', // 23
  'Gerrhopilidae', // 29
  'Xenotyphlopidae', // 1
  'Boidae', // 42
  'Pythonidae', // 15
  'Tropidophiidae', // 37
  'Bolyeriidae', // 2
  'Uropeltidae', // 72
  'Cylindrophiidae', // 15
  'Xenopeltidae', // 2
  'Pareidae', // 47
  'Prosymnidae', // 19
];
const NONVENOMOUS_GENERA = {
  Xenodermidae: ['Achalinus'], // 30, genus_inferred
};

// Returns the seed-006 inference for a checklist row, or null when the
// species stays unknown. family/genus are the checklist identity fields
// (the SQL resolves family by NAME and guards on the genus column).
function inferVenom(family, genus) {
  if (Object.prototype.hasOwnProperty.call(VENOMOUS_FAMILIES, family)) {
    if (VENOMOUS_FAMILIES[family].excludeGenus === genus) return null;
    return { rating: 3, status: 'Venomous', ratingLabel: 'Medically significant potential', basis: 'family_inferred' };
  }
  if ((VENOMOUS_GENERA[family] || []).indexOf(genus) !== -1) {
    return { rating: 3, status: 'Venomous', ratingLabel: 'Medically significant potential', basis: 'genus_inferred' };
  }
  if (NONVENOMOUS_FAMILIES.indexOf(family) !== -1) {
    return { rating: 0, status: 'Non-venomous', ratingLabel: 'Non-venomous', basis: 'family_inferred' };
  }
  if ((NONVENOMOUS_GENERA[family] || []).indexOf(genus) !== -1) {
    return { rating: 0, status: 'Non-venomous', ratingLabel: 'Non-venomous', basis: 'genus_inferred' };
  }
  return null;
}

// --- Venom round 2 (seed 008e mirror) ---------------------------------------
// Parsed directly from supabase/seed/008e_venom_round2.sql (the SQL is the
// source of truth) so the packs can never drift from the hosted rows:
// 137 species, rating 0/1/2, venom_basis family/genus_inferred or NULL
// (species-level sourced). Applied only where rating is still NULL after
// the curated overlay + seed 006 mirror, exactly like the SQL guard.
const SEED_008E = path.join(ROOT, 'supabase', 'seed', '008e_venom_round2.sql');
const venomRound2BySlug = {};
{
  const sql = fs.readFileSync(SEED_008E, 'utf8');
  const re = /\('([^']+)',\s*(\d+),\s*'([^']+)',\s*'([^']+)',\s*(NULL|'[^']+')\)/g;
  let m;
  while ((m = re.exec(sql)) !== null) {
    venomRound2BySlug[m[1]] = {
      rating: parseInt(m[2], 10), status: m[3], ratingLabel: m[4],
      basis: m[5] === 'NULL' ? null : m[5].slice(1, -1),
    };
  }
  if (Object.keys(venomRound2BySlug).length !== 137) {
    fail('seed 008e parse found ' + Object.keys(venomRound2BySlug).length + ' rows, expected 137');
  }
}

// --- Venom round 3 (seed 010 mirror) ---------------------------------------
// Parsed directly from supabase/seed/010_venom_round3.sql (the SQL is the
// source of truth; applied to the hosted DB 2026-12-23): 1,967 species,
// rating 0-3, venom_basis genus_inferred (1,653) or species_sourced (314).
// Applied only where rating is still NULL after the curated overlay +
// seed 006 mirror + seed 008e, exactly like the SQL guard.
const SEED_010 = path.join(ROOT, 'supabase', 'seed', '010_venom_round3.sql');
const venomRound3BySlug = {};
{
  const sql = fs.readFileSync(SEED_010, 'utf8');
  const re = /\('([^']+)',\s*(\d+),\s*'([^']+)',\s*'([^']+)',\s*'(genus_inferred|species_sourced)'\)/g;
  let m;
  while ((m = re.exec(sql)) !== null) {
    venomRound3BySlug[m[1]] = {
      rating: parseInt(m[2], 10), status: m[3], ratingLabel: m[4], basis: m[5],
    };
  }
  if (Object.keys(venomRound3BySlug).length !== 1967) {
    fail('seed 010 parse found ' + Object.keys(venomRound3BySlug).length + ' rows, expected 1967');
  }
}

// --- Venom round 4 (seed 011 mirror) ---------------------------------------
// Parsed from supabase/seed/011_venom_round4.sql (user-approved 2026-12-23):
// 123 species, genus_inferred (69) or species_sourced (54). Applied only
// where rating is still NULL after earlier rounds, like the SQL guard.
const SEED_011 = path.join(ROOT, 'supabase', 'seed', '011_venom_round4.sql');
const venomRound4BySlug = {};
{
  const sql = fs.readFileSync(SEED_011, 'utf8');
  const re = /\('([^']+)',\s*(\d+),\s*'([^']+)',\s*'([^']+)',\s*'(genus_inferred|species_sourced)'\)/g;
  let m;
  while ((m = re.exec(sql)) !== null) {
    venomRound4BySlug[m[1]] = {
      rating: parseInt(m[2], 10), status: m[3], ratingLabel: m[4], basis: m[5],
    };
  }
  if (Object.keys(venomRound4BySlug).length !== 123) {
    fail('seed 011 parse found ' + Object.keys(venomRound4BySlug).length + ' rows, expected 123');
  }
}

// --- Enrichment seeds 005/007/008/009 mirror --------------------------------
// Parsed directly from the seed SQL (source of truth, applied to the hosted
// DB 2026-12-20/22) so the packs can never drift from the live rows. SQL
// string literals use '' escaping; unescape on parse.
function sqlUnescape(v) { return v.replace(/''/g, "'"); }
function parseSeedPairs(file) {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase', 'seed', file), 'utf8');
  const out = [];
  const re = /\('([^']+)',\s*'((?:[^']|'')*)'\)/g;
  let m;
  while ((m = re.exec(sql)) !== null) out.push([m[1], sqlUnescape(m[2])]);
  return out;
}
function seedMap(files) {
  const map = {};
  files.forEach(function (f) { parseSeedPairs(f).forEach(function (kv) { map[kv[0]] = kv[1]; }); });
  return map;
}
const commonNameBySlug = seedMap(['007b_common_names.sql', '008b_common_names.sql']);
const conservationBySlug = seedMap(['007c_conservation.sql', '008d_iucn_same_taxon.sql']);
// Country code -> {name, continent} from seeds 001/007a/008a (insert-if-
// missing in that order, so first writer wins — mirror it).
const countryByCode = {};
['001_reference.sql', '007a_countries.sql', '008a_countries.sql'].forEach(function (f) {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase', 'seed', f), 'utf8');
  const re = /insert into (?:public\.)?countries \(code, name, continent\) values \('([a-z]{2})', '((?:[^']|'')*)', '((?:[^']|'')*)'\)/g;
  let m;
  while ((m = re.exec(sql)) !== null) {
    if (!countryByCode[m[1]]) countryByCode[m[1]] = { name: sqlUnescape(m[2]), continent: sqlUnescape(m[3]) };
  }
});
// Recorded-country links: 007d for all, 008c only for species with no
// existing links (its SQL guard), seed 009 adds 'bd' where absent.
const countryCodesBySlug = {};
function addCountryLink(slug, code) {
  if (!countryByCode[code]) fail('country code ' + code + ' for ' + slug + ' has no countries row in seeds 001/007a/008a');
  const list = countryCodesBySlug[slug] || (countryCodesBySlug[slug] = []);
  if (list.indexOf(code) === -1) list.push(code);
}
parseSeedPairs('007d_species_countries.sql').forEach(function (kv) { addCountryLink(kv[0], kv[1]); });
// 008c guard (see its header): only species with NO existing country links
// receive links. The had-links set must be snapshotted BEFORE applying any
// 008c row — checking the live map instead meant the first 008c link for a
// species made it look "already linked", so every subsequent 008c country
// for that species was silently dropped (e.g. epictia-tenella kept only
// Bolivia of its 8 recorded countries). Snapshot first, then add ALL 008c
// links for species that had none.
const hadCountryLinksBefore008c = new Set(Object.keys(countryCodesBySlug));
parseSeedPairs('008c_species_countries.sql').forEach(function (kv) {
  if (!hadCountryLinksBefore008c.has(kv[0])) addCountryLink(kv[0], kv[1]);
});
{
  const sql009 = fs.readFileSync(path.join(ROOT, 'supabase', 'seed', '009_bangladesh_recorded_countries.sql'), 'utf8');
  const block = sql009.split('select v.slug')[1] || '';
  const re = /\('([a-z0-9-]+)'\)/g;
  let m, n009 = 0;
  while ((m = re.exec(block.split(') as v(slug)')[0])) !== null) { addCountryLink(m[1], 'bd'); n009++; }
  if (n009 !== 12) fail('seed 009 parse found ' + n009 + ' rows, expected 12');
}
// Verified photos: seed 005 (values form) + 008f (select form), primary
// image only, fill-only (a species with an image keeps it).
const imageBySlug = {};
{
  const re005 = /values \('([^']+)', '((?:[^']|'')*)', '((?:[^']|'')*)', '((?:[^']|'')*)', '((?:[^']|'')*)', true, 0\)/g;
  const sql005 = fs.readFileSync(path.join(ROOT, 'supabase', 'seed', '005_species_photos.sql'), 'utf8');
  let m;
  while ((m = re005.exec(sql005)) !== null) {
    imageBySlug[m[1]] = { url: sqlUnescape(m[2]), credit: sqlUnescape(m[3]), license: sqlUnescape(m[4]), source: sqlUnescape(m[5]) };
  }
  const re008f = /select '([^']+)', '((?:[^']|'')*)', '((?:[^']|'')*)', '((?:[^']|'')*)', '((?:[^']|'')*)', true, 0 where/g;
  const sql008f = fs.readFileSync(path.join(ROOT, 'supabase', 'seed', '008f_species_images.sql'), 'utf8');
  while ((m = re008f.exec(sql008f)) !== null) {
    if (!imageBySlug[m[1]]) imageBySlug[m[1]] = { url: sqlUnescape(m[2]), credit: sqlUnescape(m[3]), license: sqlUnescape(m[4]), source: sqlUnescape(m[5]) };
  }
  if (Object.keys(imageBySlug).length !== 2906) {
    fail('photo seed parse found ' + Object.keys(imageBySlug).length + ' species, expected 2906 (2874 seed 005 + 32 seed 008f)');
  }
}

// --- Map + validate every row ----------------------------------------------
const seenIds = new Set();
let nullCommonNames = 0;
let enrichedCount = 0;
let inferredFamilyCount = 0;
let inferredGenusCount = 0;
let speciesSourcedCount = 0;
// Round-2 (008e) species-level rows keep venom_basis NULL in the seed, so
// they carry no basis in the packs either. They are still species-level
// sourced — count them separately so the manifest can state both numbers
// (368 basis rows + 6 NULL-basis rows = 374 species-level sourced total).
let speciesSourcedNullBasisCount = 0;
const byFamily = new Map();
for (const stagingRow of rows) {
  // The DB id IS the slug (see the 004_species_4252_*.sql seed chunks).
  const dbRow = Object.assign({}, stagingRow, {
    id: stagingRow.slug,
    checklist_version: checklistVersion,
  });
  if (!validPaginatedRow(dbRow)) fail('row without id/scientific: ' + JSON.stringify(stagingRow).slice(0, 200));
  if (seenIds.has(dbRow.id)) fail('duplicate id: ' + dbRow.id);
  seenIds.add(dbRow.id);
  if (!dbRow.common_name) nullCommonNames++;
  const mapped = mapSpeciesRow(dbRow, {});
  const enriched = enrichRow(mapped, dbRow);
  if (enriched.enriched) enrichedCount++;
  // Seeds 005/007/008/009 fill-only enrichment (SQL guards: NULL/empty
  // only, profiled rows untouched).
  if (mapped.displayNameIsScientific && commonNameBySlug[dbRow.id]) {
    mapped.name = commonNameBySlug[dbRow.id];
    mapped.displayNameIsScientific = false;
  }
  if (!mapped.conservation && conservationBySlug[dbRow.id]) {
    mapped.conservation = conservationBySlug[dbRow.id];
  }
  const seedCodes = countryCodesBySlug[dbRow.id] || [];
  seedCodes.forEach(function (code) {
    const c = countryByCode[code];
    if (mapped.countries.indexOf(c.name) === -1) mapped.countries.push(c.name);
    if (c.continent && mapped.continents.indexOf(c.continent) === -1) mapped.continents.push(c.continent);
  });
  if (!mapped.image && imageBySlug[dbRow.id]) {
    // CSP img-src is https-only; 35 GBIF/Field Museum seed URLs are http://
    // and would be blocked as mixed content, so packs carry https://.
    mapped.image = String(imageBySlug[dbRow.id].url).replace(/^http:\/\//i, 'https://');
    mapped.imageCredit = imageBySlug[dbRow.id].credit;
    mapped.imageLicense = imageBySlug[dbRow.id].license;
    mapped.imageSource = imageBySlug[dbRow.id].source;
    mapped.mediaType = 'photo';
  }
  // Seed 006 mirror: infer venom only where the rating is still NULL after
  // the curated overlay (SQL guard: rating IS NULL). The 319 profiled
  // species are never touched; venom type stays empty, exactly as the seed
  // leaves species.venom NULL.
  if (mapped.rating === null || mapped.rating === undefined) {
    const inferred = inferVenom(dbRow.family, dbRow.genus) || venomRound2BySlug[dbRow.id] || venomRound3BySlug[dbRow.id] || venomRound4BySlug[dbRow.id] || null;
    if (inferred) {
      mapped.rating = inferred.rating;
      mapped.ratingLabel = inferred.ratingLabel;
      mapped.status = inferred.status;
      mapped.venomBasis = inferred.basis;
      mapped.venomUnknown = false;
      if (inferred.basis === 'family_inferred') inferredFamilyCount++;
      else if (inferred.basis === 'genus_inferred') inferredGenusCount++;
      else if (inferred.basis === 'species_sourced') speciesSourcedCount++;
      else if (!inferred.basis) speciesSourcedNullBasisCount++;
    }
  }
  const fam = mapped.family || 'Unknown';
  if (!byFamily.has(fam)) byFamily.set(fam, []);
  byFamily.get(fam).push(mapped);
}

// --- Write packs ------------------------------------------------------------
fs.mkdirSync(OUT_DIR, { recursive: true });
// Remove stale pack files (a family that vanished from the checklist must
// not linger as an outdated pack).
for (const f of fs.readdirSync(OUT_DIR)) {
  if (f.endsWith('.json') && f !== 'manifest.json') fs.unlinkSync(path.join(OUT_DIR, f));
}

// PACK_GENERATED_AT pins the provenance timestamp for reproducible
// regeneration (unchanged packs then stay byte-identical).
const generatedAt = process.env.PACK_GENERATED_AT || new Date().toISOString();
const families = [...byFamily.keys()].sort((a, b) => a.localeCompare(b));
const manifestFamilies = [];
let totalBytes = 0;
let totalRows = 0;
const usedSlugs = new Set();
for (const fam of families) {
  const slug = slugifyFamily(fam);
  if (usedSlugs.has(slug)) fail('family slug collision: ' + fam + ' -> ' + slug);
  usedSlugs.add(slug);
  const species = byFamily.get(fam).slice().sort((a, b) => (a.scientific || '').localeCompare(b.scientific || ''));
  const pack = {
    family: fam,
    slug: slug,
    count: species.length,
    checklistVersion: checklistVersion,
    source: 'Reptile Database checklist 1 Oct 2026',
    generatedAt: generatedAt,
    species: species,
  };
  const file = slug + '.json';
  const json = JSON.stringify(pack);
  fs.writeFileSync(path.join(OUT_DIR, file), json, 'utf8');
  manifestFamilies.push({ name: fam, slug: slug, file: 'packs/' + file, count: species.length, bytes: Buffer.byteLength(json, 'utf8') });
  totalBytes += Buffer.byteLength(json, 'utf8');
  totalRows += species.length;
}

const manifest = {
  version: 1,
  checklistVersion: checklistVersion,
  citation: citation,
  generatedAt: generatedAt,
  speciesCount: totalRows,
  familyCount: families.length,
  // Provenance: 312 exact matches + 7 accepted-name renames carry the
  // curated data.js enrichment (rating/venom/countries/photos); the other
  // 3,933 checklist taxa have no common name / distribution in the packs.
  // Venom for 3,260 of those 3,933 is family/genus-inferred (seeds 006 +
  // 008e + 010 + 011 mirrors above) and 374 are species-level sourced
  // (368 pack rows carry the basis; 6 round-2 rows keep NULL basis), matching
  // the hosted DB strip: 1,810 venomous / 2,143 non-venomous / 299 unknown.
  enrichedFromStatic: enrichedCount,
  // Snapshot provenance: which applied seeds this pack set mirrors, so the
  // download UI can label it honestly instead of implying live data.
  snapshotSeeds: '005 photos + 007/008 details enrichment + 009 Bangladesh + 010 venom round 3 + 011 venom round 4 (applied 2026-12-20/22/23)',
  scientificOnly: null, // filled below from the written packs (no common name)
  withCommonName: null,
  withRecordedCountries: null,
  withConservation: null,
  withImage: null,
  venomInferred: inferredFamilyCount + inferredGenusCount,
  venomFamilyInferred: inferredFamilyCount,
  venomGenusInferred: inferredGenusCount,
  // Species-level sourced, stated both ways so neither number is mistaken
  // for the other: 374 total = 368 pack rows carrying
  // venomBasis 'species_sourced' + 6 round-2 rows whose basis is NULL in
  // the seed (and therefore in the packs). venomSpeciesSourced keeps its
  // historical meaning (the 368 basis rows) for existing consumers
  // (tests/pagination.test.js pins it; the runtime loader only reads
  // manifest.families); new readers should use the explicit fields.
  venomSpeciesSourced: speciesSourcedCount,
  venomSpeciesSourcedBasisRows: speciesSourcedCount,
  venomSpeciesSourcedNullBasisRows: speciesSourcedNullBasisCount,
  venomSpeciesSourcedTotal: speciesSourcedCount + speciesSourcedNullBasisCount,
  totalBytes: totalBytes,
  families: manifestFamilies,
};
fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

// --- Strict validation of what was written ----------------------------------
// Re-read every pack from disk and verify: counts sum to the input, every
// row is valid, no id appears twice, the enrichment counts match the applied seeds, and the manifest matches the files.
let checkRows = 0;
const checkIds = new Set();
let checkNullNames = 0;
let checkVenomous = 0;
let checkNonVenomous = 0;
let checkVenomUnknown = 0;
let checkFamilyInferred = 0;
let checkGenusInferred = 0;
let checkSpeciesSourced = 0;
let checkWithCountries = 0;
let checkWithConservation = 0;
let checkWithImage = 0;
let checkBangladesh = 0;
let checkEpictiaTenellaCountries = null;
for (const fam of manifestFamilies) {
  const pack = JSON.parse(fs.readFileSync(path.join(OUT_DIR, fam.file.split('/')[1]), 'utf8'));
  if (pack.count !== pack.species.length) fail('pack count mismatch: ' + fam.file);
  if (pack.family !== fam.name || pack.slug !== fam.slug) fail('pack identity mismatch: ' + fam.file);
  for (const r of pack.species) {
    if (!validMappedRow(r)) fail('invalid row in pack ' + fam.file + ': ' + JSON.stringify(r).slice(0, 200));
    if (checkIds.has(r.id)) fail('duplicate id across packs: ' + r.id);
    checkIds.add(r.id);
    if (r.displayNameIsScientific) checkNullNames++;
    if (r.countries && r.countries.length) checkWithCountries++;
    if (r.conservation) checkWithConservation++;
    if (r.image) { checkWithImage++; if (/^http:\/\//i.test(r.image)) fail('http:// image URL in pack (CSP-blocked): ' + r.id); }
    if (r.countries && r.countries.indexOf('Bangladesh') !== -1) checkBangladesh++;
    if (r.id === 'epictia-tenella') checkEpictiaTenellaCountries = (r.countries || []).length;
    // Venom honesty (seeds 006+008e+010+011 mirrors): an inferred rating is
    // 0-3 with NO invented venom type; an unknown row carries no basis.
    if (r.rating === null || r.rating === undefined) {
      checkVenomUnknown++;
      if (r.venomUnknown !== true || r.venomBasis) fail('unknown-venom row mislabelled: ' + r.id);
    } else if (r.rating > 0) checkVenomous++;
    else checkNonVenomous++;
    if (r.venomBasis === 'family_inferred') checkFamilyInferred++;
    else if (r.venomBasis === 'genus_inferred') checkGenusInferred++;
    else if (r.venomBasis === 'species_sourced') checkSpeciesSourced++;
    else if (r.venomBasis) fail('unexpected venomBasis ' + r.venomBasis + ' on ' + r.id);
    if (r.venomBasis && (r.venomUnknown !== false || (r.venom && r.venom.length) ||
        !(r.rating >= 0 && r.rating <= 3))) {
      fail('inferred row violates seed shape (rating 0-3, no venom type): ' + r.id);
    }
    checkRows++;
  }
}
if (checkRows !== rows.length) fail('row count mismatch: wrote ' + checkRows + ', staging has ' + rows.length);
// Exact enrichment totals after seeds 005/007/008/009 (hosted DB counts,
// 2026-12-20/22): common name 3,875/4,252 (377 scientific-only), recorded
// countries 4,245 (7 none), conservation 3,488 (764 none), verified image
// 3,223 checklist species (1,029 none), Bangladesh recorded-country links
// 88 checklist species (seed 009). Any drift fails the run.
if (checkNullNames !== 377) fail('scientific-only count is ' + checkNullNames + ', expected 377');
if (checkWithCountries !== 4245) fail('species with recorded countries is ' + checkWithCountries + ', expected 4245');
if (checkWithConservation !== 3488) fail('species with conservation is ' + checkWithConservation + ', expected 3488');
if (checkWithImage !== 3223) fail('species with a verified image is ' + checkWithImage + ', expected 3223');
if (checkBangladesh !== 88) fail('Bangladesh recorded-country species is ' + checkBangladesh + ', expected 88');
manifest.scientificOnly = checkNullNames;
manifest.withCommonName = totalRows - checkNullNames;
manifest.withRecordedCountries = checkWithCountries;
manifest.withConservation = checkWithConservation;
manifest.withImage = checkWithImage;
fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
if (enrichedCount !== 319) fail('enriched count is ' + enrichedCount + ', expected 319 (312 exact matches + 7 accepted-name renames)');
// The packs must reproduce the hosted DB strip exactly (seeds
// 006+008e+010+011): 1,810 venomous / 2,143 non-venomous / 299 unknown,
// of which 3,260 inferred (1,469 family + 1,791 genus) and 368 pack rows
// carry venom_basis species_sourced (the 6 round-2 species-level rows
// keep NULL basis in the packs, as in the seed; the hosted species-level
// total is 374 = 368 + 6). 319 verified + 374 + 3,260 + 299 = 4,252.
if (checkVenomous !== 1810 || checkNonVenomous !== 2143 || checkVenomUnknown !== 299) {
  fail('venom split is ' + checkVenomous + ' / ' + checkNonVenomous + ' / ' + checkVenomUnknown +
    ', expected 1810 / 2143 / 299 (hosted DB strip after seed 011)');
}
if (checkFamilyInferred !== 1469 || checkGenusInferred !== 1791 || checkSpeciesSourced !== 368) {
  fail('basis count is family ' + checkFamilyInferred + ' + genus ' + checkGenusInferred +
    ' + species_sourced ' + checkSpeciesSourced +
    ', expected 1469 + 1791 + 368');
}
if (speciesSourcedNullBasisCount !== 6 || manifest.venomSpeciesSourcedTotal !== 374) {
  fail('species-level sourced total is ' + manifest.venomSpeciesSourcedTotal +
    ' (' + checkSpeciesSourced + ' basis rows + ' + speciesSourcedNullBasisCount +
    ' NULL-basis round-2 rows), expected 374 (368 + 6)');
}
// 008c regression guard: epictia-tenella had no 007d links, so all 8 of
// its 008c recorded countries must be present (the live-map guard kept 1).
if (checkEpictiaTenellaCountries !== 8) {
  fail('epictia-tenella has ' + checkEpictiaTenellaCountries +
    ' recorded countries in the packs, expected 8 (all seed 008c links)');
}

console.log('offline packs written: ' + families.length + ' families, ' + checkRows + ' species (' + enrichedCount + ' enriched from the curated 326; ' + checkNullNames + ' scientific-name-only; common name ' + (totalRows - checkNullNames) + ', recorded countries ' + checkWithCountries + ', conservation ' + checkWithConservation + ', image ' + checkWithImage + ', Bangladesh ' + checkBangladesh + ')');
console.log('venom split: ' + checkVenomous + ' venomous / ' + checkNonVenomous + ' non-venomous / ' + checkVenomUnknown + ' unknown (' + (checkFamilyInferred + checkGenusInferred) + ' inferred: ' + checkFamilyInferred + ' family + ' + checkGenusInferred + ' genus; ' + checkSpeciesSourced + ' species_sourced pack rows) — matches the hosted DB strip');
console.log('packs total: ' + (totalBytes / 1024).toFixed(0) + ' KB across ' + families.length + ' files + manifest.json');
console.log('largest pack: ' + manifestFamilies.slice().sort((a, b) => b.bytes - a.bytes)[0].name + ' (' + (manifestFamilies.slice().sort((a, b) => b.bytes - a.bytes)[0].bytes / 1024).toFixed(0) + ' KB, ' + manifestFamilies.slice().sort((a, b) => b.bytes - a.bytes)[0].count + ' species)');
console.log('done.');
