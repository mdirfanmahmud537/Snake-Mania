// v8.0.27 worker B guards: 326-scope labels (quiz/daily/spotlight/random),
// checklist favourites persistence, offline pack expiry + download UI.
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, collector, boot, sleep } = require('./helpers');
function read(rel) { return fs.readFileSync(path.join(DIR, rel), 'utf8'); }
async function run() {
  const c = collector();
  const script = read('script.js');
  const en = JSON.parse(read('locales/en.json')).keys;
  const bn = JSON.parse(read('locales/bn.json')).keys;

  // Locale keys exist EN+BN (BN actually translated, numbers present).
  for (const kind of ['quiz', 'daily', 'spotlight', 'random']) {
    const k = 'dynamic.scope.' + kind;
    c.check('scope label locale EN+BN: ' + kind,
      /326/.test(en[k] || '') && /4,252/.test(en[k] || '') &&
      /৩২৬/.test(bn[k] || '') && bn[k] !== en[k], bn[k]);
  }
  c.check('offline pack locale EN+BN (title/note/download/saved/failed)',
    ['title', 'note', 'download', 'saved', 'failed'].every((x) => {
      const k = 'dynamic.offlinePack.' + x;
      return en[k] && bn[k] && bn[k] !== en[k];
    }) && /30 days/.test(en['dynamic.offlinePack.note']));

  // Boot with a checklist-only favourite + a profiled one + legacy name.
  const { window, document, errors } = boot(null, (win) => {
    win.localStorage.setItem('snake-menia-favs',
      JSON.stringify(['acanthophis-cryptamydros', 'king-cobra', 'Black Mamba', 'not a slug!', 'acanthophis-cryptamydros']));
  });
  await sleep(120);
  const favs = window.eval('[...favs]');
  c.check('checklist favourite slug survives reload (not filtered to the 326)',
    favs.includes('acanthophis-cryptamydros') && favs.includes('king-cobra') &&
    favs.includes('black-mamba') && !favs.includes('not a slug!') &&
    favs.filter((x) => x === 'acanthophis-cryptamydros').length === 1,
    favs.join(','));
  // Toggle a checklist slug off/on and confirm localStorage round-trips it.
  window.eval("toggleFav('atheris-desaixi')");
  const stored = JSON.parse(window.localStorage.getItem('snake-menia-favs'));
  c.check('toggling a checklist favourite persists its slug to localStorage',
    stored.includes('atheris-desaixi') && stored.includes('acanthophis-cryptamydros'),
    stored.join(','));
  window.eval('reloadFavsFromStorage()');
  c.check('reloadFavsFromStorage keeps checklist slugs',
    window.eval("[...favs].includes('atheris-desaixi')") === true);

  // Visible scope labels on each surface.
  const quizNote = document.querySelector('#quiz [data-scope="quiz"]');
  const dailyNote = document.querySelector('#daily [data-scope="daily"]');
  const spotNote = document.querySelector('#spotlight [data-scope="spotlight"]');
  const randomNote = document.querySelector('#spotlightCard [data-scope="random"]');
  c.check('quiz section shows 326-scope label (i18n-keyed)',
    !!quizNote && quizNote.getAttribute('data-i18n') === 'dynamic.scope.quiz' &&
    /326 fully profiled/.test(quizNote.textContent));
  c.check('daily section + card show 326-scope label',
    !!dailyNote && document.querySelectorAll('#daily [data-scope="daily"]').length >= 2);
  c.check('spotlight section shows 326-scope label', !!spotNote);
  c.check('random/spotlight card shows 326-scope label', !!randomNote);
  c.check('random buttons carry the scope in their title',
    /326 fully profiled/.test(document.getElementById('randomSpot').title || ''));

  // Quiz dialog (practice) shows the scope label too.
  window.eval("startQuiz('mixed', true, 'practice')");
  await sleep(60);
  const dlgNote = document.querySelector('#quizContent [data-scope="quiz"]');
  c.check('daily quiz dialog shows 326-scope label', !!dlgNote &&
    /326 fully profiled/.test(dlgNote.textContent));

  // Offline pack download UI exists with honest snapshot wording.
  const panel = document.getElementById('offlinePackPanel');
  c.check('offline pack panel injected (select + download + status)',
    !!panel && !!document.getElementById('offlinePackFamily') &&
    !!document.getElementById('offlinePackDownload') &&
    /30 days/.test(panel.textContent) && /photos themselves still need internet/.test(panel.textContent));
  c.check('boot has no errors', errors.length === 0, errors.join(' | ').slice(0, 200));
  window.close();

  // Pagination: pack TTL is 30 days, not the 1 h facet TTL; a pack saved
  // 2 h / 29 d ago is still served, 31 d ago is not.
  const pagination = read('supabase/pagination.js');
  c.check('pack cache TTL is 30 days (not facet 1 h)',
    pagination.includes('PACK_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000') &&
    pagination.includes('(Date.now() - pack.savedAt) > PACK_CACHE_TTL_MS'));
  c.check('downloadPack reports pack-too-large instead of fake-saved',
    pagination.includes("err('pack-too-large:"));
  c.check('script wires downloadPack + manifest into the panel',
    script.includes('P.downloadPack(slug)') && script.includes('P.loadPackManifest()'));

  // Pack snapshot honesty: manifest provenance + refreshed counts.
  const manifest = JSON.parse(read('packs/manifest.json'));
  c.check('pack manifest labels its seed snapshot + generated date',
    /005/.test(manifest.snapshotSeeds || '') && /007\/008/.test(manifest.snapshotSeeds || '') && /010 venom/.test(manifest.snapshotSeeds || '') &&
    !!manifest.generatedAt);
  return c;
}
if (require.main === module) run().then((c) => { console.log(c.pass + ' passed, ' + c.fail + ' failed'); process.exit(c.fail ? 1 : 0); });
module.exports = { run };
