// Snake Mania Premium — Interactive World Atlas (self-hosted, V8.0)
// No tile server, no API key, no mandatory CDN: Leaflet 1.9.4 + Natural Earth
// 110m country boundaries, both stored locally (assets/leaflet/,
// data/countries-110m.geojson). Loaded lazily by script.js via dynamic
// import when the atlas section nears the viewport, so it never blocks
// first paint and never loads on pages without an atlas.
//
// Design: Desert Sand theme — dark brown ocean, charcoal land, terracotta
// borders, golden highlights. Choropleth colours come from live dataset
// counts (data.js via the countryStats dep); every count shown is labelled
// as "species represented in the Snake Mania dataset", never as complete
// natural occurrence, and boundaries are approximate — never verified
// per-species ranges.
//
// Join: GeoJSON features are matched to dataset countries by ISO_A2
// (Natural Earth) against COUNTRY_CODES (dataset). Overrides cover
// Natural Earth's gaps: France (ISO_A2 "-99" — its 110m feature bundles
// overseas territories) matches by ADMIN name; Taiwan (ISO_A2 "CN-TW")
// matches by ISO_A3 "TWN". Singapore and French Guiana have no 110m
// feature at all, so they stay marker-only (centroid markers from
// COUNTRY_GEO) — the documented fallback for small countries/islands.
'use strict';

const GEOJSON_URL = new URL('../data/countries-110m.geojson?v=43', import.meta.url).href;
const LEAFLET_JS = new URL('../assets/leaflet/leaflet.js?v=43', import.meta.url).href;
const LEAFLET_CSS = new URL('../assets/leaflet/leaflet.css?v=43', import.meta.url).href;

const MODES = {
  total: { label: 'Total snake species', value: (st) => st.total },
  venomous: { label: 'Venomous species (rating 3–5)', value: (st) => st.ven },
  mild: { label: 'Mildly venomous species (rating 1–2)', value: (st) => st.mild },
  non: { label: 'Non-venomous species (rating 0)', value: (st) => st.non },
  endangered: { label: 'At risk species (CR, EN, VU)', value: (st) => st.end },
  unknown: { label: 'Venom status unverified', value: (st) => st.unknown || 0 },
  inferred: { label: 'Inferred venom rating', value: (st) => st.inferred || 0 },
  nophoto: { label: 'No verified photograph yet', value: (st) => st.noPhoto || 0 },
  distribution: { label: 'Country distribution (presence)', value: (st) => (st.total > 0 ? 1 : 0) },
};
// Sequential Desert Sand ramp (light = few, gold = most). Zero is charcoal.
const RAMP = ['#5a3a22', '#8a5426', '#b06a35', '#e07a4a', '#f2d5a0'];
const NO_DATA = '#241c15';
const HOME_VIEW = { center: [20, 10], zoom: 2 };

let api = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load ' + src));
    document.head.appendChild(s);
  });
}

async function fetchGeoJson() {
  const res = await fetch(GEOJSON_URL);
  if (!res.ok) throw new Error('GeoJSON HTTP ' + res.status);
  return res.json();
}

function loadCss(href) {
  if (document.querySelector('link[href="' + href + '"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  document.head.appendChild(l);
}

export async function initAtlas(deps) {
  if (api) return api;
  const el = document.getElementById('map');
  if (!el) throw new Error('Atlas: #map element not found');
  el.innerHTML = '<p class="map-loading" role="status">Loading the world map…</p>';

  // Leaflet (local UMD) + boundaries (local GeoJSON). Neither needs the
  // network beyond this origin, so the atlas works offline once cached.
  loadCss(LEAFLET_CSS);
  try {
    if (typeof window.L === 'undefined') await loadScript(LEAFLET_JS);
  } catch (e) {
    el.innerHTML = '<p class="map-error" role="alert">The map could not load its local files. The country directory on the right still works. <button type="button" class="btn btn-outline" id="atlasRetry">Try again</button></p>';
    // initAtlas re-renders this error UI before rethrowing, so the
    // rejection is already handled on screen — swallow it here instead
    // of leaving an unhandled promise rejection.
    document.getElementById('atlasRetry').addEventListener('click', () => { initAtlas(deps).catch(() => {}); });
    throw e;
  }
  const L = window.L;
  let geo;
  try {
    geo = await fetchGeoJson();
  } catch (e) {
    // Boundaries failed but Leaflet loaded: markers-only map, honestly
    // noted, with a visible retry that re-fetches the GeoJSON and adds
    // the boundaries to this same live map (no teardown, so no
    // duplicate control/popup listeners).
    el.innerHTML = '';
    const m = L.map('map', { worldCopyJump: true, minZoom: 2, maxZoom: 8 }).setView(HOME_VIEW.center, HOME_VIEW.zoom);
    m.attributionControl.setPrefix('Leaflet · boundaries unavailable (offline?)');
    geo = { type: 'FeatureCollection', features: [] };
    const stateFallback = buildMap(m, geo, deps, true);
    api = finish(m, deps, stateFallback, true);
    const retryControl = L.control({ position: 'bottomleft' });
    retryControl.onAdd = () => {
      const box = document.createElement('div');
      box.className = 'atlas-boundary-retry';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline atlas-boundary-retry-btn';
      btn.textContent = 'Boundaries unavailable — Try again';
      box.appendChild(btn);
      L.DomEvent.disableClickPropagation(box);
      btn.addEventListener('click', async () => {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.textContent = 'Loading boundaries…';
        try {
          const retryGeo = await fetchGeoJson();
          stateFallback.addBoundaries(retryGeo);
          m.attributionControl.setPrefix('Natural Earth (public domain) · Leaflet');
          api.boundariesFailed = false;
          retryControl.remove();
          if (typeof deps.announce === 'function') deps.announce('Country boundaries loaded.');
        } catch (retryError) {
          btn.disabled = false;
          btn.textContent = 'Boundaries unavailable — Try again';
          if (typeof deps.announce === 'function') deps.announce('Country boundaries still unavailable.');
        }
      });
      return box;
    };
    retryControl.addTo(m);
    return api;
  }
  el.innerHTML = '';
  const map = L.map('map', { worldCopyJump: true, minZoom: 2, maxZoom: 8 }).setView(HOME_VIEW.center, HOME_VIEW.zoom);
  map.attributionControl.setPrefix('Natural Earth (public domain) · Leaflet');
  const state = buildMap(map, geo, deps, false);
  api = finish(map, deps, state, false);
  return api;
}

function buildMap(map, geo, deps, boundariesFailed) {
  const L = window.L;
  const state = {
    mode: 'total',
    venom: deps.venom || 'all',
    continent: deps.continent || 'all',
    selected: null,
    featuresByName: {}, // dataset country name -> Leaflet layer
    markersByName: {},
    countryContinents: {}, // dataset country name -> [continents]
    dataset: 'profiled',
    checklistStats: null,
    checklistTotal: 0,
  };
  // Country -> continents, from the dataset itself (species' continents).
  // Precompute per-country stats once: countryStats() scans all 326 species
  // per call, and styling 177 features would otherwise cost millions of ops.
  state.profiledStats = {};
  Object.keys(deps.COUNTRY_GEO).forEach((n) => { state.profiledStats[n] = deps.countryStats(n); });
  state.stats = state.profiledStats;
  // A country can exist in one dataset and not the other (checklist mode
  // adds ~92 recorded countries with no profiled stats; profiled mode
  // then has no stats for them). Every stats read goes through statsFor
  // so a missing entry is an honest zero in the current scope, never a
  // TypeError that kills the whole checklist mode (v8.0.27 fix: the
  // boundary rebuild bound tooltips from profiled stats for
  // checklist-only countries and threw on st.total).
  const ZERO_STATS = { total: 0, ven: 0, mild: 0, non: 0, end: 0, unknown: 0, inferred: 0, noPhoto: 0 };
  function statsFor(name) { return state.stats[name] || ZERO_STATS; }
  function tooltipText(name) {
    const st = statsFor(name);
    return deps.esc(name) + ' — ' + st.total + ' species (' +
      (state.dataset === 'checklist' ? 'checklist recorded countries' : '326 profiled set') + ')';
  }
  function refreshTooltips() {
    Object.entries(state.featuresByName).forEach(([name, layer]) => {
      if (layer.setTooltipContent) layer.setTooltipContent(tooltipText(name));
      else if (layer.bindTooltip) layer.bindTooltip(tooltipText(name), { sticky: true, direction: 'top', className: 'atlas-tip' });
    });
  }
  state.allNames = Object.keys(deps.COUNTRY_GEO);
  // Country -> continent(s) must come from the country mapping, NOT from
  // species' continents[]: a wide-ranging species recorded in Bangladesh
  // also carries Oceania/Africa/... in its own continents, which made
  // almost every country "visible" under every continent filter.
  // Checklist-only countries get their continent in setDataset().
  if (deps.COUNTRY_CONTINENTS) {
    Object.entries(deps.COUNTRY_CONTINENTS).forEach(([name, continents]) => {
      state.countryContinents[name] = new Set(continents || []);
    });
  } else {
    deps.SNAKES.forEach((s) => {
      (s.countries || []).forEach((c) => {
        const set = state.countryContinents[c] || (state.countryContinents[c] = new Set());
        (s.continents || []).forEach((k) => set.add(k));
      });
    });
  }

  // Feature join + boundary layer live in addBoundaries() below, so the
  // GeoJSON-failure retry can add boundaries to this live map later.
  state.featureToName = new Map();
  state.markerOnly = [];

  // --- Choropleth buckets ---------------------------------------------------
  function thresholdsFor(modeKey) {
    const vals = state.allNames
      .map((n) => MODES[modeKey].value(state.stats[n] || { total: 0 }))
      .filter((v) => v > 0);
    const max = vals.length ? Math.max(...vals) : 0;
    if (max <= 0) return { thresholds: [], max: 0 };
    const t = [...new Set([1, Math.ceil(max * 0.25), Math.ceil(max * 0.5), Math.ceil(max * 0.75)])]
      .sort((a, b) => a - b).filter((x) => x < max);
    return { thresholds: t, max };
  }
  function colorFor(value, thresholds) {
    if (value <= 0) return NO_DATA;
    const idx = thresholds.filter((t) => value >= t).length; // 1..thresholds.length
    return RAMP[Math.min(idx, RAMP.length - 1)];
  }
  function rangesFor(thresholds, max) {
    if (!thresholds.length) return [];
    const bounds = [...thresholds, max + 1];
    return bounds.slice(0, -1).map((lo, i) => ({ lo, hi: bounds[i + 1] - 1, color: RAMP[Math.min(i + 1, RAMP.length - 1)] }));
  }

  function countryVisible(name) {
    const st = statsFor(name);
    if (state.venom === 'venomous' && st.ven + st.mild <= 0) return false;
    if (state.venom === 'non' && st.non <= 0) return false;
    if (state.continent !== 'all') {
      const cs = state.countryContinents[name];
      if (!cs || !cs.has(state.continent)) return false;
    }
    return true;
  }
  function styleFor(name) {
    const st = state.stats[name];
    // Not a dataset country (or Antarctica etc.): neutral, never clickable.
    // A country known only to the other dataset keeps its boundary but
    // colours as zero in this scope (its tooltip says which scope).
    if (!st && !state.allNames.includes(name)) return { fillColor: NO_DATA, fillOpacity: 0.55, color: '#e07a4a', weight: 0.5, opacity: 0.5 };
    const cur = st || ZERO_STATS;
    const { thresholds } = thresholdsFor(state.mode);
    const fill = state.mode === 'distribution'
      ? (cur.total > 0 ? '#e07a4a' : NO_DATA)
      : colorFor(MODES[state.mode].value(cur), thresholds);
    const selected = state.selected === name;
    const dimmed = !countryVisible(name);
    return {
      fillColor: fill,
      fillOpacity: selected ? 0.95 : dimmed ? 0.18 : 0.82,
      color: selected ? '#f2d5a0' : '#e07a4a',
      weight: selected ? 2.5 : 0.8,
      opacity: dimmed ? 0.35 : 0.9,
    };
  }
  function restyle() {
    if (state.geoLayer) state.geoLayer.setStyle((f) => styleFor(featureName(f)));
    Object.entries(state.markersByName).forEach(([name, m]) => {
      const st = statsFor(name);
      // Marker size follows the current dataset's count, and a country
      // with no species in this scope shows no dot (its boundary and
      // scoped tooltip still explain the zero).
      if (m.setRadius) m.setRadius(Math.max(3, Math.min(9, 3 + Math.sqrt(st.total) * 1.0)));
      const show = countryVisible(name) && st.total > 0;
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) map.removeLayer(m);
    });
    refreshTooltips();
    renderLegend();
    refreshLabels();
  }
  function featureName(feature) {
    // Reverse-join: find the dataset country whose feature this is.
    return state.featureToName.get(feature) || null;
  }

  // --- Popup ---------------------------------------------------------------
  function popupHtml(name) {
    const st = statsFor(name);
    return '<div class="atlas-popup"><div class="atlas-popup-head">' + deps.flagImg(name, 'w40') +
      ' <b>' + deps.esc(name) + '</b></div>' +
      '<p>' + st.total + ' species · ' + st.ven + ' venomous · ' +
      st.mild + ' mildly venomous · ' + st.non + ' non-venomous · ' + (st.unknown || 0) + ' venom status unverified · ' + (st.inferred || 0) + ' inferred rating · ' + st.end + ' at risk (CR, EN, VU) · ' + (st.noPhoto || 0) + ' no verified photograph yet</p>' +
      '<p class="atlas-popup-note">' + (state.dataset === 'checklist'
        ? 'Checklist recorded countries: recorded-in links for 4,245 checklist species, not a verified complete range or complete natural occurrence. Boundaries are approximate.'
        : 'Showing the 326 profiled species. Counts are profiled species represented in Snake Mania, not complete natural occurrence. Boundaries are approximate.') + '</p>' +
      '<button class="map-view-btn" data-country="' + deps.esc(name) + '">View snakes →</button></div>';
  }
  function openPopup(name, latlng) {
    map.closePopup();
    L.popup({ maxWidth: 280 }).setLatLng(latlng).setContent(popupHtml(name)).openOn(map);
  }
  map.on('popupopen', (e) => {
    const btn = e.popup.getElement() && e.popup.getElement().querySelector('.map-view-btn');
    if (btn) btn.addEventListener('click', () => { map.closePopup(); deps.selectCountry(btn.dataset.country); });
  });

  // --- Selection ------------------------------------------------------------
  function select(name, opts) {
    state.selected = name;
    restyle();
    const layer = state.featuresByName[name];
    let center = deps.COUNTRY_GEO[name];
    if (!center && state.markersByName[name] && state.markersByName[name].getLatLng) {
      const ll = state.markersByName[name].getLatLng();
      if (ll) center = [ll.lat, ll.lng];
    }
    if (opts && opts.zoom) {
      if (layer) {
        const b = layer.getBounds();
        const span = Math.max(b.getNorth() - b.getSouth(), b.getEast() - b.getWest());
        if (span < 2 && center) map.setView(center, 6);
        else map.fitBounds(b.pad(0.25));
      } else if (center) map.setView(center, 6);
    }
    deps.announce(name + ' selected on the map.');
  }

  // --- Boundaries -----------------------------------------------------------
  // Builds (or rebuilds, on retry) the choropleth layer from GeoJSON.
  // Safe to call again on the live map: the old layer is removed, the
  // feature join / marker-only list are recomputed in place, and markers
  // are brought back in front of the polygons. Control, popup and zoom
  // listeners are registered once in buildMap, never here, so a retry
  // cannot duplicate them.
  function addBoundaries(geoData) {
    const byA2 = {};
    const byAdmin = {};
    const byA3 = {};
    (geoData.features || []).forEach((f) => {
      const p = f.properties || {};
      if (p.ISO_A2 && p.ISO_A2 !== '-99' && !p.ISO_A2.includes('-')) byA2[p.ISO_A2] = f;
      if (p.ADMIN) byAdmin[p.ADMIN] = f;
      if (p.ISO_A3 && p.ISO_A3 !== '-99') byA3[p.ISO_A3] = f;
    });
    // Natural Earth gaps, documented in the header comment.
    const overrides = { FR: byAdmin.France, TW: byA3.TWN };
    const featureFor = (name) => {
      const code = ((state.stats[name] && state.stats[name].code) || deps.COUNTRY_CODES[name] || '').toUpperCase();
      return overrides[code] || byA2[code] || null;
    };
    // Precompute the feature -> dataset-country join (feature objects are
    // the same references Leaflet passes to onEachFeature).
    const featureToNamePre = new Map();
    state.allNames.forEach((n) => {
      const f = featureFor(n);
      if (f) featureToNamePre.set(f, n);
    });
    state.featureToName = featureToNamePre;
    state.featuresByName = {};
    const geoLayer = L.geoJSON(geoData, {
      style: (f) => styleFor(featureName(f)),
      onEachFeature: (feature, layer) => {
        const name = featureToNamePre.get(feature) || null;
        if (!name) return; // not a dataset country: render neutral, not clickable
        state.featureToName.set(feature, name);
        state.featuresByName[name] = layer;
        layer.bindTooltip(tooltipText(name), { sticky: true, direction: 'top', className: 'atlas-tip' });
        layer.on('click', (e) => { select(name, { zoom: false }); openPopup(name, e.latlng); });
        layer.on('mouseover', () => { if (state.selected !== name) layer.setStyle({ weight: 2, color: '#f2d5a0' }); });
        layer.on('mouseout', () => { geoLayer.resetStyle(layer); if (state.selected === name) layer.setStyle({ weight: 2.5, color: '#f2d5a0' }); });
      },
    });
    if (state.geoLayer) map.removeLayer(state.geoLayer);
    geoLayer.addTo(map);
    state.geoLayer = geoLayer;
    // Mutate in place: finish() exposes this same array as api.markerOnly.
    state.markerOnly.length = 0;
    state.allNames
      .filter((n) => !featureFor(n) && state.stats[n] && state.stats[n].total > 0)
      .forEach((n) => state.markerOnly.push(n));
    ensureMarkers();
    Object.values(state.markersByName).forEach((mk) => { if (mk.bringToFront) mk.bringToFront(); });
    // During initial build the legend/label layers do not exist yet;
    // buildMap restyles once at the end. On retry, restyle immediately
    // so mode/selection/dimming apply to the new polygons.
    if (state.ready) restyle();
  }
  // Markers for every known country that lacks one. The initial build only
  // knows the profiled COUNTRY_GEO set, so checklist-only countries (and
  // COUNTRY_GEO countries with zero profiled species) previously never got
  // a marker when setDataset switched to the checklist dataset — restyle()
  // can only show/hide markers that exist. Checklist-only countries have no
  // COUNTRY_GEO centroid; their marker sits at the boundary's bounds centre
  // (derived from the GeoJSON, not an invented coordinate). A country with
  // neither centroid nor boundary gets no marker.
  function ensureMarkers() {
    state.allNames.forEach((name) => {
      if (state.markersByName[name]) return;
      let latlng = deps.COUNTRY_GEO[name] || null;
      if (!latlng && state.featuresByName[name] && state.featuresByName[name].getBounds) {
        try {
          const b = state.featuresByName[name].getBounds();
          if (b && (!b.isValid || b.isValid())) {
            const c = b.getCenter();
            if (c && isFinite(c.lat) && isFinite(c.lng)) latlng = [c.lat, c.lng];
          }
        } catch (e) { latlng = null; }
      }
      if (!latlng) return;
      const st = statsFor(name);
      const m = L.circleMarker(latlng, {
        radius: Math.max(3, Math.min(9, 3 + Math.sqrt(st.total) * 1.0)),
        color: '#f2d5a0', weight: 1, fillColor: '#e07a4a', fillOpacity: 0.7,
      }).addTo(map);
      state.markersByName[name] = m;
      m.on('click', (e) => { select(name, { zoom: false }); openPopup(name, e.latlng); });
    });
  }
  state.ensureMarkers = ensureMarkers;
  state.addBoundaries = addBoundaries;
  state.geoData = geo;
  addBoundaries(geo);

  // --- Markers (selection targets, incl. small / marker-only countries) -----
  // Created for every known country (zero-total ones are hidden by
  // restyle()); setDataset adds the checklist-only ones via ensureMarkers.
  ensureMarkers();

  // --- Labels (top countries, zoom-dependent, desktop-first) --------------
  const labelLayer = L.layerGroup().addTo(map);
  function refreshLabels() {
    labelLayer.clearLayers();
    const minZoom = window.innerWidth < 700 ? 4 : 3;
    if (map.getZoom() < minZoom) return;
    state.allNames
      .filter((n) => deps.COUNTRY_GEO[n] && state.stats[n] && state.stats[n].total >= 15 && countryVisible(n))
      .forEach((n) => {
        const [lat, lng] = deps.COUNTRY_GEO[n];
        L.tooltip({ permanent: true, direction: 'center', className: 'atlas-label', interactive: false })
          .setLatLng([lat, lng]).setContent(deps.esc(n)).addTo(labelLayer);
      });
  }
  map.on('zoomend', refreshLabels);
  state.refreshLabels = refreshLabels;

  // --- Legend ----------------------------------------------------------------
  // Phase 3 CSP: swatch colours are dynamic (threshold colours), so they
  // cannot be classes — they are set via the CSSOM (el.style.background)
  // after innerHTML, which CSP style-src does NOT block (unlike inline
  // style attributes, which are blocked without 'unsafe-inline').
  function renderLegend() {
    const box = document.getElementById('atlasLegend');
    if (!box) return;
    const mode = MODES[state.mode];
    let colors;
    if (state.mode === 'distribution') {
      box.innerHTML = '<b>' + deps.esc(mode.label) + '</b><span class="legend-row"><i class="legend-swatch"></i> Recorded in this dataset scope</span><span class="legend-row"><i class="legend-swatch"></i> Not recorded in this scope</span><span class="legend-note">Counts are species represented in the Snake Mania dataset.</span>';
      colors = ['#e07a4a', NO_DATA];
    } else {
      const { thresholds, max } = thresholdsFor(state.mode);
      const ranges = rangesFor(thresholds, max);
      let html = '<b>' + deps.esc(mode.label) + '</b>';
      html += '<span class="legend-row"><i class="legend-swatch"></i> 0 — none in dataset</span>';
      ranges.forEach((r) => {
        html += '<span class="legend-row"><i class="legend-swatch"></i> ' + r.lo + (r.hi > r.lo ? '–' + r.hi : '') + ' species</span>';
      });
      html += '<span class="legend-note">' + (state.dataset === 'checklist' ? 'Checklist recorded countries (4,245 species); recorded-in, not a verified complete range. Boundaries approximate.' : 'Showing the 326 profiled species, not complete natural occurrence. Boundaries approximate.') + '</span>';
      box.innerHTML = html;
      colors = [NO_DATA].concat(ranges.map((r) => r.color));
    }
    box.querySelectorAll('.legend-swatch').forEach((sw, i) => { sw.style.background = colors[i]; });
  }
  state.renderLegend = renderLegend;

  // --- Controls ---------------------------------------------------------------
  const modeSel = document.getElementById('atlasMode');
  if (modeSel) {
    modeSel.disabled = false;
    modeSel.addEventListener('change', () => { state.mode = modeSel.value; restyle(); deps.announce('Map mode: ' + MODES[state.mode].label); });
  }
  const contSel = document.getElementById('atlasContinent');
  if (contSel) {
    contSel.disabled = false;
    contSel.addEventListener('change', () => {
      state.continent = contSel.value;
      restyle();
      if (typeof deps.onContinentChange === 'function') deps.onContinentChange(state.continent);
    });
  }
  const resetBtn = document.getElementById('atlasReset');
  if (resetBtn) {
    resetBtn.disabled = false;
    resetBtn.addEventListener('click', () => {
      state.selected = null;
      map.closePopup();
      map.setView(HOME_VIEW.center, HOME_VIEW.zoom);
      restyle();
      deps.announce('Map view reset.');
    });
  }
  const fsBtn = document.getElementById('atlasFullscreen');
  if (fsBtn) {
    fsBtn.disabled = false;
    fsBtn.addEventListener('click', () => {
      const wrap = document.querySelector('.map-wrap');
      if (!wrap) return;
      // requestFullscreen/exitFullscreen return promises that reject when
      // the browser refuses (no user gesture, iframe policy, unsupported):
      // catch instead of leaving an unhandled rejection.
      try {
        const p = document.fullscreenElement
          ? document.exitFullscreen()
          : (wrap.requestFullscreen ? wrap.requestFullscreen() : null);
        if (p && typeof p.catch === 'function') {
          p.catch(() => { if (typeof deps.announce === 'function') deps.announce('Fullscreen is not available here.'); });
        }
      } catch (e) {
        if (typeof deps.announce === 'function') deps.announce('Fullscreen is not available here.');
      }
    });
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      fsBtn.setAttribute('aria-pressed', String(on));
      fsBtn.textContent = on ? '⤢ Exit fullscreen' : '⤢ Fullscreen';
      map.invalidateSize();
    });
  }

  state.setDataset = async (dataset) => {
    if (dataset === 'checklist' && !state.checklistStats) {
      if (typeof deps.getChecklistStats !== 'function') throw new Error('Checklist atlas unavailable');
      const res = await deps.getChecklistStats();
      if (!res || !res.ok) throw new Error((res && res.reason) || 'Checklist atlas unavailable');
      state.checklistStats = res.byName;
      state.checklistTotal = res.totalSpecies;
      state.allNames = [...new Set([...Object.keys(deps.COUNTRY_GEO), ...Object.keys(res.byName)])];
      Object.entries(res.byName).forEach(([name, st]) => {
        if (st.continent) {
          const set = state.countryContinents[name] || (state.countryContinents[name] = new Set());
          set.add(st.continent);
        }
      });
    }
    // Switch dataset/stats BEFORE rebuilding boundaries: addBoundaries
    // binds tooltips from state.stats, so rebuilding first bound
    // profiled counts in checklist mode — and threw for checklist-only
    // countries, which have no profiled entry at all.
    state.dataset = dataset;
    state.stats = dataset === 'checklist' ? state.checklistStats : state.profiledStats;
    if (dataset === 'checklist' && state.geoData) addBoundaries(state.geoData);
    ensureMarkers(); // checklist-only countries get their markers here
    restyle();
    return { dataset: state.dataset, totalSpecies: dataset === 'checklist' ? state.checklistTotal : 326 };
  };
  state.map = map;
  state.select = select;
  state._tooltipText = tooltipText;
  state._restyle = restyle;
  state._styleFor = styleFor;
  state.ready = true;
  restyle();
  return state;
}

function finish(map, deps, state, boundariesFailed) {
  const apiObj = {
    map,
    boundariesFailed,
    markerOnly: state.markerOnly,
    focusCountry(name) { state.select(name, { zoom: true }); },
    selectCountry(name) { state.select(name, { zoom: false }); },
    setVenom(v) { state.venom = v; state._restyle(); },
    setContinent(c) {
      state.continent = c;
      state._restyle();
      const s = document.getElementById('atlasContinent');
      if (s) s.value = c;
    },
    setMode(m) {
      if (!MODES[m]) return;
      state.mode = m;
      const s = document.getElementById('atlasMode');
      if (s) s.value = m;
      state._restyle();
    },
    getMode() { return state.mode; },
    setDataset(d) { return state.setDataset(d); },
    getDataset() { return state.dataset; },
    getTooltipText(name) { return state._tooltipText(name); },
    getZoom() { return map.getZoom(); },
    getCenter() { const c = map.getCenter(); return [c.lat, c.lng]; },
    getSelected() { return state.selected; },
  };
  // Test/debug hook (also used by the e2e atlas suite). Read-only state.
  window.SnakeMeniaAtlas = apiObj;
  return apiObj;
}
