#!/usr/bin/env node
// Snake Mania Premium V4.0 — Phase I
// Static species page + sitemap generator.
// Reads data.js (never edits it) and writes species/<slug>.html for all
// 326 static species pages, plus a regenerated sitemap.xml. The 3,933
// checklist-only species have no static page — species/index.html (the
// dynamic template) serves them from the live database.
// Run: node scripts/generate_species_pages.js
// Re-run after any data.js change; output is deterministic.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
// Site base URL — REQUIRED for production builds (V7.0 §9).
//   Production: set SITE_BASE_URL explicitly to the production address, e.g.
//     SITE_BASE_URL=https://snake-menia.pages.dev node scripts/generate_species_pages.js
//   There is NO silent fallback to a hardcoded address for production: the
//   deploy workflows pass SITE_BASE_URL explicitly and set
//   REQUIRE_SITE_BASE_URL=1, which makes this script FAIL LOUDLY instead of
//   falling back.
//   Local development only: if SITE_BASE_URL is unset and
//   REQUIRE_SITE_BASE_URL is not set, the generator uses the dev default
//   below and prints a loud warning. That default exists so local
//   regeneration (and `npm test`, which runs this generator without env
//   vars) keeps working — it must never be used for a production build.
//   robots.txt is written from the same BASE, so its Sitemap line can never
//   drift from the sitemap / canonical / OG URLs.
const DEV_DEFAULT_BASE = 'https://snake-menia.pages.dev';
const CANONICAL_BASE = 'https://snake-menia.pages.dev';
let BASE = (process.env.SITE_BASE_URL || '').trim().replace(/\/+$/, '');
if (!BASE) {
  if (process.env.REQUIRE_SITE_BASE_URL === '1') {
    throw new Error(
      'generate_species_pages: SITE_BASE_URL is not set.\n' +
      'Production builds REQUIRE an explicit production URL — there is no silent fallback.\n' +
      'Set it to the production address, e.g.:\n' +
      '  SITE_BASE_URL=https://snake-menia.pages.dev node scripts/generate_species_pages.js\n' +
      'For local development only, run without REQUIRE_SITE_BASE_URL to use the dev default (' + DEV_DEFAULT_BASE + ').'
    );
  }
  BASE = DEV_DEFAULT_BASE;
  console.error('WARNING: SITE_BASE_URL is not set — using the DEV-ONLY default ' + BASE + '.');
  console.error('WARNING: this default is for LOCAL development regeneration only. Production builds must set SITE_BASE_URL explicitly (the deploy workflows enforce it with REQUIRE_SITE_BASE_URL=1).');
} else if (!/^https?:\/\//.test(BASE)) {
  throw new Error('generate_species_pages: SITE_BASE_URL must start with http:// or https:// — got: ' + BASE);
}
if (BASE !== CANONICAL_BASE) { console.error('WARNING: deployment base ' + BASE + ' differs from canonical ' + CANONICAL_BASE + '; generated canonical/OG/sitemap/robots URLs will point to the canonical host.'); BASE = CANONICAL_BASE; }
// Sitemap <lastmod>: the current release date. Derive it from RELEASE_DATE
// when the release process sets one; the default is the current release
// (2026-12-26). Deliberately NOT "today": regenerating on a later day must
// not silently rewrite every sitemap lastmod to a date no release shipped.
const LASTMOD = (process.env.RELEASE_DATE || '2026-12-26').trim();
if (!/^\d{4}-\d{2}-\d{2}$/.test(LASTMOD)) {
  throw new Error('generate_species_pages: RELEASE_DATE must be YYYY-MM-DD — got: ' + LASTMOD);
}
const VERSION = '44'; // asset cache-busting ?v= — must match index.html + sw.js

// --- Load data.js (same approach as the jsdom test suites) -----------------
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const SNAKES = vm.runInContext('SNAKES', ctx);
if (!Array.isArray(SNAKES) || SNAKES.length === 0) {
  throw new Error('data.js did not yield a SNAKES array');
}

// --- Escaping ---------------------------------------------------------------
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- Image sizing (mirrors script.js wikimediaThumb/thumbUrl + scripts/photo_urls.js)
// Wikimedia Thumbor rejects NON-STANDARD widths with HTTP 400 (verified
// 2026-12-02: 400px/1200px failed 20/20; 330/500/960/1280 succeeded 20/20).
// Species pages use the 500px thumb (+960w srcset). Never 400/800/1200.
function wikimediaThumb(u, width) {
  const clean = u.split('?')[0];
  let m = clean.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${width}px-${m[2]}`;
  m = clean.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)\/\d+px-[^/]+$/);
  if (m) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${width}px-${m[2]}`;
  return null;
}
function thumbUrl(u, width) {
  if (!u) return u;
  const w = wikimediaThumb(u, width || 500);
  if (w) return w;
  if (u.includes('/medium.')) return u.replace('/medium.', '/small.');
  if (u.includes('/large.')) return u.replace('/large.', '/medium.');
  return u;
}

// --- Country flags (same flagcdn mapping as script.js) ----------------------
const COUNTRY_CODES = {'Afghanistan':'af','Algeria':'dz','Angola':'ao','Argentina':'ar','Armenia':'am','Australia':'au','Bahamas':'bs','Bangladesh':'bd','Belize':'bz','Bhutan':'bt','Bolivia':'bo','Botswana':'bw','Brazil':'br','Brunei':'bn','Cambodia':'kh','Cameroon':'cm','Canada':'ca','Chile':'cl','China':'cn','Colombia':'co','Costa Rica':'cr','Cuba':'cu','DR Congo':'cd','Dominican Republic':'do','Ecuador':'ec','Egypt':'eg','Ethiopia':'et','France':'fr','French Guiana':'gf','Georgia':'ge','Germany':'de','Ghana':'gh','Greece':'gr','Guatemala':'gt','Guyana':'gy','Honduras':'hn','India':'in','Indonesia':'id','Iran':'ir','Israel':'il','Italy':'it','Jamaica':'jm','Japan':'jp','Jordan':'jo','Kazakhstan':'kz','Kenya':'ke','Kyrgyzstan':'kg','Laos':'la','Libya':'ly','Madagascar':'mg','Malaysia':'my','Mexico':'mx','Mongolia':'mn','Morocco':'ma','Mozambique':'mz','Myanmar':'mm','Namibia':'na','Nepal':'np','New Caledonia':'nc','New Zealand':'nz','Nicaragua':'ni','Nigeria':'ng','Oman':'om','Pakistan':'pk','Palestine':'ps','Panama':'pa','Papua New Guinea':'pg','Paraguay':'py','Peru':'pe','Philippines':'ph','Portugal':'pt','Puerto Rico':'pr','Russia':'ru','Saudi Arabia':'sa','Singapore':'sg','South Africa':'za','South Korea':'kr','Spain':'es','Sri Lanka':'lk','Suriname':'sr','Taiwan':'tw','Tajikistan':'tj','Tanzania':'tz','Thailand':'th','Timor-Leste':'tl','Tunisia':'tn','Turkey':'tr','Turkmenistan':'tm','Uganda':'ug','United Arab Emirates':'ae','United Kingdom':'gb','United States':'us','Uruguay':'uy','Uzbekistan':'uz','Venezuela':'ve','Vietnam':'vn','Yemen':'ye','Zambia':'zm','Zimbabwe':'zw'};
function flagImg(name) {
  const code = COUNTRY_CODES[name];
  if (!code) return esc(name);
  return `<img src="https://flagcdn.com/w20/${code}.png" alt="" loading="lazy" width="20" height="15"> ${esc(name)}`;
}

// --- Helpers ----------------------------------------------------------------
function metaDescription(s) {
  const text = (s.profile || s.note || '').replace(/\s+/g, ' ').trim();
  if (text.length <= 155) return text;
  const cut = text.slice(0, 152);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
function genusOf(s) { return (s.scientific || '').split(' ')[0]; }
function relatedSpecies(s) {
  return SNAKES
    .filter((x) => x.family === s.family && x.id !== s.id)
    .sort((a, b) => Math.abs(a.rating - s.rating) - Math.abs(b.rating - s.rating) || a.name.localeCompare(b.name))
    .slice(0, 4);
}
function stars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

// Descriptions must be unique per page (SEO). Two species can share the same
// short profile text in data.js (e.g. Ball Python / Yellow Anaconda), so
// disambiguate collisions by appending family + region, staying ≤160 chars.
const usedDescs = new Set();
function uniqueDescription(s) {
  let d = metaDescription(s);
  if (usedDescs.has(d)) {
    const suffix = ` — ${s.family} from ${s.region}`;
    d = (d.length + suffix.length <= 160 ? d + suffix : d.slice(0, 160 - suffix.length - 1) + '…' + suffix);
    if (d.length > 160) d = d.slice(0, 157) + '…';
  }
  usedDescs.add(d);
  return d;
}

// --- Page template ----------------------------------------------------------
function renderPage(s, desc) {
  const url = `${BASE}/species/${s.slug}`;
  const title = `${s.name} (${s.scientific}) — Snake Mania Premium`;
  const isIllustration = s.mediaType === 'illustration';
  const photo = s.image ? thumbUrl(s.image, 500) : null;
  const photo960 = s.image ? wikimediaThumb(s.image, 960) : null;
  const alt = isIllustration
    ? `Historical scientific illustration of ${s.name} (${s.scientific})`
    : `Photograph of ${s.name} (${s.scientific})`;
  // Credit label must match the media: a historical illustration is never
  // credited as a "Photo:" (10 profiled species are illustrations).
  const creditLabel = isIllustration ? 'Illustration' : 'Photo';
  let credit;
  if (s.imagePhotographer) {
    credit = `${creditLabel}: ${s.imagePhotographer}${s.imageLicense ? ' · Licence: ' + s.imageLicense : ''}`;
  } else if (s.imageCredit) {
    credit = isIllustration && !/^illustration:/i.test(s.imageCredit)
      ? `${creditLabel}: ${s.imageCredit.replace(/^photo:\s*/i, '')}`
      : s.imageCredit;
  } else {
    credit = creditLabel;
  }
  const sourceLink = s.imageSource
    ? ` · <a href="${esc(s.imageSource)}" target="_blank" rel="noopener noreferrer">Source</a>`
    : '';
  const related = relatedSpecies(s);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Taxon',
    name: s.name,
    scientificName: s.scientific,
    family: s.family,
    additionalType: 'https://schema.org/Animal',
    url,
    description: desc,
  };
  if (photo) jsonLd.image = photo;
  // JSON-LD is inlined in a <script> element below: '<' is escaped as
  // a unicode escape in the serialised JSON so a field containing "</script>"
  // can never break out of the element (still valid JSON for parsers).

  const field = (label, value) =>
    value == null || value === ''
      ? ''
      : `<div class="sp-field"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; img-src 'self' https: data: blob:; font-src https://fonts.gstatic.com; connect-src 'self' https://wmoublutvtsfwfudvejl.supabase.co wss://wmoublutvtsfwfudvejl.supabase.co https://api.inaturalist.org https://en.wikipedia.org https://*.wikimedia.org; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'">
<meta name="theme-color" content="#171310">
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Md Irfan Mahmud">
<title>${esc(title)}</title>
<link rel="canonical" href="${esc(url)}">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap">
<script src="../js/font-loader.js"></script>
<noscript><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap" rel="stylesheet"></noscript>
<link rel="stylesheet" href="../style.css?v=${VERSION}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
${photo ? `<meta property="og:image" content="${esc(photo)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
${photo ? `<meta name="twitter:image" content="${esc(photo)}">` : ''}
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header class="site-header"><div class="container nav-wrap"><a class="brand" href="../">🐍 Snake Mania <span>Premium</span></a><div data-lang-selector></div></div></header>
<main class="sp-page"><div class="container">
<nav class="sp-crumb" aria-label="Breadcrumb"><a href="../">Home</a> / <a href="../#explore">Library</a> / ${esc(s.name)}</nav>
<article class="sp-layout">
<div>
<figure class="sp-photo">
${photo
    ? `<img src="${esc(photo)}"${photo960 ? ` srcset="${esc(photo)} 500w, ${esc(photo960)} 960w" sizes="(max-width: 760px) 100vw, 420px"` : ''} width="500" height="375" loading="lazy" decoding="async" alt="${esc(alt)}">`
    : `<div class="photo-placeholder sp-photo-placeholder">No verified photograph yet</div>`}
${photo ? `<figcaption>${esc(credit)}${sourceLink}</figcaption>` : `<figcaption>${esc(s.family)} · No verified photograph yet</figcaption>`}
</figure>
${isIllustration ? '<p class="sp-media-note">🖼 Historical scientific illustration — not a photograph.</p>' : ''}
</div>
<div>
<span class="sp-status">${esc(s.status.toUpperCase())}</span>${['gray-rat-snake','milos-viper','tawny-cat-snake','red-banded-snake','malayan-wolf-snake','black-tiger-snake','stimsons-python'].includes(s.slug) ? '<span class="legacy-badge" title="Outside the October 2026 checklist; not counted in 4,252">Legacy record</span>' : ''}
<h1>${esc(s.name)}</h1>
<p class="sp-sci">${esc(s.scientific)}</p>
${s.bangla ? `<p class="sp-bangla">বাংলা নাম: ${esc(s.bangla)}</p>` : ''}
<div class="venom-banner venom-${s.rating}"><div class="venom-banner-top"><span class="venom-label">VENOM SEVERITY</span><strong class="venom-score">${s.rating}/5</strong></div><div class="venom-stars" role="img" title="Editorial severity guide, not a venom-potency score." aria-label="${s.rating} out of 5 stars. Editorial severity guide, not a venom-potency score.">${stars(s.rating)}</div><div class="venom-meter"><i class="vm-${s.rating * 20}"></i></div><span class="confidence-badge confidence-verified" title="Fully profiled editorial rating">Verified</span><div class="rating-caption">${esc(s.ratingLabel)}</div><div class="star-caption">Editorial severity guide, not a venom-potency score.</div></div>
<p class="sp-note">${esc(s.profile || s.note)}</p>
<div class="sp-grid">
${field('FAMILY', s.family)}
${field('GENUS', genusOf(s))}
${field('CATEGORY', s.category)}
${field('NATIVE RANGE', s.region)}
${field('HABITAT', s.habitat)}
${field('TYPICAL DIET', s.diet)}
${field('EATS OTHER SNAKES', /snake/i.test(s.diet || '') ? 'Yes — this snake eats other snakes' : 'No')}
${field('BEHAVIOUR', s.behavior)}
${field('TYPICAL LENGTH', s.length)}
${field('ACTIVITY', s.activity)}
${field('CONSERVATION', s.conservation)}
${field('ALSO KNOWN AS', (s.altNames || []).join(', '))}
</div>
<div class="sp-section"><h2>COUNTRIES (APPROXIMATE)</h2><p class="sp-countries">${(s.countries || []).map(flagImg).join(', ')}</p><p class="sp-range-note">Countries recorded in Reptile Database distribution records (via ChecklistBank, CC BY); recorded in, not a verified complete range — may be incomplete.</p></div>
<div class="sp-section"><h2>VENOM / TOXIN PROFILE</h2><p class="sp-countries">${(s.venom.length ? s.venom : ['No venom']).map(esc).join(' · ')}</p></div>
${s.references && s.references.length ? `<div class="sp-section sp-refs"><h2>SCIENTIFIC REFERENCES</h2>${s.references.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ↗</a>`).join('')}</div>` : ''}
${related.length ? `<div class="sp-section"><h2>RELATED SPECIES</h2><div class="sp-related">${related.map((r) => `<a href="./${r.slug}.html">${esc(r.name)}</a>`).join('')}</div></div>` : ''}
<div class="sp-actions"><a href="../index.html#species/${s.slug}">Open interactive profile ↗</a><a class="ghost" href="../#explore">Browse all 4,252 species</a></div>
<p class="sp-warning">Educational summary only. Venom composition and clinical effects vary. Do not identify or handle a snake based on this profile. Last reviewed ${esc(s.lastReviewed)} · Verification: ${esc(s.verification)} (editorial summary, not an official toxicity ranking).</p>
</div>
</article>
</div></main>
<footer><div class="container copyright">© 2026 Snake Mania Premium · Developed by Md Irfan Mahmud · v8.0.39 · Educational use only</div></footer>
<script defer src="../js/i18n.js?v=${VERSION}"></script>
<script defer src="../js/language-selector.js?v=${VERSION}"></script>
</body>
</html>
`;
}

// --- Generate species pages -------------------------------------------------
const outDir = path.join(ROOT, 'species');
fs.mkdirSync(outDir, { recursive: true });

// Slugs become file names, URLs and sitemap entries — validate the format
// strictly so a malformed slug (path separators, spaces, uppercase, "..")
// fails the generation instead of writing outside species/ or emitting a
// broken/unsafe URL.
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function assertValidSlug(slug, where) {
  if (!slug || !SLUG_RE.test(slug)) {
    throw new Error('generate_species_pages: invalid slug ' + JSON.stringify(slug) +
      ' (' + where + ') — expected lowercase letters/digits separated by single hyphens');
  }
}

const seenSlugs = new Set();
let written = 0;
for (const s of SNAKES) {
  assertValidSlug(s.slug, 'data.js species ' + (s.scientific || s.name || '?'));
  if (seenSlugs.has(s.slug)) throw new Error('Duplicate or missing slug: ' + s.slug);
  seenSlugs.add(s.slug);
  fs.writeFileSync(path.join(outDir, s.slug + '.html'), renderPage(s, uniqueDescription(s)), 'utf8');
  written++;
}

// Remove orphan files (slugs no longer in data.js). species/index.html is
// the DYNAMIC template (Track C) — it is not a generated species page and
// must never be deleted by this cleanup.
for (const f of fs.readdirSync(outDir)) {
  if (f === 'index.html') continue;
  if (f.endsWith('.html') && !seenSlugs.has(f.replace(/\.html$/, ''))) {
    fs.unlinkSync(path.join(outDir, f));
    console.log('removed orphan:', f);
  }
}

// --- Regenerate sitemap.xml --------------------------------------------------
// PUBLIC pages only. Account/private pages (dashboard, community, admin,
// auth, messages) are never in the sitemap — they carry noindex meta tags
// and must not be indexed. Sitemap = home + privacy + guidelines + install
// + 11 public Universe pages + 326 static species pages = 341 URLs. (The 3,933 checklist-only
// species have no static page, so they are not in the sitemap; the dynamic
// template species/index.html is a single URL, not one per species.)
const otherPages = [
  { loc: '', priority: '1.0', changefreq: 'monthly' },
  { loc: 'privacy', priority: '0.3', changefreq: 'yearly' },
  { loc: 'sources', priority: '0.5', changefreq: 'monthly' },
  { loc: 'guidelines', priority: '0.3', changefreq: 'yearly' },
  { loc: 'install', priority: '0.5', changefreq: 'monthly' },
  // Public Snake Universe pages (indexable; account/private pages above
  // stay out). Keep this list in sync with the pages' robots meta.
  { loc: 'battle', priority: '0.6', changefreq: 'monthly' },
  { loc: 'venom-lab', priority: '0.6', changefreq: 'monthly' },
  { loc: 'evolution', priority: '0.6', changefreq: 'monthly' },
  { loc: 'museum', priority: '0.6', changefreq: 'monthly' },
  { loc: 'time-machine', priority: '0.6', changefreq: 'monthly' },
  { loc: 'ecosystem', priority: '0.6', changefreq: 'monthly' },
  { loc: 'myths', priority: '0.6', changefreq: 'monthly' },
  { loc: 'passport', priority: '0.6', changefreq: 'monthly' },
  { loc: 'ai-scanner', priority: '0.4', changefreq: 'monthly' },
  { loc: 'anatomy', priority: '0.6', changefreq: 'monthly' },
  { loc: 'leaderboard', priority: '0.5', changefreq: 'monthly' },
].filter((p) => p.loc === '' || fs.existsSync(path.join(ROOT, p.loc + '.html')));

const urls = otherPages.map((p) => `  <url>\n    <loc>${BASE}/${p.loc}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`);
for (const s of SNAKES) {
  urls.push(`  <url>\n    <loc>${BASE}/species/${s.slug}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`);
}
// Every checklist species gets a sitemap URL (2026-12-22, user report:
// species "missing"/404). The 326 profiled keep static pages above; the
// remaining checklist taxa point at the dynamic template, which renders
// the live profile by slug. Slug universe = staging_4252.json (the
// October 2026 Reptile Database checklist import), minus profiled slugs.
//
// staging_4252.json is a local import artifact and is NOT committed to
// the repo, so a fresh CI checkout (deploy-cloudflare.yml run #1,
// deploy-pages.yml, seo-sync.yml) does not have it. When it is absent,
// fall back to the checklist slugs already listed in the committed
// sitemap.xml — that file is generated from staging and sync-checked,
// so regeneration stays byte-identical. Never silently truncate: if
// neither source yields checklist slugs, fail loudly.
const stagingPath = path.join(ROOT, 'scripts/import/output/4252-import/staging_4252.json');
const profiledSlugs = new Set(SNAKES.map((s) => s.slug));
let checklistSlugs;
if (fs.existsSync(stagingPath)) {
  const staging = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
  checklistSlugs = staging.species.map((sp) => sp.slug);
} else {
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  const existing = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  checklistSlugs = [...existing.matchAll(/species\/(?:index\.html)?\?slug=([a-z0-9-]+)/g)].map((m) => m[1]);
  console.error('WARNING: staging_4252.json not found (not committed to the repo) — ' +
    'reusing ' + checklistSlugs.length + ' checklist slugs from the committed sitemap.xml.');
  if (checklistSlugs.length === 0) {
    throw new Error(
      'generate_species_pages: staging_4252.json is missing AND sitemap.xml lists no ' +
      'checklist species URLs — refusing to write a truncated sitemap. Restore ' +
      'scripts/import/output/4252-import/staging_4252.json or the committed sitemap.xml first.'
    );
  }
}
let checklistUrls = 0;
const seenChecklist = new Set();
for (const slug of checklistSlugs) {
  assertValidSlug(slug, 'checklist slug for sitemap');
  if (profiledSlugs.has(slug) || seenChecklist.has(slug)) continue;
  seenChecklist.add(slug);
  const sp = { slug };
  urls.push(`  <url>\n    <loc>${BASE}/species/?slug=${sp.slug}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`);
  checklistUrls++;
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');

// robots.txt is generated from the same BASE as the sitemap/canonical URLs,
// so its Sitemap line can never drift from them after a base change.
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`;
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots, 'utf8');

console.log(`species pages written: ${written}`);
console.log(`sitemap urls: ${urls.length} (${SNAKES.length} static species + ${checklistUrls} checklist species + ${urls.length - SNAKES.length - checklistUrls} site pages)`);
console.log(`robots.txt sitemap: ${BASE}/sitemap.xml`);
console.log('done.');
