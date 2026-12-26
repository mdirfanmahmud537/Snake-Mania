'use strict';
// v8.0.27 guards: atlas checklist mode, filter scope labels, recorded
// country dropdown, stale Bangladesh copy.
// Root cause pinned here: atlas setDataset rebuilt boundaries (binding
// tooltips from profiled stats) BEFORE switching stats, so
// checklist-only countries threw on st.total and the button showed
// "Checklist recorded countries unavailable — Retry" even with a
// healthy database. Reproduced with a mocked Supabase in Playwright.
const fs = require('fs'), path = require('path');
const DIR = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');
async function run() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) { pass++; console.log('  PASS ' + name); } else { fail++; console.log('  FAIL ' + name); } };
  const index = read('index.html'), script = read('script.js'), atlas = read('js/atlas.js');
  const locales = read('scripts/build_locales.js'), en = JSON.parse(read('locales/en.json'));

  // 1. Stale Bangladesh copy: 34 profiled / 88 checklist links, no 33/76.
  t('explore Bangladesh 34 in index + locales builder + en.json',
    index.includes('Explore Bangladesh (34 curated species)') &&
    locales.includes("exploreBangladesh: 'Explore Bangladesh (34 curated species)'") &&
    en.keys['atlas.exploreBangladesh'] === 'Explore Bangladesh (34 curated species)');
  t('no stale 33-curated / 76-checklist copy',
    !/33 curated|76 checklist/.test(index + script + atlas + locales) &&
    index.includes('88 checklist species have a recorded-country link'));

  // 2. Checklist atlas: stats switch before boundary rebuild; missing
  //    stats are an honest zero, never a throw.
  const setDataset = atlas.slice(atlas.indexOf('state.setDataset'));
  t('setDataset switches stats before addBoundaries',
    setDataset.indexOf('state.stats =') > -1 &&
    setDataset.indexOf('state.stats =') < setDataset.indexOf('addBoundaries(state.geoData)'));
  t('atlas statsFor zero fallback used by tooltip/popup/visible',
    atlas.includes('function statsFor(name)') &&
    atlas.includes('layer.bindTooltip(tooltipText(name)') &&
    atlas.includes('const st = statsFor(name);') &&
    !atlas.includes("deps.esc(name) + ' — ' + st.total + ' species'"));
  t('tooltips carry dataset scope and refresh on restyle',
    atlas.includes("'checklist recorded countries' : '326 profiled set'") &&
    atlas.includes('refreshTooltips();'));

  // 3. Category / venom-type profiled-only scope label visible.
  t('filter scope label for category + venom type',
    index.includes('id="filterScope"') &&
    index.includes('Category and venom type are verified only for the 326 fully profiled species') &&
    index.includes('excluded, not counted as known'));

  // 4. Country dropdown includes all recorded countries, labelled.
  t('recorded countries merged into dropdown with scope note',
    script.includes('function loadRecordedCountries()') &&
    script.includes('function mergeRecordedCountries()') &&
    script.includes('covering every recorded country') &&
    script.includes('95 profiled-set countries (all recorded countries unavailable') &&
    index.includes('id="countryScope"'));
  t('loadRecordedCountries called at boot + live rebuild',
    (script.match(/buildCountryDropdown\(\);loadRecordedCountries\(\);/g) || []).length === 2);

  // 5. Directory follows atlas dataset with scoped counts.
  t('country directory dataset-aware with scope note',
    script.includes("atlasDataset==='checklist'&&checklistDirStats") &&
    script.includes('Counts: checklist recorded countries') &&
    script.includes('Counts: 326 profiled species across 95 countries.') &&
    index.includes('id="countryDirScope"'));
  t('toggle syncs directory dataset both ways',
    script.includes("atlasDataset=on?'checklist':'profiled';atlasChecklistTotal=r.totalSpecies;renderCountryDir") &&
    script.includes("atlasDataset='profiled';renderCountryDir"));

  // 6. Checklist-only markers + fullscreen rejection handling.
  t('setDataset adds markers for checklist-only countries (ensureMarkers)',
    atlas.includes('function ensureMarkers()') &&
    setDataset.includes('ensureMarkers();'));
  t('requestFullscreen rejection is caught',
    atlas.includes('p.catch(') && atlas.includes('Fullscreen is not available here.'));

  return { pass, fail };
}
if (require.main === module) run().then((r) => process.exit(r.fail ? 1 : 0));
module.exports = { run };
