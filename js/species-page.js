// Snake Mania Premium — dynamic species page (Track C, 2026-12-07)
// Renders ONE species from the live database by ?slug= — the template for
// the 3,933 checklist species that have no static species/<slug>.html page.
// The 326 curated species keep their static pages (SEO: canonical, OG,
// JSON-LD are server-rendered there); this page serves users, not crawlers
// (its meta tags are filled in by JS after the fetch — see the Track C
// report for the full decision). It deliberately does NOT load data.js:
// a slug that 404s here is either a checklist species (live DB) or a typo
// (honest not-found) — the static 326 never reach this page because their
// static files exist.
// Honesty: a NULL rating renders as "Venom status unknown", never as 0;
// a missing common name shows the scientific name; a missing distribution
// says so instead of inventing countries.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function clampRating(rating) { var r = Math.round(Number(rating)); return isFinite(r) ? Math.min(5, Math.max(0, r)) : 0; }
  function stars(rating) { var r = clampRating(rating); return '★'.repeat(r) + '☆'.repeat(5 - r); }
  function safeUrl(url) { try { var u = new URL(String(url || ''), location.href); return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '#'; } catch (e) { return '#'; } }
  function slugParam() {
    try { return (new URLSearchParams(location.search).get('slug') || '').trim().toLowerCase().replace(/\.html$/, '').replace(/\/+$/, ''); }
    catch (e) { return ''; }
  }
  function showMessage(title, bodyHtml) {
    var root = $('spContent');
    if (!root) return;
    root.replaceChildren();
    var box = el('div', 'sp-notfound');
    box.innerHTML = '<h1>' + esc(title) + '</h1><p>' + bodyHtml + '</p>' +
      '<p><a href="../">Back to Snake Mania</a> · <a href="../#explore">Browse the library</a></p>';
    root.append(box);
    document.title = title + ' — Snake Mania Premium';
  }

  function confidence(s) { return window.SnakeManiaStats ? window.SnakeManiaStats.confidence(s) : { kind: s.rating == null ? 'unknown' : 'verified', label: s.rating == null ? 'Unknown' : 'Verified', detail: '' }; }
  function confidenceMarkup(s) { var c = confidence(s); return '<span class="confidence-badge confidence-' + c.kind + '" title="' + esc(c.detail) + '">' + esc(c.label) + '</span>'; }
  function legacyMarkup(s) { return window.SnakeManiaStats && window.SnakeManiaStats.isLegacy(s) ? '<span class="legacy-badge" title="Outside the October 2026 checklist; not counted in 4,252">Legacy record</span>' : ''; }
  function venomBanner(s) {
    if (s.rating === null || s.rating === undefined) {
      return '<div class="venom-banner venom-unknown"><div class="venom-banner-top"><span class="venom-label">VENOM SEVERITY</span><strong class="venom-score">?</strong></div>' + confidenceMarkup(s) + '<div class="rating-caption">Venom status unverified</div></div>';
    }
    // Venom seed 006 (2026-12-08): inferred ratings (venom_basis) must read
    // as inferred, never as species-verified.
    var inferred = s.venomBasis === 'family_inferred' ? ' · inferred from family' : s.venomBasis === 'genus_inferred' ? ' · inferred from genus' : '';
    var rating = clampRating(s.rating);
    return '<div class="venom-banner venom-' + rating + '"><div class="venom-banner-top"><span class="venom-label">VENOM SEVERITY</span><strong class="venom-score">' + rating + '/5</strong></div><div class="venom-stars" role="img" title="Editorial severity guide, not a venom-potency score." aria-label="' + rating + ' out of 5 stars. Editorial severity guide, not a venom-potency score.">' + stars(rating) + '</div><div class="venom-meter"><i class="vm-' + (rating * 20) + '"></i></div>' + confidenceMarkup(s) + '<div class="rating-caption">' + esc(s.ratingLabel || '') + esc(inferred) + '</div><div class="star-caption">Editorial severity guide, not a venom-potency score.</div></div>';
  }

  function field(label, value) {
    if (value == null || value === '') return '';
    return '<div class="sp-field"><span>' + esc(label) + '</span><b>' + esc(value) + '</b></div>';
  }
  function genusOf(s) { return (s.scientific || '').split(' ')[0]; }

  function renderSpecies(s) {
    var root = $('spContent');
    if (!root) return;
    var status = window.SnakeManiaStats ? window.SnakeManiaStats.statusLabel(s) : (s.status || 'Venom status unverified');
    // Only http(s) photos, upgraded to https (CSP img-src is https-only;
    // 35 GBIF rows carry http:// URLs). Anything else shows the honest
    // no-photo placeholder instead of a blocked/unsafe img src.
    var photo = s.image ? safeUrl(String(s.image).replace(/^http:\/\//i, 'https://')) : null;
    if (photo === '#') photo = null;
    var credit = s.imagePhotographer
      ? (s.mediaType === 'illustration' ? 'Illustration: ' : 'Photo: ') + (s.imagePhotographer || (s.mediaType === 'illustration' ? 'Artist unknown' : 'Photographer unknown')) + (s.imageLicense ? ' · Licence: ' + s.imageLicense : '')
      : (s.imageCredit || '');
    // Venom seed 006: seed 006 sets rating/status but deliberately leaves
    // venom (type) NULL, so an inferred-venomous species has no venom types
    // yet — it must say "type not yet verified", never "No venom".
    var venomTags = (s.venomUnknown || s.rating === null || s.rating === undefined) ? ['Venom status unverified'] : ((Array.isArray(s.venom) && s.venom.length) ? s.venom : (s.rating > 0 ? ['Venom type not yet verified'] : (confidence(s).kind === 'inferred' ? ['Likely no venom — inferred, not species-verified'] : ['No venom'])));
    var countries = (s.countries || []).length
      ? s.countries.join(', ')
      : 'Distribution not yet verified — see the Reptile Database link below.';
    var refs = (s.references || []).map(function (r) {
      return '<a href="' + esc(safeUrl(r.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + ' ↗</a>';
    }).join('');
    var missing = []; if (!s.commonName && s.displayNameIsScientific) missing.push('common name'); if (!(s.countries || []).length) missing.push('distribution'); if (s.rating === null || s.rating === undefined) missing.push('venom status'); if (!s.conservation) missing.push('conservation status');
    // venom_basis branches: species_sourced is a species-level source (never
    // "inferred from family"); only the *_inferred bases are inferences.
    var venomBasisNote = s.venomBasis === 'species_sourced'
      ? ' Its venom rating is sourced for this species (species-level source), not inferred from family or genus.'
      : s.venomBasis === 'genus_inferred'
        ? ' Its venom rating is inferred from genus, not species-verified.'
        : s.venomBasis === 'family_inferred'
          ? ' Its venom rating is inferred from family, not species-verified.'
          : '';
    var note = s.note || ('No verified profile yet. This species is listed in the Reptile Database checklist (Oct 2026)' + (missing.length ? '; its ' + missing.join(', ') + ' ha' + (missing.length === 1 ? 's' : 've') + ' not been verified yet.' : '.') + venomBasisNote);
    var title = (s.scientific && s.scientific !== s.name ? s.name + ' (' + s.scientific + ')' : s.name) + ' — Snake Mania Premium';

    document.title = title;
    var desc = $('spMetaDesc');
    if (desc) desc.setAttribute('content', note.replace(/\s+/g, ' ').trim().slice(0, 155));
    var canon = $('spCanonical');
    if (canon) canon.setAttribute('href', 'https://snake-menia.pages.dev/species/?slug=' + encodeURIComponent(s.slug || s.id));
    var ld = {
      '@context': 'https://schema.org', '@type': 'Taxon',
      name: s.name, scientificName: s.scientific, family: s.family,
      additionalType: 'https://schema.org/Animal',
      url: 'https://snake-menia.pages.dev/species/?slug=' + encodeURIComponent(s.slug || s.id), description: note,
    };
    if (photo) ld.image = photo;
    var ldEl = $('spJsonLd');
    if (ldEl) ldEl.textContent = JSON.stringify(ld);

    root.replaceChildren();
    var crumb = el('nav', 'sp-crumb');
    crumb.setAttribute('aria-label', 'Breadcrumb');
    crumb.innerHTML = '<a href="../">Home</a> / <a href="../#explore">Library</a> / ' + esc(s.name);
    var article = el('article', 'sp-layout');
    var left = el('div');
    var figure = el('figure', 'sp-photo');
    if (photo) {
      // Loading state mirrors the homepage makePhoto(): while the photo
      // downloads the figure shows "Loading photo…" instead of a blank
      // dark box; a failed download offers a retry. The "No verified
      // photograph available" placeholder below only renders when the
      // database has no image at all (s.image null).
      var wrap = el('div', 'sp-photo-wrap');
      var photoStatus = el('div', 'sp-photo-status', 'Loading photo…');
      var img = el('img');
      img.alt = (s.mediaType === 'illustration' ? 'Historical illustration' : 'Photograph') + ' of ' + s.name + ' (' + s.scientific + ')'; img.width = 960; img.height = 720;
      img.loading = 'lazy';
      img.decoding = 'async';
      var retry = el('button', 'sp-photo-retry', '↻ Retry photo');
      retry.type = 'button';
      retry.hidden = true;
      retry.addEventListener('click', function () {
        retry.hidden = true;
        photoStatus.hidden = false;
        photoStatus.textContent = 'Loading photo…';
        img.classList.remove('failed', 'ready');
        img.removeAttribute('src');
        img.src = photo;
      });
      img.addEventListener('load', function () {
        if (img.naturalWidth > 0) { img.classList.add('ready'); photoStatus.hidden = true; }
      });
      img.addEventListener('error', function () {
        img.classList.add('failed');
        photoStatus.textContent = 'Verified photograph unavailable';
        photoStatus.hidden = false;
        retry.hidden = false;
      });
      img.src = photo;
      if (img.complete && img.naturalWidth > 0) { img.classList.add('ready'); photoStatus.hidden = true; }
      wrap.append(photoStatus, img, retry);
      figure.append(wrap);
    } else {
      var ph = el('div', 'photo-placeholder sp-photo-placeholder');
      ph.innerHTML = '<span aria-hidden="true">🐍</span><span>' + esc(s.family || 'Family not yet verified') + '</span><span>No verified photograph yet</span>';
      figure.append(ph);
    }
    if (photo && credit) figure.append(el('figcaption', '', credit));
    left.append(figure);
    if (s.mediaType === 'illustration') {
      left.append(el('p', 'sp-media-note', '🖼 Historical scientific illustration — not a photograph.'));
    }
    var info = el('div');
    info.innerHTML =
      '<span class="sp-status">' + esc(status.toUpperCase()) + '</span>' + legacyMarkup(s) +
      '<h1>' + esc(s.name) + '</h1>' +
      (s.scientific !== s.name ? '<p class="sp-sci">' + esc(s.scientific) + '</p>' : '') +
      (s.bangla ? '<p class="sp-bangla">বাংলা নাম: ' + esc(s.bangla) + '</p>' : '') +
      venomBanner(s) +
      '<p class="sp-note">' + esc(note) + '</p>' +
      '<div class="sp-grid">' +
      field('FAMILY', s.family) + field('GENUS', genusOf(s)) +
      field('CATEGORY', s.category) + field('NATIVE RANGE', s.region) +
      field('HABITAT', s.habitat) + field('TYPICAL DIET', s.diet) +
      field('BEHAVIOUR', s.behavior) + field('TYPICAL LENGTH', s.length) +
      field('ACTIVITY', s.activity) + field('CONSERVATION', s.conservation || 'Not evaluated — no IUCN Red List assessment found') +
      field('ALSO KNOWN AS', (s.altNames || []).join(', ')) +
      '</div>' +
      '<div class="sp-section"><h2>COUNTRIES (APPROXIMATE)</h2><p class="sp-countries">' + esc(countries) + '</p>' +
      ((s.countries || []).length ? '<p class="sp-range-note">Countries recorded in the Reptile Database / Catalogue of Life / IUCN checklists, or in the original description (via ChecklistBank/GBIF); recorded in, not a verified complete range — may be incomplete. Introduced and uncertain records are not shown.</p>' : '') +
      '</div>' +
      '<div class="sp-section"><h2>VENOM / TOXIN PROFILE</h2><p class="sp-countries">' + venomTags.map(esc).join(' · ') + '</p></div>' +
      (refs ? '<div class="sp-section sp-refs"><h2>SCIENTIFIC REFERENCES</h2>' + refs + '</div>' : '') +
      '<div class="sp-actions"><a href="../index.html#species/' + encodeURIComponent(s.slug || s.id || '') + '">Open interactive profile ↗</a><a class="ghost" href="../#explore">Browse all species</a></div>' +
      '<p class="sp-warning">Educational summary only. Venom composition and clinical effects vary. Do not identify or handle a snake based on this profile.' +
      (s.lastReviewed ? ' Last reviewed ' + esc(s.lastReviewed) + '.' : '') +
      ' Verification: ' + esc(s.verification || 'editorial') + ' (editorial summary, not an official toxicity ranking).</p>';
    article.append(left, info);
    root.append(crumb, article);

    // Related species (same family, from the live database). Best-effort:
    // a failure leaves the profile complete without a related box.
    var P = window.SnakeMeniaPagination;
    if (P && s.family) {
      P.fetchSpeciesPage({ family: s.family, pageSize: 5, sort: 'az' }).then(function (res) {
        if (!res.ok) return;
        var rows = (res.rows || []).filter(function (x) { return x.id !== s.id; }).slice(0, 4);
        if (!rows.length) return;
        var sec = el('div', 'sp-section');
        sec.innerHTML = '<h2>RELATED SPECIES</h2><div class="sp-related">' +
          rows.map(function (r) { return '<a href="./?slug=' + encodeURIComponent(r.slug || r.id || '') + '">' + esc(r.name) + '</a>'; }).join('') +
          '</div>';
        var actions = info.querySelector('.sp-actions');
        if (actions) info.insertBefore(sec, actions);
      }).catch(function () { /* related is optional */ });
    }
  }

  function boot() {
    var slug = slugParam();
    if (!slug) {
      showMessage('Species page', 'No species was requested. <a href="../#explore">Browse the library</a> to pick one.');
      return;
    }
    var P = window.SnakeMeniaPagination;
    if (!P || !P.fetchSpeciesById) {
      showMessage('Live database not connected', 'This species page reads from the live Snake Mania database, which is not connected in this browser right now. The <a href="../#explore">curated library</a> works without it.');
      return;
    }
    // No isConfigured() gate here: fetchSpeciesById serves a downloaded
    // offline pack before touching the network, so a pack species must
    // open even when Supabase is unconfigured/unreachable.
    var timeout = new Promise(function (resolve) { setTimeout(function () { resolve({ ok: false, reason: 'timeout' }); }, 10000); });
    Promise.race([P.fetchSpeciesById(slug), timeout]).then(function (r) {
      if (!r.ok) {
        if (String(r.reason || '').indexOf('not-found') === 0) {
          showMessage('Species not found', 'No species with the id “' + esc(slug) + '” exists in the database. It may be a mistyped link — try the <a href="../#explore">library search</a>.');
        } else {
          showMessage('Species unavailable', 'The live database could not be reached in time. Please check your connection and try again — the <a href="../#explore">curated library</a> is still available.');
        }
        return;
      }
      renderSpecies(r.species);
    }).catch(function (e) {
      showMessage('Species unavailable', 'The live database could not be reached. Please try again — the <a href="../#explore">curated library</a> is still available.');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
