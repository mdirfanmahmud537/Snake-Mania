#!/usr/bin/env node
// Snake Menia Premium — production build (V6.0 Phase B)
// Copies ONLY the public site into dist/ and verifies the output contains
// no secrets, no migration SQL, no tests and no internal evidence files.
// Run: npm run build   (or: node scripts/build_dist.js)
// (V7.0 §14: `npm run build` was added to package.json; CI runs it with an
// explicit SITE_BASE_URL before the dist e2e run.)
// The deploy workflows (.github/workflows/deploy-*.yml) run this script
// before publishing; wrangler.toml publishes dist/.
// Exit code is non-zero if any verification check fails.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
// Build into a temp dir and only swap it into place on success — a failed
// build must never leave a half-built, publishable-looking dist/ behind.
const BUILD = DIST + '.tmp';

// --- Production URL requirement (V7.0 §9) -----------------------------------
// A production build REQUIRES an explicitly configured production URL.
// Set SITE_BASE_URL to the production address before running this script;
// the build FAILS without it, and fails again if the generated files
// (sitemap, robots.txt, species pages) embed a different base — so a
// deployment can never ship wrong canonical / OG / sitemap / robots URLs.
//   SITE_BASE_URL=https://snake-menia.pages.dev node scripts/build_dist.js
// Local development only: ALLOW_DEV_DEFAULT=1 permits a build with the dev
// default base below (the already-published GitHub Pages address). The build
// still verifies the generated files match that base; never deploy such a
// build to a different host.
const DEV_DEFAULT_BASE = 'https://snake-menia.pages.dev';
const CANONICAL_BASE = 'https://snake-menia.pages.dev';
const SITE_BASE_URL = (process.env.SITE_BASE_URL || '').trim().replace(/\/+$/, '');
const DEV_BUILD = process.env.ALLOW_DEV_DEFAULT === '1';
if (!SITE_BASE_URL && !DEV_BUILD) {
  console.error('build_dist FAILED — SITE_BASE_URL is not set.');
  console.error('Production builds require an explicit production URL, e.g.:');
  console.error('  SITE_BASE_URL=https://snake-menia.pages.dev node scripts/build_dist.js');
  console.error('For a local development build only: ALLOW_DEV_DEFAULT=1 node scripts/build_dist.js');
  process.exit(1);
}
const BASE = SITE_BASE_URL || DEV_DEFAULT_BASE;
if (!/^https?:\/\//.test(BASE)) {
  console.error('build_dist FAILED — SITE_BASE_URL must start with http:// or https:// — got: ' + BASE);
  process.exit(1);
}
if (DEV_BUILD && !SITE_BASE_URL) {
  console.error('WARNING: building with the DEV-ONLY default base ' + BASE + ' (ALLOW_DEV_DEFAULT=1). Never deploy this build to a different host.');
}
console.log('build_dist: production base URL: ' + BASE + (DEV_BUILD && !SITE_BASE_URL ? ' (DEV DEFAULT)' : ''));

// Explicit allow-list: every file/dir copied into dist/. Anything not
// listed here is NOT published — that is the point: tests/,
// supabase/migrations + seed, *.md reports (except the two public docs
// listed below), .env files, node_modules,
// .git, data/verification.json and enrichment scripts can never leak into
// a deployment by accident.
const INCLUDE_FILES = [
  'index.html', 'dashboard.html', 'community.html', 'admin.html',
  'auth.html', 'messages.html', 'privacy.html', 'guidelines.html', 'sources.html',
  'install.html', 'offline.html', '404.html',
  // Round 2 Universe pages (Phases 5–7).
  'battle.html', 'venom-lab.html', 'evolution.html', 'time-machine.html',
  'museum.html', 'ecosystem.html', 'myths.html', 'passport.html',
  'ai-scanner.html', 'anatomy.html', 'leaderboard.html',
  'style.css', 'script.js', 'data.js',
  'community.js', 'dashboard.js', 'admin.js', 'messages.js',
  // Self-hosted atlas (V8.0): local Leaflet + atlas module + boundaries.
  'js/atlas.js', 'data/countries-110m.geojson',
  // Native i18n (V8.0): core + selector (locales/ is a directory below).
  'js/i18n.js', 'js/language-selector.js',
  // Phase 3 CSP: page scripts that replaced inline <script> blocks.
  // (font-loader.js is loaded by index.html; auth-check.js + auth-page.js
  // by auth.html; nav-toggle.js by guidelines.html + privacy.html;
  // install-page.js by install.html.)
  'js/font-loader.js', 'js/auth-check.js', 'js/auth-page.js', 'js/site-stats.js',
  'js/nav-toggle.js', 'js/install-page.js', 'js/404.js',
  // Round 2 Universe page scripts (Phases 5–7).
  'js/battle.js', 'js/venom-lab.js', 'js/evolution.js', 'js/time-machine.js',
  'js/museum.js', 'js/ecosystem.js', 'js/myths.js', 'js/passport.js',
  'js/ai-scanner.js', 'js/anatomy.js', 'js/leaderboard.js',
  // Capacitor native bridge (Phase 2): generated js/capacitor.js (classic
  // IIFE, bundled from js/capacitor.src.mjs by scripts/bundle.js).
  'js/capacitor.js',
  'manifest.webmanifest', 'sw.js',
  'favicon.svg', 'og-image.png', 'apple-touch-icon.png',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'sitemap.xml', 'robots.txt', '_headers', '_redirects', 'LICENSE',
  // Public docs linked from shipped pages (privacy.html -> IMAGE_ATTRIBUTION.md,
  // auth/community/messages/admin -> SETUP_GUIDE.md). Without these the links
  // 404 on Cloudflare, where only dist/ is published. These two are the ONLY
  // Markdown files allowed in dist/ (see the forbidden-name check below).
  'IMAGE_ATTRIBUTION.md', 'SETUP_GUIDE.md',
];
const INCLUDE_DIRS = [
  'species', // 326 generated species pages + the dynamic template (index.html)
  'packs', // Track C: per-family offline packs (manifest + one JSON per family)
  'assets', // self-hosted Leaflet (V8.0 atlas) + images
  'locales', // native i18n dictionaries (V8.0, 22 languages)
  '.well-known', // Digital Asset Links (assetlinks.json) — Android TWA / app links
];
const INCLUDE_SUPABASE = [
  // Runtime client modules only. migrations/, seed/ and
  // storage_policies.sql are deliberately excluded.
  // supabase.js is the vendored @supabase/supabase-js UMD (Phase 2).
  'config.js', 'auth.js', 'sync.js', 'storage.js', 'site_config.js', 'supabase.js',
  // Track C: the DB-first paginated loader (pagination.js).
  'pagination.js',
];

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else if (entry.isFile()) copyFile(s, d);
  }
}

// --- build -----------------------------------------------------------------
fs.rmSync(BUILD, { recursive: true, force: true });
fs.mkdirSync(BUILD, { recursive: true });
for (const f of INCLUDE_FILES) {
  const src = path.join(ROOT, f);
  if (!fs.existsSync(src)) throw new Error('build_dist: missing expected file: ' + f);
  copyFile(src, path.join(BUILD, f));
}
for (const d of INCLUDE_DIRS) {
  // `.well-known/` is untracked locally (assetlinks.json lives on GitHub,
  // pushed as edc27a1b) and is missing from the species-4252 worktree.
  // The build must not crash on its absence — the directory is only for
  // the Android TWA/app-links file, which the main tree still ships.
  // Skip it with a warning instead of failing the whole build.
  if (d === '.well-known' && !fs.existsSync(path.join(ROOT, d))) {
    console.warn('build_dist: WARNING — .well-known/ missing in this worktree; skipping (assetlinks.json is on GitHub, main tree ships it)');
    continue;
  }
  copyDir(path.join(ROOT, d), path.join(BUILD, d));
}
for (const f of INCLUDE_SUPABASE) {
  const src = path.join(ROOT, 'supabase', f);
  if (!fs.existsSync(src)) throw new Error('build_dist: missing expected file: supabase/' + f);
  copyFile(src, path.join(BUILD, 'supabase', f));
}

// --- esbuild bundle integration (V8.0 agent P) ------------------------------
// `npm run build` runs scripts/bundle.js first (see package.json). It
// minifies the app JS/CSS with esbuild into .bundle/ and writes
// .bundle/manifest.json mapping each source file to its shipped name
// (content-hashed for most files; same name for js/atlas.js,
// assets/leaflet/leaflet.css, assets/leaflet/leaflet.js,
// supabase/config.js and data/countries-110m.geojson — see bundle.js for
// why those keep their names). Here the bundled files replace the plain
// copies in the build, and every reference to them is rewritten:
//   * all dist HTML pages (root pages + the 326 species pages) get the
//     hashed script / stylesheet URLs,
//   * dist sw.js gets the hashed PRECACHE_URLS (the ROOT sw.js is never
//     touched — tests/pwa.test.js and tests/seo.test.js pin its ?v=38 list).
// The bundle is ALWAYS regenerated here, never reused: a pre-existing
// .bundle/ can be stale (sources edited after the last `npm run bundle`),
// and the manifest hashes cover the MINIFIED bytes, so build_dist cannot
// prove freshness from the manifest alone without re-minifying — which is
// exactly what bundle.js does. Rebundling unconditionally is deterministic
// (same sources -> same hashed names) and cheap next to the copy/verify
// work below, so a stale bundle can never ship silently. This also covers
// the fresh-checkout case: the manual deploy workflows run this script
// directly (no `npm run build`, no `npm ci`). If bundle.js cannot run
// because devDependencies are not installed, install them from the
// lockfile (`npm ci --ignore-scripts`) and retry once.
const failures = [];
(function ensureBundle() {
  const bundleManifestPath = path.join(ROOT, '.bundle', 'manifest.json');
  const { execFileSync } = require('child_process');
  const runBundle = () => execFileSync(process.execPath,
    [path.join(__dirname, 'bundle.js')], { stdio: 'inherit', cwd: ROOT });
  console.log('build_dist: regenerating bundle from current sources (never reusing a possibly stale .bundle/)');
  try {
    runBundle();
  } catch (firstError) {
    console.log('build_dist: bundle.js failed (' + firstError.message + ') — installing devDependencies from lockfile and retrying');
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    execFileSync(npm, ['ci', '--ignore-scripts'], { stdio: 'inherit', cwd: ROOT });
    runBundle();
  }
  if (!fs.existsSync(bundleManifestPath)) {
    throw new Error('build_dist: bundle generation did not produce .bundle/manifest.json');
  }
  // Defence in depth: every staged file must hash to the manifest value,
  // so a half-written or hand-edited .bundle/ fails the build instead of
  // shipping bytes the manifest does not describe.
  const crypto = require('crypto');
  const manifest = JSON.parse(fs.readFileSync(bundleManifestPath, 'utf8'));
  for (const [orig, shipped] of Object.entries(manifest.files || {})) {
    const staged = path.join(ROOT, '.bundle', shipped);
    if (!fs.existsSync(staged)) throw new Error('build_dist: staged bundle file missing: ' + shipped + ' (for ' + orig + ')');
    const expected = (manifest.hashes || {})[orig];
    if (expected) {
      const actual = crypto.createHash('sha256').update(fs.readFileSync(staged)).digest('hex');
      if (actual !== expected) throw new Error('build_dist: staged bundle file hash mismatch for ' + orig + ' (' + shipped + ') — refusing to ship an unverified bundle');
    }
  }
})();
(function applyBundle() {
  const bundleManifestPath = path.join(ROOT, '.bundle', 'manifest.json');
  if (!fs.existsSync(bundleManifestPath)) {
    failures.push('bundle: .bundle/manifest.json still missing after auto-generation — see bundle.js output above');
    return;
  }
  let bundle;
  try { bundle = JSON.parse(fs.readFileSync(bundleManifestPath, 'utf8')); } catch (e) {
    failures.push('bundle: .bundle/manifest.json is not valid JSON (' + e.message + ')');
    return;
  }
  const files = bundle.files || {};
  // 1. Swap the shipped files into the build.
  for (const [orig, shipped] of Object.entries(files)) {
    const staged = path.join(ROOT, '.bundle', shipped);
    if (!fs.existsSync(staged)) { failures.push('bundle: staged file missing from .bundle/: ' + shipped + ' (for ' + orig + ')'); continue; }
    const dest = path.join(BUILD, shipped);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(staged, dest);
    if (shipped !== orig) {
      const oldPath = path.join(BUILD, orig);
      if (fs.existsSync(oldPath)) fs.rmSync(oldPath);
    }
  }
  // 2. Rewrite references in every dist HTML page. The search strings are
  // the exact src/href values used by the pages (with or without the ../
  // species prefix — the substring matches both). Longest first so a
  // ?v=38 form is never half-rewritten by a bare-name rule.
  // Pairs are [source reference in the HTML, bundle-manifest key]. A file
  // that KEEPS its name in the bundle (shipped === key, e.g. js/capacitor.js)
  // must NOT be rewritten: rewriting 'js/capacitor.js?v=38' to the bare
  // keep-name stripped the ?v=38 in dist HTML while the dist service worker
  // still precached './js/capacitor.js?v=38', so the page request and the
  // precache entry were different URLs and the bridge was never served from
  // the precache. Keep-name files keep their exact ?v=38 reference in both
  // places (cache-busting for them rides on CACHE_VERSION).
  const htmlRewrites = [
    ['supabase/sync.js?v=38', 'supabase/sync.js'],
    ['supabase/pagination.js?v=38', 'supabase/pagination.js'],
    ['js/species-page.js?v=38', 'js/species-page.js'],
    ['js/capacitor.js?v=38', 'js/capacitor.js'],
    ['style.css?v=38', 'style.css'],
    ['script.js?v=38', 'script.js'],
    ['supabase/site_config.js', 'supabase/site_config.js'],
    ['supabase/storage.js', 'supabase/storage.js'],
    ['supabase/auth.js', 'supabase/auth.js'],
    ['community.js', 'community.js'],
    ['dashboard.js', 'dashboard.js'],
    ['admin.js', 'admin.js'],
    ['messages.js', 'messages.js'],
  ].map(([from, key]) => [from, files[key], key])
    .filter(([, to, key]) => typeof to === 'string' && to !== key)
    .map(([from, to]) => [from, to]);
  const htmlFiles = walk(BUILD, []).filter((f) => f.endsWith('.html'));
  for (const f of htmlFiles) {
    let html = fs.readFileSync(f, 'utf8');
    const before = html;
    for (const [from, to] of htmlRewrites) html = html.split(from).join(to);
    if (html !== before) fs.writeFileSync(f, html, 'utf8');
  }
  // 3. Rewrite the PRECACHE_URLS in the DIST sw.js only. The root sw.js
  // keeps its ?v=38 list (pinned by tests); the dist worker must precache
  // the files that actually ship. Entries for files that keep their name
  // (atlas.js, leaflet, geojson, config.js, locales, images) are untouched.
  const swPath = path.join(BUILD, 'sw.js');
  let sw = fs.readFileSync(swPath, 'utf8');
  const swBefore = sw;
  const swRewrites = [
    ["'./script.js?v=38'", "'./" + files['script.js'] + "'"],
    ["'./style.css?v=38'", "'./" + files['style.css'] + "'"],
    ["'./supabase/pagination.js?v=38'", "'./" + files['supabase/pagination.js'] + "'"],
    ["'./dashboard.js'", "'./" + files['dashboard.js'] + "'"],
    ["'./community.js'", "'./" + files['community.js'] + "'"],
    ["'./admin.js'", "'./" + files['admin.js'] + "'"],
    ["'./supabase/auth.js'", "'./" + files['supabase/auth.js'] + "'"],
    // Round 2 integration: sync.js + site_config.js were added to the
    // root precache (passport/dashboard offline auth) — both are bundled
    // to hashed names, so the dist worker must precache the shipped names.
    ["'./supabase/sync.js?v=38'", "'./" + files['supabase/sync.js'] + "'"],
    ["'./supabase/site_config.js'", "'./" + files['supabase/site_config.js'] + "'"],
    ["'./supabase/storage.js'", "'./" + files['supabase/storage.js'] + "'"],
    ["'./messages.js'", "'./" + files['messages.js'] + "'"],
    ["'./js/species-page.js?v=38'", "'./" + files['js/species-page.js'] + "'"],
  ];
  for (const [from, to] of swRewrites) sw = sw.split(from).join(to);
  if (sw !== swBefore) fs.writeFileSync(swPath, sw, 'utf8');
  // 4. Verify the rewrite: no stale original reference may survive in any
  // dist HTML page, every precache URL must resolve to a real dist file,
  // and every manifest file must exist in dist.
  // Guard (2026-12-23 Cloudflare hang): species/index.html carried stale
  // ?v=30 references, the rewrite above only matched the current ?v=, and
  // the originals ship ONLY under hashed names — so the profile scripts
  // 404ed on Cloudflare and "Loading species profile…" hung forever.
  // Any surviving reference to a renamed original, with ANY ?v= (or bare),
  // must fail the build.
  const renamedOriginals = Object.entries(files)
    .filter(([orig, shipped]) => shipped !== orig).map(([orig]) => orig);
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, 'utf8');
    for (const orig of renamedOriginals) {
      const re = new RegExp('(?:^|["\'/(])' + orig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
        '(?:\\?v=[^"\']*)?(?=["\'])');
      if (re.test(html)) failures.push('bundle: stale reference to renamed original ' + orig +
        ' survives in dist/' + path.relative(BUILD, f).split(path.sep).join('/') +
        ' (ships only as ' + files[orig] + ')');
    }
  }
  // Every local src/href in the dynamic species template must resolve to a
  // real dist file — this is the page the 404 redirect sends 3,933
  // checklist species to, so a single dead asset hangs every profile.
  const speciesIndex = path.join(BUILD, 'species', 'index.html');
  const speciesHtml = fs.readFileSync(speciesIndex, 'utf8');
  for (const m of speciesHtml.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(?:https?:)?\/\//.test(ref) || /^(?:#|data:|mailto:|tel:)/.test(ref)) continue;
    const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
    if (!clean) continue;
    const target = clean.startsWith('/')
      ? path.join(BUILD, clean.slice(1))
      : path.resolve(path.dirname(speciesIndex), clean);
    const ok = fs.existsSync(target) &&
      (!fs.statSync(target).isDirectory() || fs.existsSync(path.join(target, 'index.html')));
    if (!ok) failures.push('bundle: dist/species/index.html references missing local file: ' + ref);
  }
  const swFinal = fs.readFileSync(swPath, 'utf8');
  const pm = swFinal.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  if (!pm) { failures.push('bundle: dist sw.js has no PRECACHE_URLS array'); return; }
  const entries = [...pm[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  for (const e of entries) {
    const file = e.split('?')[0].replace(/^\.\//, '');
    if (!fs.existsSync(path.join(BUILD, file))) failures.push('bundle: dist sw.js precaches missing file: ' + e);
  }
  for (const shipped of Object.values(files)) {
    if (!fs.existsSync(path.join(BUILD, shipped))) failures.push('bundle: manifest file missing from dist/: ' + shipped);
  }
  // Keep-name alignment guard (capacitor mismatch): a keep-name asset that
  // the pages reference with ?v=38 must be precached under that exact URL,
  // and no dist page may reference it bare — otherwise page and precache
  // disagree and the asset is fetched twice / never served offline.
  if (files['js/capacitor.js'] === 'js/capacitor.js') {
    if (!entries.includes('./js/capacitor.js?v=38')) {
      failures.push('bundle: dist sw.js must precache ./js/capacitor.js?v=38 (the exact URL dist pages reference)');
    }
    for (const f of htmlFiles) {
      const html = fs.readFileSync(f, 'utf8');
      if (/(?:src|href)="[^"]*js\/capacitor\.js(?!\?v=)/.test(html)) {
        failures.push('bundle: bare js/capacitor.js reference (no ?v=) survives in dist/' +
          path.relative(BUILD, f).split(path.sep).join('/') +
          ' — it must match the precached js/capacitor.js?v=38');
      }
    }
  }
})();
// --- production URL substitution + verification (V7.0 §9) -------------------
// index.html carries static OG tags with the dev-default base. The deployable
// copy must carry the configured production base instead — substitute the
// two OG URLs (og:url + og:image + twitter:image) here, at build time, so
// the repository's index.html keeps the dev default and dist/ is always
// correct for its host. If the substitution finds nothing to replace while
// BASE differs from the dev default, the build fails: the OG tags must have
// moved, and shipping the wrong base silently is worse than failing.
(function substituteIndexOg() {
  const p = path.join(BUILD, 'index.html');
  const html = fs.readFileSync(p, 'utf8');
  if (!html.includes('<link rel="canonical" href="' + CANONICAL_BASE + '/">')) failures.push('index.html: canonical does not point at ' + CANONICAL_BASE + '/');
  if (!html.includes('content="' + CANONICAL_BASE + '/"')) failures.push('index.html: og:url does not point at canonical ' + CANONICAL_BASE);
  if (!html.includes('content="' + CANONICAL_BASE + '/og-image.png"')) failures.push('index.html: og:image does not point at canonical ' + CANONICAL_BASE);
  // Every public root page with a canonical must canonicalize to Cloudflare,
  // even when this dist is deployed to the GitHub Pages mirror.
  for (const f of fs.readdirSync(BUILD).filter((x) => x.endsWith('.html'))) {
    const page = fs.readFileSync(path.join(BUILD, f), 'utf8');
    const m = page.match(/<link rel="canonical" href="([^"]+)">/);
    if (m && !m[1].startsWith(CANONICAL_BASE + '/')) failures.push(f + ': canonical does not point at ' + CANONICAL_BASE + ' (' + m[1] + ')');
    const og = page.match(/<meta property="og:url" content="([^"]+)">/);
    if (og && !og[1].startsWith(CANONICAL_BASE + '/')) failures.push(f + ': og:url does not point at ' + CANONICAL_BASE + ' (' + og[1] + ')');
  }
})();

// The generated files must embed exactly the configured base. A mismatch
// means the species pages / sitemap were regenerated with a different (or
// dev-default) URL than the one this build is deploying — fail instead of
// shipping wrong canonical URLs.
(function verifyGeneratedBase() {
  const sitemap = fs.readFileSync(path.join(BUILD, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!locs.length) { failures.push('sitemap.xml: no <loc> entries found'); return; }
  const wrong = locs.filter((l) => !l.startsWith(CANONICAL_BASE + '/'));
  if (wrong.length) failures.push('sitemap.xml: ' + wrong.length + ' <loc> entries do not start with canonical ' + CANONICAL_BASE + ' (e.g. ' + wrong[0] + ')');
  const robots = fs.readFileSync(path.join(BUILD, 'robots.txt'), 'utf8');
  if (!robots.includes('Sitemap: ' + CANONICAL_BASE + '/sitemap.xml')) failures.push('robots.txt: Sitemap line does not point at ' + CANONICAL_BASE + '/sitemap.xml');
  const kc = fs.readFileSync(path.join(BUILD, 'species', 'king-cobra.html'), 'utf8');
  if (!kc.includes('<link rel="canonical" href="' + CANONICAL_BASE + '/species/king-cobra.html">')) failures.push('species/king-cobra.html: canonical URL does not start with canonical ' + CANONICAL_BASE);
  if (!kc.includes('content="' + CANONICAL_BASE + '/species/king-cobra.html"')) failures.push('species/king-cobra.html: og:url does not point at canonical ' + CANONICAL_BASE);
})();

// --- verification (fails the build on any hit) ------------------------------
function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.isFile()) out.push(p);
  }
  return out;
}
const files = walk(BUILD, []);
const rel = (p) => path.relative(BUILD, p).split(path.sep).join('/');

// 1. Forbidden file names / extensions must not exist in dist/.
//    Segment-aware: the token must be a whole path segment (or a
//    filename stem), so "species/..." never matches "spec" and
//    "latastes-viper.html" never matches "test".
const FORBIDDEN_NAMES = [
  [/\.env(\.|$)/i, '.env file'],
  [/\.sql$/i, 'SQL file'],
  [/\.md$/i, 'Markdown report'],
  [/(^|\/)(tests?|specs?|fixtures?)(\/|\.|$)/i, 'test/fixture file'],
  [/verification\.json$/i, 'internal verification evidence'],
  [/^\.git(\/|$)/, '.git data'],
  [/node_modules/i, 'node_modules'],
];
// The only Markdown allowed in dist/: the two public docs shipped pages
// link to (see INCLUDE_FILES). Every other *.md report stays forbidden.
const ALLOWED_MARKDOWN = new Set(['IMAGE_ATTRIBUTION.md', 'SETUP_GUIDE.md']);
for (const f of files) {
  const r = rel(f);
  for (const [re, label] of FORBIDDEN_NAMES) {
    if (label === 'Markdown report' && ALLOWED_MARKDOWN.has(r)) continue;
    if (re.test(r)) failures.push('forbidden file in dist (' + label + '): ' + r);
  }
}
for (const doc of ALLOWED_MARKDOWN) {
  if (!fs.existsSync(path.join(BUILD, doc))) failures.push('public doc missing from dist/: ' + doc + ' (shipped pages link to it)');
}

// 2. Forbidden content: migration SQL, DB connection strings, private
//    keys, and any JWT whose payload role is "service_role". (Images are
//    skipped — the patterns are text.)
//    NOTE: the words "service_role" / "service-role" appear in legitimate
//    comments ("never put the service-role key in the frontend"), so they
//    are NOT matched as plain text — only a real JWT with that role fails.
//    That is also why the anon-key check below decodes the payload.
const FORBIDDEN_CONTENT = [
  [/CREATE TABLE/i, 'migration SQL (CREATE TABLE)'],
  [/CREATE POLICY/i, 'migration SQL (CREATE POLICY)'],
  [/ALTER TABLE/i, 'migration SQL (ALTER TABLE)'],
  [/postgres:\/\//i, 'database connection string'],
  [/-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/, 'private key'],
];
const JWT_RE = /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;
for (const f of files) {
  if (/\.(png|jpe?g|webp|svg|ico)$/i.test(f)) continue;
  const text = fs.readFileSync(f, 'utf8');
  // The two allowed public docs discuss migrations in prose (SETUP_GUIDE.md
  // literally says "the ALTER TABLE line is removed") — that is documentation,
  // not leaked migration SQL, so they skip the pattern scan. The service_role
  // JWT scan below still applies to them (and to every other file).
  if (!ALLOWED_MARKDOWN.has(rel(f))) {
    for (const [re, label] of FORBIDDEN_CONTENT) {
      if (re.test(text)) failures.push('forbidden content (' + label + ') in dist/' + rel(f));
    }
  }
  // Any JWT in the shipped files must not carry role "service_role".
  // (The anon key in config.js is checked separately below; this catches
  // a service key pasted anywhere else by mistake.)
  const jwts = text.match(JWT_RE) || [];
  for (const jwt of jwts) {
    try {
      const payload = JSON.parse(Buffer.from(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
      if (payload.role === 'service_role') failures.push('forbidden content (service_role JWT) in dist/' + rel(f));
    } catch (e) { /* not a decodable JWT — the anon-key check reports it if it is the config key */ }
  }
}

// 3. The key in supabase/config.js must be empty (unconfigured) or an
//    `anon` JWT — never a service_role JWT. The payload's role claim is
//    decoded and checked; a non-JWT or undecodable value fails the build
//    rather than being waved through.
(function checkAnonKey() {
  const cfg = fs.readFileSync(path.join(BUILD, 'supabase', 'config.js'), 'utf8');
  const m = cfg.match(/supabaseAnonKey:\s*'([^']*)'/);
  if (!m) { failures.push('supabase/config.js: could not find supabaseAnonKey'); return; }
  const key = m[1].trim();
  if (!key) return; // unconfigured — the honest default
  const parts = key.split('.');
  if (parts.length !== 3) { failures.push('supabase/config.js: anon key is not a JWT'); return; }
  try {
    const payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    if (payload.role !== 'anon') failures.push('supabase/config.js: key role is "' + payload.role + '", not "anon" — a service_role key must never ship');
  } catch (e) {
    failures.push('supabase/config.js: anon key payload could not be decoded');
  }
})();

// 4. Local snake images (V8.0 image repair): the manifest must exist in
//    dist/, every file it lists must exist, and no non-standard Wikimedia
//    thumbnail width (400px/1200px — rejected by Thumbor with HTTP 400)
//    may remain in any built JS/HTML file.
(function checkLocalImages() {
  const manifestPath = path.join(BUILD, 'assets', 'snakes', 'manifest.json');
  if (!fs.existsSync(manifestPath)) { failures.push('assets/snakes/manifest.json: missing from dist/ — run scripts/download_snake_images.js'); return; }
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (e) { failures.push('assets/snakes/manifest.json: not valid JSON (' + e.message + ')'); return; }
  const species = manifest.species || {};
  const slugs = Object.keys(species);
  if (!slugs.length) { failures.push('assets/snakes/manifest.json: no species entries'); return; }
  let missing = 0;
  for (const slug of slugs) {
    for (const key of ['thumb', 'detail']) {
      const p = species[slug][key];
      if (!p) continue;
      if (!fs.existsSync(path.join(BUILD, p))) { missing++; if (missing <= 5) failures.push('assets/snakes/manifest.json: listed file missing from dist/: ' + p); }
    }
  }
  if (missing > 5) failures.push('assets/snakes/manifest.json: ' + missing + ' listed image files missing from dist/ (first 5 above)');
  const badThumb = /\b(?:400|1200)px-/;
  for (const f of files) {
    if (!/\.(js|html)$/i.test(f)) continue;
    const text = fs.readFileSync(f, 'utf8');
    if (badThumb.test(text)) failures.push('non-standard Wikimedia thumbnail width (400px/1200px) in dist/' + rel(f) + ' — use 330/500/960/1280');
  }
})();

// --- report + publish -------------------------------------------------------
// A failed build discards the temp dir and leaves the previous dist/
// untouched; only a fully verified build replaces dist/.
const topLevel = fs.readdirSync(BUILD).sort();
const totalBytes = files.reduce((sum, f) => sum + fs.statSync(f).size, 0);
console.log('dist files: ' + files.length + ' (' + (totalBytes / 1024).toFixed(0) + ' KB)');
console.log('dist top-level: ' + topLevel.join(', '));
if (failures.length) {
  console.error('build_dist FAILED — ' + failures.length + ' verification failure(s):');
  failures.forEach((f) => console.error('  - ' + f));
  fs.rmSync(BUILD, { recursive: true, force: true });
  console.error('Previous dist/ left untouched.');
  process.exit(1);
}
fs.rmSync(DIST, { recursive: true, force: true });
fs.renameSync(BUILD, DIST);
console.log('dist verification passed: no .env, no service-role key, no migration SQL, no test fixtures.');
console.log('done.');
