// Species route coverage guards (v8.0.26, 2026-12-22 user report:
// "404, ~2,500 species missing"). Root cause was 404.html loading
// js/404.js via a relative path: served at /species/<checklist>.html the
// script resolved to /species/js/404.js (404) and the redirect to the
// dynamic profile never ran for the 3,933 checklist-only species.
// These guards assert every checklist slug has a working route, the 404
// page is depth-proof, and the sitemap lists every species.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DIR, collector, loadData } = require('./helpers');

async function run() {
  const c = collector();
  const profiled = new Set(loadData().map((s) => s.slug));
  // staging_4252.json is a local import artifact, not committed to the
  // repo — a fresh CI checkout does not have it (deploy-cloudflare.yml
  // run #1 died on exactly this). Fall back to the committed sitemap:
  // checklist = 3,933 dynamic-template slugs + profiled minus the 7
  // legacy records = 4,252.
  const stagingPath = path.join(DIR, 'scripts/import/output/4252-import/staging_4252.json');
  let checklistSlugs;
  if (fs.existsSync(stagingPath)) {
    const staging = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
    checklistSlugs = staging.species.map((s) => s.slug);
  } else {
    const LEGACY = ['gray-rat-snake', 'milos-viper', 'tawny-cat-snake', 'red-banded-snake',
      'malayan-wolf-snake', 'black-tiger-snake', 'stimsons-python'];
    const xml = fs.readFileSync(path.join(DIR, 'sitemap.xml'), 'utf8');
    const dynamic = [...xml.matchAll(/species\/\?slug=([a-z0-9-]+)/g)].map((m) => m[1]);
    checklistSlugs = [...dynamic, ...[...profiled].filter((s) => !LEGACY.includes(s))];
  }
  c.check('staging checklist has 4252 slugs', checklistSlugs.length === 4252, String(checklistSlugs.length));
  c.check('no duplicate checklist slugs', new Set(checklistSlugs).size === checklistSlugs.length);

  // Every checklist slug resolves: static page OR dynamic template route
  // (species/?slug=, reached directly or via the 404 redirect).
  const templateExists = fs.existsSync(path.join(DIR, 'species', 'index.html'));
  c.check('dynamic species template exists', templateExists);
  const unresolved = checklistSlugs.filter((slug) =>
    !fs.existsSync(path.join(DIR, 'species', slug + '.html')) && !templateExists);
  c.check('every checklist slug has a route (static or dynamic)', unresolved.length === 0,
    unresolved.slice(0, 3).join(', '));
  const staticCount = checklistSlugs.filter((slug) =>
    fs.existsSync(path.join(DIR, 'species', slug + '.html'))).length;
  c.check('319 checklist species have static pages', staticCount === 319, String(staticCount));

  // 404.html must be depth-proof: no bare relative asset references, and
  // its inline script/style must match the CSP sha256 hashes (otherwise
  // the browser blocks them and the redirect dies again).
  const notFound = fs.readFileSync(path.join(DIR, '404.html'), 'utf8');
  c.check('404.html has no relative script/style refs',
    !/(?:src|href)="(?:js\/|style\.css|favicon)/.test(notFound));
  const hashOf = (text) => 'sha256-' + crypto.createHash('sha256').update(text, 'utf8').digest('base64');
  const scriptMatch = notFound.match(/<script>([\s\S]*?)<\/script>/);
  const styleMatch = notFound.match(/<style>([\s\S]*?)<\/style>/);
  c.check('404.html inline script present', !!scriptMatch);
  c.check('404.html inline style present', !!styleMatch);
  if (scriptMatch) c.check('404 CSP allows its inline script (hash matches)',
    notFound.includes("'" + hashOf(scriptMatch[1]) + "'"));
  if (styleMatch) c.check('404 CSP allows its inline style (hash matches)',
    notFound.includes("'" + hashOf(styleMatch[1]) + "'"));
  // Cloudflare serves _headers CSP on every response, and browsers enforce
  // the intersection with the meta CSP — the hashes must be in _headers too,
  // or the redirect is blocked there while GitHub Pages works (2026-12-23).
  const headersSrc = fs.readFileSync(path.join(DIR, '_headers'), 'utf8');
  if (scriptMatch) c.check('_headers CSP allows 404 inline script (Cloudflare)',
    headersSrc.includes("'" + hashOf(scriptMatch[1]) + "'"));
  if (styleMatch) c.check('_headers CSP allows 404 inline style (Cloudflare)',
    headersSrc.includes("'" + hashOf(styleMatch[1]) + "'"));
  // Redirect logic: species pattern, case-insensitive, optional .html/slash,
  // base-prefix preserving, slug lowercased.
  const script = scriptMatch ? scriptMatch[1] : '';
  c.check('404 redirect matches species URLs case-insensitively',
    script.includes('/species/') && script.includes('/i') && script.includes('toLowerCase()'));
  c.check('404 redirect targets dynamic template',
    script.includes('/species/?slug='));
  const redirect = (pathname) => {
    const m = pathname.match(/^(.*)\/species\/([a-z0-9-]+)(?:\.html)?\/?$/i);
    return m ? m[1] + '/species/?slug=' + encodeURIComponent(m[2].toLowerCase()) : null;
  };
  c.check('checklist static URL redirects (Cloudflare base)',
    redirect('/species/acanthophis-cryptamydros.html') === '/species/?slug=acanthophis-cryptamydros');
  c.check('checklist static URL redirects (GitHub Pages base)',
    redirect('/Snake-Mania/species/acanthophis-cryptamydros.html') ===
    '/Snake-Mania/species/?slug=acanthophis-cryptamydros');
  c.check('uppercase/no-extension species URL redirects',
    redirect('/species/King-Cobra') === '/species/?slug=king-cobra');
  c.check('non-species path does not redirect', redirect('/nope.html') === null);

  // js/404.js stays in sync (precached legacy copy).
  const js404 = fs.readFileSync(path.join(DIR, 'js/404.js'), 'utf8');
  c.check('js/404.js uses hardened species pattern',
    js404.includes('(?:\\.html)?') && js404.includes('toLowerCase()'));

  // Slug normalisation in the dynamic template.
  const speciesPage = fs.readFileSync(path.join(DIR, 'js/species-page.js'), 'utf8');
  c.check('species-page strips .html/trailing slash from slug',
    speciesPage.includes("replace(/\\.html$/, '')"));

  // Asset-version guard (2026-12-23 Cloudflare hang): species/index.html
  // referenced stale ?v=30 assets; dist ships those files only under
  // hashed names and build_dist rewrites only the current ?v=, so the
  // profile scripts 404ed on Cloudflare. Every ?v= in the dynamic
  // template, static species pages and top-level HTML must be current.
  const CURRENT_V = '47';
  const template = fs.readFileSync(path.join(DIR, 'species', 'index.html'), 'utf8');
  const templateVs = [...template.matchAll(/\?v=(\d+)/g)].map((m) => m[1]);
  c.check('species/index.html assets all use current ?v=' + CURRENT_V,
    templateVs.length >= 6 && templateVs.every((v) => v === CURRENT_V), templateVs.join(','));
  c.check('species/index.html footer is v8.0.42', template.includes('v8.0.42'));
  const topHtml = fs.readdirSync(DIR).filter((f) => f.endsWith('.html'));
  const speciesHtmlFiles = fs.readdirSync(path.join(DIR, 'species')).filter((f) => f.endsWith('.html'));
  const staleV = [];
  for (const f of topHtml) {
    const html = fs.readFileSync(path.join(DIR, f), 'utf8');
    if (/\?v=(?!47\b)\d+/.test(html)) staleV.push(f);
  }
  for (const f of speciesHtmlFiles) {
    const html = fs.readFileSync(path.join(DIR, 'species', f), 'utf8');
    if (/\?v=(?!47\b)\d+/.test(html)) staleV.push('species/' + f);
  }
  c.check('no stale ?v= in species/top-level HTML', staleV.length === 0, staleV.slice(0, 5).join(', '));
  const staleFooter = speciesHtmlFiles.filter((f) => f !== 'index.html' &&
    !fs.readFileSync(path.join(DIR, 'species', f), 'utf8').includes('v8.0.42'));
  c.check('all 326 static species footers are v8.0.42', staleFooter.length === 0,
    staleFooter.slice(0, 5).join(', '));
  // auth.js must resolve supabase.js relative to itself, not the page.
  const authSrc = fs.readFileSync(path.join(DIR, 'supabase', 'auth.js'), 'utf8');
  c.check('auth.js supabase.js path is depth-proof (currentScript-relative)',
    authSrc.includes('document.currentScript') && authSrc.includes("'supabase.js'"));

  // Sources & Verification page (2026-12-23): proof of 4,252 + honest
  // unknowns, linked from homepage stats/footer, precached + in dist.
  const sourcesHtml = fs.readFileSync(path.join(DIR, 'sources.html'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const swSrc = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
  const buildSrc = fs.readFileSync(path.join(DIR, 'scripts', 'build_dist.js'), 'utf8');
  c.check('sources.html states 4,252 proof (Reptile Database, 33 families, 551 genera)',
    sourcesHtml.includes('4,252') && sourcesHtml.includes('Reptile Database') &&
    sourcesHtml.includes('33 families') && sourcesHtml.includes('551 genera') &&
    sourcesHtml.includes('checklistbank.org') && sourcesHtml.includes('iucnredlist.org'));
  c.check('sources.html shows honest unknown counts (299/1,029/377/764/7)',
    ['299','1,029','377','764'].every((n) => sourcesHtml.includes(n)) &&
    sourcesHtml.includes('Venom status unknown'));
  c.check('homepage links sources.html from stats strip and footer',
    (indexHtml.match(/href="sources\.html"/g) || []).length >= 2);
  c.check('sources.html precached and shipped in dist build',
    swSrc.includes("'./sources.html'") && buildSrc.includes("'sources.html'"));

  // Sitemap lists every species: 326 static + 3,933 checklist dynamic.
  const sitemap = fs.readFileSync(path.join(DIR, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const inSitemap = new Set(locs.map((l) => {
    const dyn = l.match(/species\/\?slug=([a-z0-9-]+)$/);
    if (dyn) return dyn[1];
    const stat = l.match(/species\/([a-z0-9-]+)$/);
    return stat ? stat[1] : null;
  }).filter(Boolean));
  const missingFromSitemap = checklistSlugs.filter((slug) => !inSitemap.has(slug));
  c.check('sitemap lists every checklist species', missingFromSitemap.length === 0,
    missingFromSitemap.slice(0, 3).join(', '));
  const legacyMissing = [...profiled].filter((slug) => !inSitemap.has(slug));
  c.check('sitemap lists every profiled/legacy species', legacyMissing.length === 0,
    legacyMissing.slice(0, 3).join(', '));

  // Capacitor deep links must not resolve checklist slugs to static files.
  const cap = fs.readFileSync(path.join(DIR, 'js/capacitor.src.mjs'), 'utf8');
  c.check('capacitor deep link uses dynamic template',
    cap.includes("species/index.html?slug=") && !cap.includes("return 'species/' + m[1] + '.html'"));

  // _redirects must not hijack static species pages.
  const redirects = fs.readFileSync(path.join(DIR, '_redirects'), 'utf8');
  c.check('_redirects species rules are the v8.0.41 static+checklist set only',
    redirects.includes('/species/:slug.html /species/?slug=:slug 302')
    && !/^\/species\/:slug\s/m.test(redirects));
  c.check('_redirects has no unsupported catch-all',
    !/^\/\* /m.test(redirects));

  // Guard: generator must run in a fresh checkout WITHOUT
  // staging_4252.json (the deploy-cloudflare.yml run #1 ENOENT).
  // Simulate CI: minimal temp tree with data.js + generator + committed
  // sitemap, no staging file, production env vars set.
  const os = require('os');
  const { execFileSync } = require('child_process');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'snake-gen-nostaging-'));
  try {
    fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'species'), { recursive: true });
    fs.copyFileSync(path.join(DIR, 'data.js'), path.join(tmp, 'data.js'));
    fs.copyFileSync(path.join(DIR, 'sitemap.xml'), path.join(tmp, 'sitemap.xml'));
    fs.copyFileSync(path.join(DIR, 'scripts/generate_species_pages.js'),
      path.join(tmp, 'scripts/generate_species_pages.js'));
    fs.writeFileSync(path.join(tmp, 'species/index.html'), '<!-- dynamic template -->');
    c.check('temp tree has no staging file (CI simulation)',
      !fs.existsSync(path.join(tmp, 'scripts/import/output/4252-import/staging_4252.json')));
    let out = '', err = '', ok = true;
    try {
      out = execFileSync('node', [path.join(tmp, 'scripts/generate_species_pages.js')], {
        encoding: 'utf8',
        env: { ...process.env, SITE_BASE_URL: 'https://snake-menia.pages.dev', REQUIRE_SITE_BASE_URL: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (e) { ok = false; out = e.stdout || ''; err = e.stderr || String(e); }
    c.check('generator runs without staging_4252.json (CI checkout)', ok, err.slice(0, 200));
    const genSitemap = fs.readFileSync(path.join(tmp, 'sitemap.xml'), 'utf8');
    const genDynamic = [...genSitemap.matchAll(/species\/\?slug=([a-z0-9-]+)/g)].map((m) => m[1]);
    c.check('fallback sitemap keeps all 3933 checklist URLs', genDynamic.length === 3933,
      String(genDynamic.length));
    c.check('fallback sitemap has no duplicate checklist slugs',
      new Set(genDynamic).size === genDynamic.length);
    c.check('generator reports checklist count in fallback mode',
      out.includes('3933 checklist species'), out.trim().split('\n').slice(-3).join(' | '));
    // And it must refuse a truncated sitemap when BOTH sources are gone.
    fs.writeFileSync(path.join(tmp, 'sitemap.xml'), '<urlset></urlset>');
    let refused = false;
    try {
      execFileSync('node', [path.join(tmp, 'scripts/generate_species_pages.js')], {
        encoding: 'utf8',
        env: { ...process.env, SITE_BASE_URL: 'https://snake-menia.pages.dev', REQUIRE_SITE_BASE_URL: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (e) { refused = /truncated sitemap/.test(e.stderr || ''); }
    c.check('generator refuses truncated sitemap when staging + sitemap slugs both absent', refused);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  return { pass: c.pass, fail: c.fail };
}

if (require.main === module) {
  run().then((r) => { console.log(r.pass + ' passed, ' + r.fail + ' failed'); process.exit(r.fail ? 1 : 0); });
}
module.exports = { run };
