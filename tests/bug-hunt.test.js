// Bug-hunt round guards (v8.0.19, 2026-12-13).
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, collector, boot, sleep } = require('./helpers');
function read(rel) { return fs.readFileSync(path.join(DIR, rel), 'utf8'); }
async function run() {
  const c = collector();
  const script = read('script.js');
  const index = read('index.html');
  const css = read('style.css');
  const sw = read('sw.js');

  c.check('habitat cards use predicate state, not search text',
    script.includes("habitat:'all'") && script.includes('function setHabitat') && script.includes('habOk') && index.includes('id="habitatChip"') && !script.includes("h.label.toLowerCase().split(' ')[0]"));
  c.check('reset clears collection and habitat chips/state',
    script.includes("state.collection='all';state.habitat='all';state.continent='all';"));
  c.check('atlas uses real country-to-continent mapping',
    script.includes('COUNTRY_CONTINENTS') && script.includes("'Bangladesh':['Asia']") && script.includes("'Australia':['Oceania']") && !script.includes('_ccCache'));
  c.check('offline fallback settles badge, qualifier, totals and status',
    script.includes('function settleOfflineFallback') && script.includes('Database unavailable') && script.includes('299 venom-unknown species need the live database'));
  c.check('browse=local renders curated set immediately',
    script.includes("get('browse')==='local'") && script.includes('Local curated browsing requested'));
  c.check('quiz photo failure is unscored/skip, feedback uses option label',
    script.includes('Photo unavailable') && script.includes('quizSkipPhoto') && script.includes('const answerLabel='));
  c.check('spotlight random does not open modal',
    script.includes('function doSpotlightRandom') && script.includes("const _rs=$('randomSpot')"));
  c.check('dynamic species template strict CSP, no inline style',
    !read('species/index.html').includes('unsafe-inline') && !read('species/index.html').includes('<style>') && css.includes('.sp-photo-wrap'));
  c.check('v8.0.42 species no-photo placeholder in flow, not absolute over breadcrumb',
    css.includes('.sp-photo-placeholder{position:relative;inset:auto;'));
  const sp = read('js/species-page.js');
  c.check('dynamic species page: vm class, no stray Photo caption, timeout, safe refs',
    sp.includes("class=\"vm-'") && !sp.includes('style="width:') && sp.includes('if (photo && credit)') && sp.includes('Promise.race') && sp.includes('safeUrl(r.url)') && !sp.includes('fetch-failed'));
  c.check('i18n reverse lookup uses stored English original',
    read('js/i18n.js').includes('reverseMap[norm(node._i18nOrig)]') && read('js/i18n.js').includes('isReady'));
  const rootHtml = fs.readdirSync(DIR).filter((f) => f.endsWith('.html'));
  c.check('every root page with main-nav has menuToggle + mainNav id',
    rootHtml.every((f) => { const h = read(f); return !h.includes('class="main-nav"') || (h.includes('id="menuToggle"') && h.includes('id="mainNav"')); }));
  c.check('no nav-open class remains in page scripts',
    !['js/ai-scanner.js','js/anatomy.js','js/leaderboard.js'].some((f) => read(f).includes('nav-open')));
  c.check('previously dead mobile-nav pages load shared toggle',
    ['museum.html','ecosystem.html','myths.html','passport.html','battle.html'].every((f) => read(f).includes('js/nav-toggle.js?v=47')));
  c.check('privacy/dashboard/auth/leaderboard stale copy removed',
    !read('privacy.html').includes('No Supabase backend is connected yet') && !read('privacy.html').includes('Google Translate')
    && !read('dashboard.html').includes('Account sync is not connected yet') && !read('dashboard.html').includes('SETUP_GUIDE.md')
    && !read('auth.html').includes('needs the Google provider enabled') && !read('leaderboard.html').includes('snake-menia-quiz-history'));
  c.check('manifest/sw/package copy and version current',
    read('manifest.webmanifest').includes('4,252 living snake species') && !sw.includes('Snake Menia needs')
    && sw.includes("CACHE_VERSION = 'v8.0.42'") && JSON.parse(read('package.json')).version === '8.0.42');
  c.check('v8.0.42 checklist .html redirect: Pages Function + SW follow',
    read('_redirects').includes('/species/:slug.html /species/?slug=:slug 302') && read('_redirects').indexOf('/species/king-cobra.html /species/king-cobra 302') < read('_redirects').indexOf('/species/:slug.html') && read('functions/species/[[path]].js').includes("'/species/?slug='")
    && read('functions/species/[[path]].js').includes('ASSETS.fetch')
    && sw.includes("redirect: 'follow'") && sw.includes('response.redirected')
    && !sw.includes('const response = await fetch(request);'));
  c.check('precache exact versioned URLs + storage.js',
    ['./js/capacitor.js?v=47','./js/auth-page.js?v=47','./js/nav-toggle.js?v=47','./js/install-page.js?v=47','./supabase/storage.js'].every((u) => sw.includes("'" + u + "'")));
  c.check('accessibility fixes: passport label, anatomy group, contrast, h1s',
    read('js/passport.js').includes("aria-label', 'Countries stamped'") && !read('anatomy.html').includes('role="img"')
    && css.includes('.page-404 a.btn') && css.includes('background:#e07a4a;color:#1e1812')
    && ['venom-lab.html','evolution.html','time-machine.html'].every((f) => read(f).includes('<h1')));
  c.check('evolution pluralisation + flag fallback specificity',
    read('js/evolution.js').includes("' genus'") && read('js/evolution.js').includes("' family'")
    && css.includes('.detail-field b .flag-fallback{display:inline-flex}'));
  c.check('footer links/version/emblem fixed',
    index.includes('href="privacy.html">Privacy') && index.includes('v8.0.42') && !index.includes('NATRICIDAE'));
  c.check('copy honesty: 326 profiled, 324 with a verified image (314 photos + 10 illustrations)',
    index.includes('326 fully profiled (324 with a verified image)')
    && read('README.md').includes('324 with a verified image: 314 photographs + 10 labelled historical illustrations')
    && read('locales/en.json').includes('324 of the 326 have a verified image')
    && read('locales/bn.json').includes('৩২৪টির যাচাইকৃত ছবি/চিত্র আছে')
    && ![index, read('README.md'), read('scripts/build_locales.js'), read('locales/en.json')]
      .some((t) => t.includes('324 with verified photos') || t.includes('326 fully profiled with photos')
        || t.includes('verified scientific records') || t.includes('4252+')));

  c.check('details enrichment copy: scoped counts, recorded-in, attribution, unknowns visible',
    index.includes('common name for 3,556') && index.includes('recorded countries for 3,926')
    && index.includes('IUCN conservation category for 3,169')
    && index.includes('Venom totals include family/genus-inferred')
    && index.includes('labelled inferred') && !index.includes('species-level sourced for 320 more')
    && index.includes('not species-verified')
    && read('sources.html').includes('1,029 have no verified photograph yet')
    && index.includes('Reptile Database (CC BY, via ChecklistBank)')
    && index.includes('IUCN Red List (CC BY 4.0, via GBIF)')
    && index.includes('Wikidata (CC0)')
    && read('js/species-page.js').includes('Not evaluated — no IUCN Red List assessment found')
    && read('js/species-page.js').includes('not a verified complete range')
    && read('README.md').includes('187 countries in the countries table')
    && ![index, script, read('README.md'), read('USER_GUIDE.md'), read('scripts/build_locales.js'), read('manifest.webmanifest'), read('venom-lab.html')]
      .some((t) => t.includes('not yet verified for most')
        || t.includes('still lack verified distribution')
        || t.includes('876 + 850 + 2,526') || t.includes('3,535 / 3,878 / 3,143')
        || t.includes('3,198 species rows') || t.includes('Not yet assessed (IUCN)')));
  c.check('v8.0.20 DB filters: country code, venom None, region pause, resume',
    script.includes('COUNTRY_CODES[$(') && script.includes("'__none__'")
    && read('supabase/pagination.js').includes("q.eq('venom', '{}')")
    && script.includes('function maybeResumeDbBrowse') && script.includes('Region is only verified'));
  c.check('v8.0.20 compare snapshots + quiz skip denominator + guest-key safety',
    script.includes('compareList.push(s)') && script.includes('quiz.skipped')
    && !script.includes("['snake-menia-favs','snake-menia-collections'"));
  c.check('v8.0.20 battle achievement no recursion; admin preserves null venom',
    !read('js/battle.js').includes('    renderAchievements();\n  }\n\n  function renderHistory')
    && read('admin.js').includes("rating: $('editRating').value.trim() === '' ? null")
    && read('admin.js').includes('— Unknown —'));
  c.check('v8.0.20 realtime notifies without whole-set fetch; notices hidden by default',
    read('supabase/sync.js').includes('cb(null, null)')
    && /id="communityNotice"[^>]*hidden/.test(read('community.html'))
    && /id="messagesNotice"[^>]*hidden/.test(read('messages.html')));
  c.check('v8.0.20 canonical + skip link + precache messages',
    ['index.html','battle.html','privacy.html','passport.html'].every((f) => read(f).includes('rel="canonical"'))
    && index.includes('class="skip-link"') && sw.includes("'./messages.html'") && sw.includes("'./messages.js'"));
  c.check('v8.0.20 venom-type options carry English values (i18n-safe)',
    index.includes('<option value="Neurotoxic"') && index.includes('<option value="Anticoagulant"'));

  const community = read('community.js');
  const messages = read('messages.js');
  const admin = read('admin.js');
  const adminHtml = read('admin.html');
  c.check('community feed: keyset cursor paging, dedupe, generation guard (no offset)',
    community.includes("created_at.lt.\"") && community.includes('seenPostIds') &&
    community.includes('feedGeneration') && !community.includes('feedOffset') &&
    !community.includes('listPosts(limit, offset)'));
  c.check('community reactions update in place; full refresh preserves scrollY',
    (function () {
      const i = community.indexOf('Store.toggleReaction(p.id, rt.type)');
      return i !== -1 && !community.slice(i, i + 700).includes('refreshFeedView') &&
        community.includes('window.scrollTo(0, scrollY)');
    })());
  c.check('admin species pickers: server-search combobox, no 1000-row truncation',
    !admin.includes('.limit(1000)') && admin.includes('searchSpeciesOptions') &&
    admin.includes(".limit(50)") && admin.includes('common_name.ilike.%') &&
    ['imageSpeciesSearch','refSpeciesSearch','countrySpeciesSearch'].every((id) => adminHtml.includes('id="' + id + '"')) &&
    admin.includes('Showing ') && admin.includes('of ') && admin.includes('matches — type to narrow'));
  c.check('admin user_roles fetched by range loop with user_id order (no row-cap truncation)',
    admin.includes("from('user_roles').select('user_id,role').order('user_id').range(from, from + page - 1)"));
  c.check('announcements are really read on community page; achievements honestly labelled stored-only',
    community.includes("from('announcements')") && community.includes('announcementsBanner') &&
    adminHtml.includes('shown as a banner at the top of the Community page') &&
    adminHtml.includes('Stored only — not shown in the app yet') &&
    admin.includes("toast('Achievement stored — not shown in the app yet.')") &&
    !adminHtml.includes('the app reads this table'));
  c.check('account switch: community + messages reload on user-ID change, not signed-in boolean',
    community.includes('nextUserId !== currentUserId') && messages.includes('nextUserId !== currentUserId') &&
    !community.includes('wasSignedIn') && !messages.includes('wasSignedIn'));

  // Behavioural: habitat count equals library total; reset clears collection.
  const { window, document } = boot('http://localhost/?browse=local');
  await sleep(80);
  const habitatCards = [...document.querySelectorAll('.habitat-card')];
  let habitatOk = habitatCards.length === 8;
  for (const card of habitatCards) {
    const n = Number(card.querySelector('.collection-count').textContent);
    card.click();
    const m = document.getElementById('count').textContent.match(/of (\d+) matching/);
    if (!m || Number(m[1]) !== n) habitatOk = false;
    document.getElementById('reset').click();
  }
  c.check('habitat card count equals filtered library total (all 8)', habitatOk);
  const cobra = [...document.querySelectorAll('.collection-card')].find((x) => x.textContent.includes('Cobras'));
  if (cobra) cobra.click();
  const beforeReset = document.getElementById('count').textContent;
  document.getElementById('reset').click();
  c.check('reset after Cobras collection returns to 326 and hides chip',
    /of 24 matching/.test(beforeReset) && /of 326 matching/.test(document.getElementById('count').textContent)
    && document.getElementById('collectionChip').hidden === true,
    beforeReset + ' -> ' + document.getElementById('count').textContent);
  window.close();

  console.log(`\nBug hunt: ${c.pass} passed, ${c.fail} failed`);
  return { pass: c.pass, fail: c.fail };
}
if (require.main === module) run().then(({ fail }) => process.exit(fail ? 1 : 0));
module.exports = { run };
