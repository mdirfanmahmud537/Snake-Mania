// Deep audit round (v8.0.33, local) — regression guards for bugs found
// after the v8.0.33 bug-audit round: atlas continent pollution, inferred
// counts including species_sourced, "No venom" filter matching
// inferred/unknown rows, http:// photos blocked by CSP, quiz species
// repeats, search-suggest race, compare/detail unknown handling.
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, collector, boot, sleep } = require('./helpers');
function read(rel) { return fs.readFileSync(path.join(DIR, rel), 'utf8'); }

async function run() {
  const c = collector();
  const script = read('script.js');
  const atlas = read('js/atlas.js');
  const pagination = read('supabase/pagination.js');
  const speciesPage = read('js/species-page.js');

  // --- Atlas: continent filter uses the country mapping, not species ranges
  c.check('atlas continent comes from COUNTRY_CONTINENTS dep, not species continents',
    script.includes('COUNTRY_GEO,COUNTRY_CODES,COUNTRY_CONTINENTS,SNAKES') &&
    atlas.includes('deps.COUNTRY_CONTINENTS'));
  c.check('inferred counts exclude species_sourced (script + pagination atlas)',
    script.includes("s.venomBasis==='family_inferred'||s.venomBasis==='genus_inferred'") &&
    pagination.includes("sp.venom_basis === 'family_inferred' || sp.venom_basis === 'genus_inferred'") &&
    !pagination.includes('if (sp.venom_basis) bucket.inferred++'));

  // --- Pagination behaviour (pure internals, no network)
  const P = require('../supabase/pagination.js');
  const I = P._internals;
  const mapped = I.mapSpeciesRow(
    { id: 'x-snake', common_name: null, scientific_name: 'Xus snakeus', family_id: 1, rating: null, venom: null, checklist_version: 'v', genus: 'Xus' },
    { familiesById: { 1: 'Colubridae' }, imagesBySpecies: { 'x-snake': [{ url: 'http://fm-digital-assets.fieldmuseum.org/1/2/a.jpg', is_primary: true }] } });
  c.check('mapSpeciesRow upgrades http:// photo to https:// (CSP img-src)',
    mapped.image === 'https://fm-digital-assets.fieldmuseum.org/1/2/a.jpg', mapped.image);
  const nanOpts = I.normalizeOpts({ page: NaN, pageSize: 'nope' });
  c.check('normalizeOpts never yields NaN page/pageSize',
    nanOpts.page === 1 && nanOpts.pageSize === I.DEFAULT_PAGE_SIZE, JSON.stringify(nanOpts));

  // "No venom" pack filter: verified rating 0 only.
  const packRows = [
    { id: 'verified-non', slug: 'verified-non', name: 'Verified Non', scientific: 'A a', family: 'Testidae', rating: 0, venomBasis: null, venom: [], countries: [], altNames: [], bangla: 'বাংলা নাম' },
    { id: 'inferred-venomous', slug: 'inferred-venomous', name: 'Inferred Venomous', scientific: 'B b', family: 'Testidae', rating: 3, venomBasis: 'family_inferred', venom: [], countries: [], altNames: [] },
    { id: 'inferred-non', slug: 'inferred-non', name: 'Inferred Non', scientific: 'C c', family: 'Testidae', rating: 0, venomBasis: 'genus_inferred', venom: [], countries: [], altNames: [] },
    { id: 'unknown', slug: 'unknown', name: 'Unknown', scientific: 'D d', family: 'Testidae', rating: null, venomBasis: null, venom: [], countries: [], altNames: [] },
  ];
  I.storePackRows('testidae', packRows, '2026-12-23');
  const nonePage = await I.fetchPackPage(I.normalizeOpts({ family: 'Testidae', venomType: '__none__', pageSize: 10 }));
  c.check('pack "No venom" returns only verified non-venomous (not inferred/unknown)',
    nonePage && nonePage.total === 1 && nonePage.rows[0].id === 'verified-non',
    nonePage ? nonePage.rows.map((r) => r.id).join(',') : 'null');
  const banglaPage = await I.fetchPackPage(I.normalizeOpts({ family: 'Testidae', search: 'বাংলা', pageSize: 10 }));
  c.check('pack search matches Bangla names',
    banglaPage && banglaPage.total === 1 && banglaPage.rows[0].id === 'verified-non');

  // "No venom" DB query shape: venom={} AND rating=0 AND venom_basis IS NULL.
  const filters = [];
  const chain = {};
  ['select', 'eq', 'is', 'not', 'order', 'range', 'contains', 'gt', 'gte', 'lte', 'ilike', 'or'].forEach((m) => {
    chain[m] = (...args) => { filters.push([m, ...args]); return chain; };
  });
  await I.buildPageQuery({ from: () => chain }, I.normalizeOpts({ venomType: '__none__' }));
  c.check('DB "No venom" query requires rating 0 and NULL venom_basis',
    filters.some((f) => f[0] === 'eq' && f[1] === 'rating' && f[2] === 0) &&
    filters.some((f) => f[0] === 'is' && f[1] === 'venom_basis' && f[2] === null),
    JSON.stringify(filters));

  // --- Packs on disk: no CSP-blocked http:// photos
  const manifest = JSON.parse(read('packs/manifest.json'));
  let httpImages = 0;
  for (const fam of manifest.families) {
    const pack = JSON.parse(read(fam.file));
    httpImages += pack.species.filter((r) => (r.image || '').startsWith('http://')).length;
  }
  c.check('offline packs contain no http:// image URLs', httpImages === 0, String(httpImages));

  // --- Stale numbers / scope copy
  const guide = read('USER_GUIDE.md');
  c.check('USER_GUIDE venom/photo numbers are current and scoped',
    guide.includes('species-level\n  sourced for 374') && guide.includes('family/genus-inferred for 3,260') &&
    guide.includes('not yet verified for 299') && guide.includes('3,223 checklist species have a verified photo') &&
    !guide.includes('1,538') && !guide.includes('2,389'));
  c.check('404 redirect comment counts 3,933 checklist-only species',
    read('js/404.js').includes('3,933 checklist-only') && !read('js/404.js').includes('3,926 checklist'));
  const sw = read('sw.js');
  c.check('SW runtime-caches verified-photo hosts + flag CDN',
    ['fm-digital-assets', 'ids\\.si\\.edu', 'live\\.staticflickr', 'images\\.ala\\.org\\.au', 'flagcdn'].every((h) => sw.includes(h)));
  c.check('species page: safe photo URL, encoded slugs, pack access without config gate',
    speciesPage.includes("safeUrl(String(s.image).replace") &&
    speciesPage.includes('encodeURIComponent(s.slug || s.id') &&
    speciesPage.includes('encodeURIComponent(r.slug || r.id') &&
    !speciesPage.includes('!P.isConfigured()'));
  c.check('search suggest DB top-up is token-guarded (no reopen/duplicate race)',
    script.includes('_suggestToken') && script.includes('_tok!==_suggestToken'));

  // --- Behavioural: quiz never repeats a species in one run
  const { window, document, errors } = boot('http://localhost/?browse=local');
  await sleep(80);
  const quizDupes = window.eval(`(() => {
    let dupes = 0;
    const names = SNAKES.map(s => s.name).sort((a, b) => b.length - a.length); // longest first: 'Grass Snake' must not shadow 'Olive Grass Snake'
    for (const diff of ['beginner','intermediate','expert','mixed']) {
      for (let run = 0; run < 200; run++) {
        const qs = buildQuiz(diff, false);
        const seen = qs.map(q => q.kind === 'photo' ? q.answer : names.find(n => q.q.includes(n)));
        if (new Set(seen).size !== seen.length) dupes++;
      }
    }
    return dupes;
  })()`);
  c.check('quiz: no species repeats within a run (800 runs, all difficulties)', quizDupes === 0, String(quizDupes));

  // --- Behavioural: compare unknown length/diet never "loses"
  window.eval(`(() => {
    compareList.length = 0;
    toggleCompare({id:'a-x',slug:'a-x',name:'A Snake',scientific:'A a',family:'',rating:0,ratingLabel:'Non-venomous',venom:[],countries:[],length:'',diet:'',habitat:'',region:'',activity:'',conservation:''});
    toggleCompare({id:'b-x',slug:'b-x',name:'B Snake',scientific:'B b',family:'Viperidae',rating:3,ratingLabel:'Medically significant',venom:[],countries:['India'],length:'1.0–2.0 m',diet:'Rodents',habitat:'Forest',region:'Asia',activity:'Nocturnal',conservation:'Least Concern'});
    openCompare();
  })()`);
  const cmpText = document.getElementById('compareContent').textContent;
  const winCells = [...document.querySelectorAll('#compareContent td.win')].map((td) => td.textContent);
  c.check('compare: unknown length gets no win highlight; unknown diet is not "No"',
    !winCells.some((t) => t.includes('1.0–2.0')) && cmpText.includes('Not yet verified'),
    winCells.join(' | '));

  // --- Behavioural: checklist detail shows unknowns, never invented "No"
  window.eval(`openDetail({id:'c-x',slug:'c-x',name:'C Snake',scientific:'C c',family:'Colubridae',rating:null,ratingLabel:'',venom:[],countries:[],category:'',region:'',habitat:'',diet:'',behavior:'',length:'',activity:'',conservation:'',note:'',altNames:[],references:[]})`);
  const detailText = document.getElementById('detailContent').textContent;
  c.check('detail: unknown diet/venom read as not verified, never "No venom"',
    detailText.includes('Not yet verified') && detailText.includes('Venom status unverified') &&
    !detailText.includes('No venom'));
  c.check('boot has no errors', errors.length === 0, errors.join('; '));
  window.close();

  console.log(`\nAudit v8.0.33: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}
if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
