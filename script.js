'use strict';
const $=id=>document.getElementById(id);
const state={filter:'all',limit:12,continent:'all',collection:'all',habitat:'all',scope:'all'};
// Clone: SnakeManiaStats.stats is frozen, so Object.assign(SM_STATS, live)
// would throw (and be swallowed) and live stats would never apply.
let SM_STATS=Object.assign({},(window.SnakeManiaStats&&window.SnakeManiaStats.stats)||{checklistSpecies:4252,checklistFamilies:33,checklistGenera:551,profiledSpecies:326,profiledFamilies:18,profiledGenera:107,venomous:1810,nonVenomous:2143,venomUnknown:299,legacySpecies:7,verifiedVenom:319,speciesLevelSourcedVenom:374,inferredVenom:3260,checklistWithPhoto:3223,checklistWithoutPhoto:1029});
const STAR_CAPTION=(window.SnakeManiaStats&&window.SnakeManiaStats.starCaption)||'Editorial severity guide, not a venom-potency score.';
function venomConfidence(s){return window.SnakeManiaStats?window.SnakeManiaStats.confidence(s):{kind:(s&&s.rating!=null?'verified':'unknown'),label:(s&&s.rating!=null?'Verified':'Unknown'),detail:''};}
function confidenceMarkup(s){const c=venomConfidence(s);return `<span class="confidence-badge confidence-${c.kind}" title="${esc(c.detail)}">${esc(c.label)}</span>`;}
function profileStatusMarkup(s){const full=window.SnakeManiaStats?window.SnakeManiaStats.isProfiled(s):!!(s&&s.note&&s.habitat);let h=full?'<span class="profile-badge profile-full" title="Fully profiled species (326)">Full Profile</span>':'<span class="profile-badge profile-checklist" title="Checklist entry — partial recorded data (3,933 of 4,252)">Checklist Entry</span>';if(!s||s.rating===null||s.rating===undefined)h+='<span class="profile-badge profile-venom-unknown" title="Venom status unverified (299 of 4,252)">Venom Unverified</span>';return h;}
function legacyMarkup(s){return window.SnakeManiaStats&&window.SnakeManiaStats.isLegacy(s)?'<span class="legacy-badge" title="Outside the October 2026 checklist; not counted in 4,252">Legacy record</span>':'';}
function statusText(s){return window.SnakeManiaStats?window.SnakeManiaStats.statusLabel(s):(s.status||'Venom status unverified');}
const _memStore=new Map();
// Keys whose last setItem FAILED (quota / private mode): the in-memory
// copy is authoritative for them, because getItem may still succeed and
// return the stale persisted value instead of throwing.
const _memOnlyKeys=new Set();
function storeGet(k){if(_memOnlyKeys.has(k))return _memStore.has(k)?_memStore.get(k):null;try{const v=localStorage.getItem(k);return v===null?null:v;}catch(e){return _memStore.has(k)?_memStore.get(k):null;}}
function storeSet(k,v){try{localStorage.setItem(k,v);_memOnlyKeys.delete(k);_memStore.delete(k);}catch(e){_memStore.set(k,v);_memOnlyKeys.add(k);}}
function storeRemove(k){_memOnlyKeys.delete(k);_memStore.delete(k);try{localStorage.removeItem(k);}catch(e){}}
function storeParse(k,fallback){try{const v=storeGet(k);if(v===null)return fallback;const p=JSON.parse(v);if(Array.isArray(fallback))return Array.isArray(p)?p:fallback;if(fallback&&typeof fallback==='object')return(p&&typeof p==='object'&&!Array.isArray(p))?p:fallback;return p;}catch(e){return fallback;}}
// Favourites persist by species id/slug in localStorage. Checklist-only
// species (the 3,933 without a full profile) are NOT in the in-memory
// SNAKES set, so validating stored ids against SNAKES dropped every
// checklist favourite on reload. Keep any slug-shaped id as-is (the same
// validation getRecent uses); only legacy name-based entries are mapped
// through SNAKES, and non-slug junk is dropped.
// Live/cached/DB species rows can arrive with missing or wrongly-typed
// fields (old cache shape, null columns). Normalize on ingest so
// match/openDetail/taxonomy/fillSelect never crash on s.venom spread,
// s.scientific.split, localeCompare on null, etc. Idempotent.
function normalizeSpecies(s){
  if(!s||typeof s!=='object')return s;
  const str=v=>(typeof v==='string'?v:'');
  const strArr=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):[];
  s.name=str(s.name)||str(s.scientific);
  s.scientific=str(s.scientific)||s.name;
  s.family=str(s.family);s.region=str(s.region);s.category=str(s.category);
  s.venom=Array.isArray(s.venom)?strArr(s.venom):(str(s.venom)?[s.venom]:[]);
  s.countries=strArr(s.countries);s.continents=strArr(s.continents);s.altNames=strArr(s.altNames);
  if(typeof s.bangla!=='string')s.bangla=s.bangla?String(s.bangla):null;
  s.rating=(s.rating===null||s.rating===undefined||s.rating===''||typeof s.rating==='boolean'||!Number.isFinite(Number(s.rating)))?null:Number(s.rating);
  if(typeof s.image!=='string'||!s.image)s.image=null;else s.image=s.image.replace(/^http:\/\//i,'https://'); // CSP img-src is https-only (35 GBIF http:// rows)
  s.venomUnknown=(s.rating===null);
  s.habitat=str(s.habitat);s.diet=str(s.diet);s.behavior=str(s.behavior);s.note=str(s.note);s.length=str(s.length);s.activity=str(s.activity);s.conservation=str(s.conservation);
  return s;
}
function normalizeSpeciesList(list){return Array.isArray(list)?list.map(normalizeSpecies):list;}
if(typeof SNAKES!=='undefined'&&Array.isArray(SNAKES))SNAKES.forEach(normalizeSpecies);
function normalizeFavIds(list){const out=[],seen=new Set();(Array.isArray(list)?list:[]).forEach(x=>{if(typeof x!=='string'||!x)return;let id=null;if(/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(x))id=x;else{const byName=SNAKES.find(s=>s.name===x);id=byName?byName.id:null;}if(id&&!seen.has(id)){seen.add(id);out.push(id);}});return out;}
const favs=new Set(normalizeFavIds(storeParse('snake-menia-favs',[])));
function saveFavs(){storeSet(LKEY('snake-menia-favs'),JSON.stringify([...favs]));}
function reloadFavsFromStorage(){favs.clear();normalizeFavIds(storeParse('snake-menia-favs',[])).forEach(id=>favs.add(id));}
function toggleFav(id,btn){if(favs.has(id)){favs.delete(id);}else{favs.add(id);}saveFavs();if(btn)btn.classList.toggle('active',favs.has(id));if(btn)btn.innerHTML=(favs.has(id)?HEART_FILLED:HEART_OUTLINE)+(favs.has(id)?' Saved':' Save');if(state.filter==='fav'){state.limit=12;renderList();}syncFavsToCloud();}
function syncFavsToCloud(){if(!Sync||!Sync.isConfigured()||!syncUserId)return;try{var p=Sync.syncFavourites(syncUserId,[...favs]);if(p&&typeof p.catch==='function')p.catch(function(){});}catch(e){/* local favourites are the fallback; a failed cloud write never blocks the UI */}}
// --- Live backend sync (V5.0 Phase 2) ---
// Supabase is the source of truth for published species when configured;
// data.js stays the offline fallback. syncUserId is set by initAuth on
// sign-in and cleared on sign-out; LKEY() routes account-specific browser
// data to a per-user namespaced key (see supabase/sync.js localKey) so two
// accounts on one browser never see each other's data.
const Sync=(typeof window!=='undefined'&&window.SnakeMeniaSync)||null;
let syncUserId=null;
function LKEY(k){return Sync?Sync.localKey(k,syncUserId):k;}
// --- Live published content (V5.0 Phase 2) ---
// First paint shows a loading state while the live database is checked —
// it must NOT paint the static 326-species render first (that flashes wrong
// numbers, then gets replaced once the 4,252-species DB loads). When
// Supabase is configured, the published set replaces the static array in
// place (SNAKES is const, so splice — never reassign) and every
// SNAKES-dependent view is rebuilt; the static render is the offline
// fallback, used only when the live database is genuinely unavailable.
// A live set is only trusted when it has 300-500 valid species; anything
// else keeps the static data.
// Track C: the upper bound is deliberate — a live set above 500 rows is
// the 4,252-species set, which must NEVER be spliced into the in-memory
// array (9 MB, and most rows have no common name / venom data the
// in-memory views assume). It is served by the paginated loader instead.
let liveSpeciesOn=false, liveUnsub=null;
function setSyncBadge(mode,detail){
  const b=$('netStatus');if(!b)return;
  if(mode==='live'){b.textContent='● Live database connected';b.classList.add('live');}
  else if(mode==='cached'){b.textContent='◐ Cached live data';b.classList.remove('live');}
  else if(mode==='updating'){b.textContent='↻ Checking live database…';b.classList.remove('live');}
  else{b.textContent='○ Offline — static read-only';b.classList.remove('live');}
  if(detail)b.title=detail;else b.removeAttribute('title');
  if(mode==='live'||mode==='cached')_dbUnavailable=false;else if(mode==='offline')_dbUnavailable=true;
  b.className='net-status '+(mode==='live'?'online':mode==='offline'?'offline':'checking');
  const banner=$('offlineBanner');if(banner)banner.hidden=mode!=='offline';
  updateNet();
}
function applyLiveSpecies(list){
  if(!Array.isArray(list)||list.length<300||list.length>500)return false;
  const ok=list.every(s=>s&&s.id&&s.name&&s.scientific);
  if(!ok)return false;
  SNAKES.splice(0,SNAKES.length,...normalizeSpeciesList(list));
  liveSpeciesOn=true;
  // Re-validate favourites against the live set (archived species simply
  // stop rendering; the saved ids stay in storage).
  // Only lazy sections already built are rebuilt here — unbuilt ones read
  // the fresh SNAKES array when scrolled into view, so rebuilding them now
  // would throw away the lazy win.
  rebuildBuiltLazySections();renderRecent();
  ['familyFilter','regionFilter','countryFilter','categoryFilter'].forEach(id=>{const sel=$(id);if(!sel)return;sel.querySelectorAll('option:not([value="all"])').forEach(o=>o.remove());});
  fillSelect('familyFilter',SNAKES.map(s=>s.family));fillSelect('regionFilter',SNAKES.map(s=>s.region));fillSelect('categoryFilter',SNAKES.map(s=>s.category));fillSelect('countryFilter',SNAKES.flatMap(s=>s.countries||[]));buildCountryDropdown();loadRecordedCountries();
  _liveSettled=true;
  setTotals(SNAKES.length);
  animateStats();render();
  return true;
}
async function initLiveContent(){
  try{if(new URLSearchParams(location.search).get('browse')==='local'){setSyncBadge('offline','Local curated browsing requested (?browse=local) — showing the 326 fully profiled species.');return;}}catch(e){}
  if(!Sync||!Sync.isConfigured()){setSyncBadge('offline','Supabase is not configured — the encyclopedia runs from its built-in static data. See SETUP_GUIDE.md to connect it.');return;}
  setSyncBadge('updating');
  // Track C: when the live database holds the 4,252-species set, skip the
  // whole-set fetch entirely (it would pull ~9 MB to splice into memory)
  // and browse paginated instead. initDbBrowse() returns true only when
  // DB mode actually activated.
  let dbMode=false;
  try{dbMode=await initDbBrowse();}catch(e){dbMode=false;}
  if(!dbMode){
  try{
    const res=await Sync.fetchPublishedSpecies({onUpdate:(list,version)=>{if(applyLiveSpecies(list)){setSyncBadge('live','Published content updated (version '+(version===null||version===undefined?'?':version)+').');showToast('Species data updated from the live database');}}});
    if(res.ok){
      if(res.source==='cache'){if(applyLiveSpecies(res.species))setSyncBadge('cached','Showing cached live data while the database is re-checked.');else setSyncBadge('offline','Cached live data failed validation — using static data.');}
      else{if(applyLiveSpecies(res.species))setSyncBadge('live');else setSyncBadge('offline','Live data failed validation — using static data.');}
    }else{
      setSyncBadge('offline','Live data unavailable ('+res.reason+') — using static data.');
    }
  }catch(e){setSyncBadge('offline','Live data unavailable — using static data.');}
  }
  try{
    if(Sync.subscribeSpeciesChanges){
      liveUnsub=Sync.subscribeSpeciesChanges((list)=>{if(dbBrowse){if(window.SnakeMeniaPagination)window.SnakeMeniaPagination.invalidatePageCache();renderDb(false);setSyncBadge('live');showToast('Species data updated from the live database');return;}if(!list){if(Sync.fetchPublishedSpecies)Sync.fetchPublishedSpecies({force:true}).then(r=>{if(r.ok&&applyLiveSpecies(r.species)){setSyncBadge('live');showToast('Species data updated from the live database');}}).catch(()=>{});return;}if(applyLiveSpecies(list)){setSyncBadge('live');showToast('Species data updated from the live database');}});
      window.addEventListener('pagehide',()=>{if(liveUnsub){liveUnsub();liveUnsub=null;}});
    }
  }catch(e){/* Realtime is optional; the fetch path already works */}
}
// --- DB-first browse (Track C, 2026-12-07) ---
// When the live database holds the 4,252-species set (migration 023), the
// explore grid reads pages from the DB through supabase/pagination.js
// instead of filtering the in-memory 326 array. The curated 326 stay the
// source for quiz, compare, taxonomy, collections, regions and the atlas
// (see the Track C report) — only the browse list, search suggestions and
// the species deep-link go through the DB. Filters with no DB equivalent
// (continent, collection, favourites, snake-eaters, "No venom" type) pause
// DB mode and browse the curated set instead, with a toast saying so.
// ?browse=local forces the curated set; ?browse=db forces a DB attempt.
// Every DB failure falls back to the local render — the grid never goes blank.
let dbBrowse=false,dbTotal=0,dbPage=1,dbRatingCounts=null,dbFiltersKey='',_dbRenderToken=0,_dbAppendBusy=false;
// Total-species counters ([data-total] spans + the "All species" quick
// filter). They paint immediately with the verified checklist numbers
// (4,252 total; 1,810 / 2,143 / 299 venom split) instead of "…"/0, the live
// DB then confirms or corrects them, and only a genuine offline fallback
// (database unreachable) drops them to the curated 326 set.
let CHECKLIST_TOTALS=[SM_STATS.checklistSpecies,SM_STATS.venomous,SM_STATS.nonVenomous,SM_STATS.venomUnknown];
let _liveSettled=false;
function setTotals(n){const t=(n===null||n===undefined)?'…':fmtN(n);document.querySelectorAll('[data-total]').forEach(x=>x.textContent=t);const q=$('allQuick');if(q)q.textContent=(n===null||n===undefined)?'…':fmtN(n);}
const DB_PAGE_SIZE=24;
function dbPagination(){return window.SnakeMeniaPagination||null;}
function dbOpts(){const f=state.filter;const type=$('typeFilter').value;return{page:dbPage,pageSize:DB_PAGE_SIZE,search:$('search').value.trim(),family:($('familyFilter').value==='all'?'':$('familyFilter').value),category:($('categoryFilter').value==='all'?'':$('categoryFilter').value),rating:f==='venomous'?'venomous':f==='non'?'non':f==='high'?'high':f==='mild'?'mild':f==='unknown'?'unknown':'',country:($('countryFilter').value==='all'?'':(COUNTRY_CODES[$('countryFilter').value]||$('countryFilter').value.toLowerCase())),venomType:type==='all'?'':type==='None'?'__none__':type,photo:f==='has-photo'?'has':f==='no-photo'?'none':'',profileScope:state.scope,sort:$('sort').value};}
function dbKey(o){return [o.search,o.family,o.category,o.rating,o.country,o.venomType,o.photo,o.profileScope,o.sort].join('|');}
async function renderDb(append=false){
  const P=dbPagination();if(!P||!dbBrowse)return;
  _initialRenderToken++;
  const grid=$('grid');if(!grid)return;
  const o=dbOpts();const key=dbKey(o);
  if(!append&&(key!==dbFiltersKey)){dbPage=1;o.page=1;}
  dbFiltersKey=key;
  const token=++_dbRenderToken;
  grid.setAttribute('aria-busy','true');
  if(!append&&!grid.children.length)showSkeleton(grid);
  const res=await P.fetchSpeciesPage(o);
  if(token!==_dbRenderToken||!dbBrowse)return;
  grid.setAttribute('aria-busy','false');
  if(!res.ok){if(append&&dbPage>1)dbPage--;showDbError(append);return;}
  if(!append){if(photoObserver)grid.querySelectorAll('.photo').forEach(p=>photoObserver.unobserve(p));grid.replaceChildren();}
  const start=append?grid.children.length:0;
  res.rows.forEach(s=>grid.append(makeCard(normalizeSpecies(s))));
  const shown=Math.min(start+res.rows.length,res.total);
  const from=res.total?(append?1:((o.page-1)*o.pageSize+1)):0;
  $('count').textContent=res.total?`Showing ${from}–${shown} of ${res.total} matching species · live database`:'No matching species found. Try changing a filter or reset the collection.';
  if(!res.total)grid.append(el('div','empty-state',emptyStateText()));
  $('more').hidden=(o.page*o.pageSize)>=res.total;
  hideDbError();
}
function showSkeleton(grid){grid.replaceChildren();for(let i=0;i<8;i++){const c=el('div','snake-card skeleton-card');c.setAttribute('aria-hidden','true');c.innerHTML='<div class="skeleton-photo"></div><div class="skeleton-line wide"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div>';grid.append(c);}$('count').textContent='Loading species from the live database…';}
function showDbError(append){const box=$('dbError');if(box){box.hidden=false;const msg=$('dbErrorText');if(msg)msg.textContent=append?'More species could not be loaded. Your current list is unchanged.':'The live database could not be reached. Showing the curated 326 profiled species read-only until it reconnects.';}if(!append){dbBrowse=false;state.limit=12;render();}setSyncBadge('offline','Live database unavailable — static curated data is read-only.');}
function hideDbError(){const box=$('dbError');if(box)box.hidden=true;}
function renderList(append=false){
  if(dbBrowse){
    if(append){if(_dbAppendBusy)return;_dbAppendBusy=true;dbPage++;renderDb(true).finally(()=>{_dbAppendBusy=false;});}
    else renderDb(false);
    return;
  }
  if(append)state.limit+=12;
  render(append);
}
function exitDbBrowse(msg){
  if(!dbBrowse)return;
  dbBrowse=false;dbPage=1;dbFiltersKey='';
  if(msg)showToast(msg);
  state.limit=12;render();
}
function maybeResumeDbBrowse(){
  if(dbBrowse)return;
  if(state.continent!=='all'||state.collection!=='all'||state.habitat!=='all')return;
  if(state.filter==='fav'||state.filter==='eaters')return;
  const rf=$('regionFilter');if(rf&&rf.value!=='all')return;
  initDbBrowse().then(ok=>{if(ok)showToast('Live database browsing resumed — all 4,252 checklist species.');}).catch(()=>{});
}
async function initDbBrowse(){
  const P=dbPagination();if(!P||!P.isConfigured())return false;
  let forceDb=false;
  try{const params=new URLSearchParams(location.search);if(params.get('browse')==='local')return false;forceDb=params.get('browse')==='db';}catch(e){}
  let avail=false;
  try{avail=await P.isDbBrowseAvailable();}catch(e){avail=false;}
  if(!avail&&!forceDb)return false;
  const total=await P.getTotalCount();
  if(!total.ok)return false;
  dbTotal=total.total;dbBrowse=true;dbPage=1;dbFiltersKey='';
  setTotals(dbTotal);
  // Facets and rating counts are independent enhancements: a failure in one
  // (e.g. the offline-pack manifest fetch rejecting) must not block the
  // other — that is how the stats strip got stuck on the 326 fallback on
  // one host while the other showed 4,252.
  try{
    const facets=await P.fetchFacets();
    if(facets.ok&&facets.families&&facets.families.length){
      const sel=$('familyFilter');if(sel){sel.querySelectorAll('option:not([value="all"])').forEach(o=>o.remove());fillSelect('familyFilter',facets.families.map(f=>f.name));}
    }
  }catch(e){/* facets are enhancement; the grid still works */}
  try{
    dbRatingCounts=await P.fetchRatingCounts();
  }catch(e){dbRatingCounts=null;/* stats are enhancement; the grid still works */}
  // Re-animate the stats strip with the live values: the boot-time call
  // animated the verified checklist numbers while the DB was loading, so
  // this normally lands on the same values the database confirms.
  try{const ss=await P.fetchSiteStats();if(ss&&ss.ok){Object.assign(SM_STATS,ss);CHECKLIST_TOTALS=[SM_STATS.checklistSpecies,SM_STATS.venomous,SM_STATS.nonVenomous,SM_STATS.venomUnknown];dbTotal=ss.checklistSpecies;dbRatingCounts={ok:true,venomous:ss.venomous,non:ss.nonVenomous,unknown:ss.venomUnknown};setTotals(dbTotal);}}catch(e){/* canonical snapshot remains */}
  animateStats();
  const _q=document.querySelector('.stat-qualifier');if(_q)_q.textContent=renderStatQualifier();
  setSyncBadge('live','Live database connected — browsing all '+dbTotal+' species.');
  await renderDb(false);
  return true;
}
function fmtN(n){const I=window.SnakeMeniaI18n;return I&&I.formatNumber?I.formatNumber(Number(n)):Number(n).toLocaleString('en-US');}
function renderStatQualifier(){const st=SM_STATS;return `${fmtN(st.venomous)} + ${fmtN(st.nonVenomous)} + ${fmtN(st.venomUnknown)} = ${fmtN(st.checklistSpecies)} checklist species (full checklist: ${fmtN(st.checklistFamilies)} families / ${fmtN(st.checklistGenera)} genera). Venom status is verified for the ${fmtN(st.verifiedVenom)} fully profiled checklist species, species-level sourced for ${fmtN(st.speciesLevelSourcedVenom)} more, and inferred from family or genus for ${fmtN(st.inferredVenom)} more; the other ${fmtN(st.venomUnknown)} are not yet verified. Fully profiled set: ${fmtN(st.profiledSpecies)} species, ${fmtN(st.profiledFamilies)} families / ${fmtN(st.profiledGenera)} genera, including ${fmtN(st.legacySpecies)} legacy records outside the current checklist. Photos: ${fmtN(st.checklistWithPhoto)} checklist species have a verified photo; ${fmtN(st.checklistWithoutPhoto)} do not yet.`;}
function randomSnake(){return SNAKES[Math.floor(Math.random()*SNAKES.length)];}
// --- Accessibility: dialog focus management + live announcements (Phase H / V4.0) ---
// One shared helper for every <dialog>: traps Tab inside while open, returns
// focus to the opener on close (all paths: close button, Escape, backdrop
// click, programmatic close), and focuses the first control on open. The
// native `cancel` event (Escape) and the `close` event both run the same
// focus-restore path, so no close method can strand keyboard focus.
const _dialogOpeners=new Map();
function _dialogFocusables(d){return [...d.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x=>!x.hidden&&!x.closest('[hidden]')&&x.type!=='hidden');}
function _dialogTrapKeydown(e){if(e.key!=='Tab')return;const d=e.currentTarget;const f=_dialogFocusables(d);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
function _restoreDialogFocus(id){const op=_dialogOpeners.get(id);if(!op)return;_dialogOpeners.delete(id);if(document.contains(op))op.focus();}
function closeDialogEl(id){const d=$(id);if(!d)return;let closed=false;if(typeof d.close==='function'){try{d.close();closed=true;}catch(e){/* fall through to manual close */}}if(!closed){d.removeAttribute('open');d.dispatchEvent(new Event('close'));}_restoreDialogFocus(id);}
function showDialog(id){const d=$(id);if(!d)return;if(!d.open&&!d.hasAttribute('open'))_dialogOpeners.set(id,document.activeElement instanceof HTMLElement?document.activeElement:null);if(!d._a11yTrap){d._a11yTrap=true;d.addEventListener('keydown',_dialogTrapKeydown);d.addEventListener('close',()=>_restoreDialogFocus(id));}if(typeof d.showModal==='function'){try{d.showModal();}catch(e){d.setAttribute('open','');}}else d.setAttribute('open','');const f=_dialogFocusables(d);if(f.length)f[0].focus();}
// Screen-reader announcements (mirrors toasts; result counts already use the
// #count role="status" region). Cleared then set so repeats are re-announced.
let _announceTimer=null;
function announce(msg){const r=$('srAnnouncer');if(!r||!msg)return;clearTimeout(_announceTimer);r.textContent='';_announceTimer=setTimeout(()=>{r.textContent=msg;},40);}
function showSpotlight(s){const c=$('spotlightCard');if(!c)return;c.innerHTML='';const h=document.createElement('h3');h.textContent=s.name;const sci=document.createElement('p');sci.className='scientific';sci.textContent=s.scientific;const note=document.createElement('p');note.textContent=s.note;const meta=document.createElement('div');meta.className='card-meta';[s.family,s.category,s.region].forEach(x=>{const sp=document.createElement('span');sp.className='meta-pill';sp.textContent=x;meta.append(sp);});const b=document.createElement('button');b.className='btn btn-primary';b.type='button';b.textContent='Explore profile ↗';b.addEventListener('click',()=>openDetail(s));c.append(h,sci);c.insertAdjacentHTML('beforeend',ratingMarkup(s));c.append(note,meta,scopeNote('random'),b);}
function buildRegions(){const g=$('regionGrid');if(!g)return;const defs=[['Asia','Asia — the most snake-diverse continent','Asia'],['Africa','Sub-Saharan Africa, North Africa, Madagascar','Africa'],['Europe','Europe & the Mediterranean','Europe'],['North America','Canada to Panama & the Caribbean','North America'],['South America','Amazon, Andes & the Atlantic coast','South America'],['Australia & Oceania','Australia, New Guinea & Pacific islands','Oceania'],['Oceans & Seas','Sea snakes & sea kraits','sea']];g.replaceChildren();defs.forEach(([label,desc,key])=>{const count=key==='sea'?SNAKES.filter(s=>s.category==='Sea snake'||s.category==='Sea krait').length:SNAKES.filter(s=>(s.continents||[]).includes(key)).length;const card=document.createElement('button');card.className='region-card';card.type='button';card.setAttribute('aria-pressed',String(state.continent===key));card.innerHTML=`<span class="region-count">${count}</span><span class="scope-label">of 326 profiled</span><b>${label}</b><span>${desc}</span>`;card.addEventListener('click',()=>{setContinent(state.continent===key?'all':key);document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});}
function setContinent(c){if(dbBrowse&&c!=='all')exitDbBrowse('Continent filters browse the curated 326 species — live-database browsing is paused for this view.');state.continent=c;state.limit=12;const chip=$('continentChip');if(chip){chip.hidden=c==='all';if(c!=='all')$('continentChipName').textContent=c==='sea'?'Oceans & Seas':c;}if(lazySectionBuilt('regions'))buildRegions();renderList();}
function clearContinent(){setContinent('all');maybeResumeDbBrowse();}

const photoCache=new Map();
const HEART_FILLED='<svg class="icon icon-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.5 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z"/></svg>';
const HEART_OUTLINE='<svg class="icon icon-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.5 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z"/></svg>';
const snakeMark='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M40 12c-16-10-35 9-20 19l17 8c12 8-9 17-21 7" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="12" r="5" fill="currentColor"/></svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function clampRating(n){const r=Math.round(Number(n));return Number.isFinite(r)?Math.min(5,Math.max(0,r)):0;}
function stars(n){const r=clampRating(n);return `<span class="stars" role="img" title="${STAR_CAPTION}" aria-label="${r} out of 5 stars. ${STAR_CAPTION}">${'★'.repeat(r)}<span class="empty" aria-hidden="true">${'☆'.repeat(5-r)}</span></span>`;}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function photoGallery(s){return 'https://en.wikipedia.org/wiki/'+encodeURIComponent(s.scientific.replaceAll(' ','_'));}
function safeExternalUrl(url){try{const u=new URL(String(url||''),location.href);return(u.protocol==='https:'||u.protocol==='http:')?u.href:'#';}catch(e){return '#';}}
function external(a,url){a.href=safeExternalUrl(url);a.target='_blank';a.rel='noopener noreferrer';return a;}
function statusBadge(s){const c=venomConfidence(s);const b=el('span','status-badge'+(s.rating===0&&c.kind!=='unknown'?' non':'')+(c.kind==='inferred'?' inferred':c.kind==='unknown'?' unknown':''),statusText(s));return b;}
function json(url){return fetch(url,{signal:AbortSignal.timeout(9000)}).then(r=>{if(!r.ok)throw Error('Image source unavailable');return r.json();});}
async function iNatPhoto(s){const d=await json('https://api.inaturalist.org/v1/taxa?rank=species&is_active=true&per_page=10&q='+encodeURIComponent(s.scientific));const t=d.results?.find(x=>x.name?.toLowerCase()===s.scientific.toLowerCase());const p=t?.default_photo;if(!p?.medium_url&&!p?.url)return null;return{url:p.medium_url||p.url,credit:p.attribution||'iNaturalist photo',link:p.id?('https://www.inaturalist.org/photos/'+p.id):('https://www.inaturalist.org/taxa/'+t.id)};}
async function wikiPhoto(s){const d=await json('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&pilicense=free&pithumbsize=500&titles='+encodeURIComponent(s.scientific));const p=Object.values(d.query?.pages||{}).find(x=>x.thumbnail?.source&&x.pageimage);if(!p)return null;if(p.title&&p.title.toLowerCase()!==s.scientific.toLowerCase()&&p.title.toLowerCase()!==s.name.toLowerCase())return null;return{url:p.thumbnail.source,credit:'Wikimedia photo',link:'https://en.wikipedia.org/wiki/File:'+encodeURIComponent(p.pageimage.replaceAll(' ','_'))};}
// In-site photos: 1) baked-in direct image from data.js (fast, no API call), 2) Wikipedia summary thumbnail, 3) iNaturalist, 4) Wikipedia pageimages.

// --- Photo system (V8.0 image repair) ---
// Wikimedia Thumbor rejects NON-STANDARD thumbnail widths with HTTP 400.
// Verified 2026-12-02: 400px cards and 1200px detail failed 20/20 in a
// sample; 330/500/960/1280 succeeded 20/20. Only standard widths are ever
// requested now. Cards: 500px (srcset 330w+500w). Detail: 1280px (srcset
// 960w+1280w). Multi-MB originals are never loaded as a default.
// Fallback priority: (1) verified local image (assets/snakes/manifest.json),
// (2) verified supported remote thumbnail, (3) live lookup of the same
// species (Wikipedia REST / iNaturalist / Wikipedia pageimages),
// (4) designed placeholder — never a broken icon, never an unrelated photo.
const WIKI_WIDTHS=[20,40,60,120,250,330,500,960,1280,1920,3840];
const CARD_WIDTH=500,DETAIL_WIDTH=1280;
function nearestWikiWidth(w){const n=Number(w)||CARD_WIDTH;for(const s of WIKI_WIDTHS)if(s>=n)return s;return WIKI_WIDTHS[WIKI_WIDTHS.length-1];}
function wikimediaThumb(u,width){
  const w=nearestWikiWidth(width);
  const clean=u.split('?')[0];
  let m=clean.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if(m)return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`;
  m=clean.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)\/\d+px-[^/]+$/);
  if(m)return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`;
  return null;
}
function thumbUrl(u,width){if(!u)return u;const w=wikimediaThumb(u,width||CARD_WIDTH);if(w)return w;if(u.includes('/medium.'))return u.replace('/medium.','/small.');if(u.includes('/large.'))return u.replace('/large.','/medium.');return u;}
function detailUrl(u){if(!u)return u;const w=wikimediaThumb(u,DETAIL_WIDTH);if(w)return w;if(u.includes('/medium.'))return u.replace('/medium.','/large.');return u;}
function hiRes(u){return detailUrl(u);}
// Responsive srcset for a remote image URL (null when no known variants).
function thumbSrcset(u,large){
  if(!u)return null;
  if(/wikimedia\.org/.test(u)){
    const a=wikimediaThumb(u,large?960:330),b=wikimediaThumb(u,large?DETAIL_WIDTH:CARD_WIDTH);
    if(!a||!b||a===b)return null;
    return {srcset:`${a} ${large?960:330}w, ${b} ${large?DETAIL_WIDTH:CARD_WIDTH}w`,sizes:large?'(max-width: 760px) 100vw, 560px':'(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px'};
  }
  if(/inaturalist-open-data\.s3\.amazonaws\.com/.test(u)){
    const medium=u.includes('/large.')?u.replace('/large.','/medium.'):u;
    const largeUrl=u.includes('/medium.')?u.replace('/medium.','/large.'):u;
    if(medium===largeUrl)return null;
    return {srcset:`${medium} 500w, ${largeUrl} 1024w`,sizes:large?'(max-width: 760px) 100vw, 560px':'(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px'};
  }
  return null;
}
// Failed URLs are remembered per session so a dead URL is never retried.
const failedPhotoUrls=new Set();
const failedPhotoBySpecies=new Map();
function markPhotoFailed(s,url){if(!url)return;failedPhotoUrls.add(url);if(s&&s.scientific){if(!failedPhotoBySpecies.has(s.scientific))failedPhotoBySpecies.set(s.scientific,new Set());failedPhotoBySpecies.get(s.scientific).add(url);}}
function clearPhotoFailures(s){const set=s&&failedPhotoBySpecies.get(s.scientific);if(!set)return;for(const u of set)failedPhotoUrls.delete(u);failedPhotoBySpecies.delete(s.scientific);}
// Local image manifest (assets/snakes/manifest.json) — fetched once, lazily.
// A missing manifest (old deployment) simply means "no local images yet".
let _photoManifestPromise=null;
function photoManifest(){if(!_photoManifestPromise){_photoManifestPromise=fetch('assets/snakes/manifest.json').then(r=>r.ok?r.json():null).catch(()=>null);}return _photoManifestPromise;}
async function localPhoto(s,large){
  try{const m=await photoManifest();const e=m&&m.species&&m.species[s.slug];if(!e)return null;
    const url=large?e.detail:e.thumb;if(!url)return null;
    const lic=s.imageLicense?' · '+s.imageLicense:'';
    return {url,local:true,thumb:e.thumb||null,detail:e.detail||null,credit:(s.imageCredit||'Photo')+lic+' · in-site',link:s.imageSource||photoGallery(s)};
  }catch(err){return null;}
}
// Resolve the actual src/srcset for a photo candidate.
function photoSrc(info,large){
  if(!info||!info.url)return null;
  if(info.local){
    const src=large?(info.detail||info.thumb):(info.thumb||info.detail);
    const parts=[];
    if(info.thumb)parts.push(info.thumb+' 500w');
    if(info.detail)parts.push(info.detail+' 960w');
    return {src,srcset:parts.length>1?parts.join(', '):'',sizes:large?'(max-width: 760px) 100vw, 560px':'(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px'};
  }
  const target=large?detailUrl(info.url):thumbUrl(info.url);
  const ss=thumbSrcset(info.url,large);
  return {src:target,srcset:ss?ss.srcset:'',sizes:ss?ss.sizes:''};
}
// Fullscreen photo viewer (detail modal only). Prefers the local detail
// image, falls back to the remote 1280px thumb; never the raw original.
function openPhotoLightbox(s){
  const d=$('photoLightbox');if(!d)return;
  const img=$('lightboxImg'),cap=$('lightboxCaption'),ph=$('lightboxPlaceholder');
  if(!img||!cap)return;
  img.hidden=true;if(ph)ph.hidden=false;
  cap.textContent=(s.imagePhotographer||'Photographer unknown')+(s.imageLicense?' · Licence: '+s.imageLicense:'')+(s.imageSource?' — Source: '+s.imageSource:'');
  img.alt=`${s.mediaType==='illustration'?'Historical illustration':'Photograph'} of ${s.name} (${s.scientific})`;img.width=1280;img.height=960;
  img.onload=()=>{img.hidden=false;if(ph)ph.hidden=true;};
  img.onerror=()=>{img.hidden=true;if(ph)ph.hidden=false;cap.textContent+=' — Verified photograph unavailable';};
  const _lbToken=(img._lbToken=(img._lbToken||0)+1);localPhoto(s,true).then(local=>{if(img._lbToken!==_lbToken)return;img.src=local?local.url:(detailUrl(s.image)||s.image||'');});
  showDialog('photoLightbox');
}
function directPhoto(s){if(!s.image)return null;const lic=s.imageLicense?' · '+s.imageLicense:'';return{url:s.image,credit:(s.imageCredit||'Wikimedia')+' photo'+lic+' · in-site',link:s.imageSource||photoGallery(s)};}
async function restPhoto(s){try{const d=await json('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(s.scientific.replaceAll(' ','_')));if(d.type==='disambiguation')return null;const canon=(d.titles?.canonical||'').replaceAll('_',' ').toLowerCase();if(canon&&canon!==s.scientific.toLowerCase()&&canon!==s.name.toLowerCase())return null;if(!d.thumbnail?.source)return null;return{url:d.thumbnail.source,credit:'Wikimedia photo · in-site',link:d.content_urls?.desktop?.page||photoGallery(s)};}catch(e){return null;}}
function makePhoto(s,large=false){const box=el('div',large?'detail-photo':'photo');box.classList.add('loading');const ph=el('div','photo-placeholder');ph.innerHTML=snakeMark+(s.family?`<span class="photo-family">${esc(s.family)}</span>`:'');const status=el('div','photo-status',s.image?'Loading photo…':'No verified photograph yet');const img=el('img');img.alt=`${s.mediaType==='illustration'?'Historical illustration':'Photograph'} of ${s.name} (${s.scientific})`;img.loading='lazy';img.decoding='async';img.width=large?960:640;img.height=large?720:480;if(large){img.style.cursor='zoom-in';img.title='View full image';img.addEventListener('click',()=>openPhotoLightbox(s));}const credit=el('a','photo-credit');credit.hidden=true;const retry=el('button','photo-retry','↻ Retry photo');retry.type='button';retry.hidden=true;retry.addEventListener('click',e=>{e.stopPropagation();retryPhoto(box);});box.append(ph,status,img);if(!large)box.append(statusBadge(s));box.append(credit,retry);box._img={s,img,status,credit,ph,retry,large};if(photoObserver)photoObserver.observe(box);else loadPhoto(box);return box;}
function retryPhoto(box){const {s,img,status,credit,ph,retry}=box._img;clearPhotoFailures(s);photoCache.delete(s.scientific);img.classList.remove('failed','ready');img.removeAttribute('src');img.removeAttribute('srcset');status.hidden=false;status.textContent='Loading photo…';ph.hidden=false;credit.hidden=true;retry.hidden=true;box.classList.add('loading');delete box.dataset.started;loadPhoto(box);}
// Card photo buttons (role=button) deliberately carry NO aria-label:
// their accessible name comes from their content (status text, <img> alt,
// venom badge, credit, "Tap photo to view" hint), so the name always
// contains the visible text in every photo state (loading / loaded /
// unavailable). Verified with axe in a real browser: 0
// label-content-name-mismatch violations across all three states. An
// aria-label built by hand was tried and failed in the unavailable state
// (axe's visible-text computation includes the failed image's alt text,
// which no hand-built label could match in every state), so it was
// removed rather than kept half-working.
function finishImage(box,info){return new Promise(resolve=>{const {img,status,credit,ph}=box._img;const src=photoSrc(info,box._img.large);if(!src||!src.src||failedPhotoUrls.has(src.src)){resolve(false);return;}let done=false;const end=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;box.classList.remove('loading');if(ok){img.classList.add('ready');img.classList.remove('failed');status.hidden=true;ph.hidden=true;credit.textContent=info.credit;external(credit,info.link);credit.hidden=false;}else{markPhotoFailed(box._img.s,src.src);img.classList.add('failed');}resolve(ok);};const timer=setTimeout(()=>end(false),10000);img.onload=()=>end(img.naturalWidth>0);img.onerror=()=>end(false);img.classList.remove('failed');if(src.srcset){img.srcset=src.srcset;img.sizes=src.sizes;}else{img.removeAttribute('srcset');img.removeAttribute('sizes');}img.src=src.src;if(img.complete){if(img.naturalWidth)end(true);else end(false);}});}
const photoQueue=[];let activePhotos=0;
function pumpPhotos(){while(activePhotos<4&&photoQueue.length){const box=photoQueue.shift();if(!box.isConnected)continue;activePhotos++;resolvePhoto(box).finally(()=>{activePhotos--;pumpPhotos();});}}
function loadPhoto(box){if(box.dataset.started)return;box.dataset.started='1';photoQueue.push(box);pumpPhotos();}
async function resolvePhoto(box){const s=box._img.s;try{const cached=photoCache.get(s.scientific);if(cached===null)return; // known photo-less this session — never re-fire lookups
if(cached&&await finishImage(box,cached))return;const local=await localPhoto(s,box._img.large);if(local&&await finishImage(box,local)){photoCache.set(s.scientific,local);return;}const direct=directPhoto(s);if(direct&&await finishImage(box,direct)){photoCache.set(s.scientific,direct);return;}
// Track C: a species with no verified image at all (all 3,933 new checklist
// species + the 2 known photo-less ones) skips the three external providers
// — each would fire a Wikipedia / iNaturalist lookup that can only return
// a wrong or unverified photo for a species we have no image for. The miss
// is remembered for the session (photoCache null) so a re-render never
// re-fires the lookups; Retry clears it via clearPhotoFailures.
if(!s.image){photoCache.set(s.scientific,null);return;}
for(const provider of [restPhoto,iNatPhoto,wikiPhoto]){try{const info=await provider(s);if(info&&await finishImage(box,info)){photoCache.set(s.scientific,info);return;}}catch(e){/* try next photo source */}}}finally{const {img,status,ph,retry}=box._img;box.classList.remove('loading');if(!img.classList.contains('ready')){img.classList.add('failed');status.textContent=s.image?'Verified photograph unavailable':'No verified photograph yet';status.hidden=false;ph.hidden=false;retry.hidden=!s.image;}}}
const photoObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){photoObserver.unobserve(e.target);loadPhoto(e.target);}}),{rootMargin:'300px'}):null;
const FLAGS={'Afghanistan':'🇦🇫','Algeria':'🇩🇿','Angola':'🇦🇴','Argentina':'🇦🇷','Armenia':'🇦🇲','Australia':'🇦🇺','Bahamas':'🇧🇸','Bangladesh':'🇧🇩','Belize':'🇧🇿','Bhutan':'🇧🇹','Bolivia':'🇧🇴','Botswana':'🇧🇼','Brazil':'🇧🇷','Brunei':'🇧🇳','Cambodia':'🇰🇭','Cameroon':'🇨🇲','Canada':'🇨🇦','Chile':'🇨🇱','China':'🇨🇳','Colombia':'🇨🇴','Costa Rica':'🇨🇷','Cuba':'🇨🇺','DR Congo':'🇨🇩','Dominican Republic':'🇩🇴','Ecuador':'🇪🇨','Egypt':'🇪🇬','Ethiopia':'🇪🇹','France':'🇫🇷','French Guiana':'🇬🇫','Georgia':'🇬🇪','Germany':'🇩🇪','Ghana':'🇬🇭','Greece':'🇬🇷','Guatemala':'🇬🇹','Guyana':'🇬🇾','Honduras':'🇭🇳','India':'🇮🇳','Indonesia':'🇮🇩','Iran':'🇮🇷','Israel':'🇮🇱','Italy':'🇮🇹','Jamaica':'🇯🇲','Japan':'🇯🇵','Jordan':'🇯🇴','Kazakhstan':'🇰🇿','Kenya':'🇰🇪','Kyrgyzstan':'🇰🇬','Laos':'🇱🇦','Libya':'🇱🇾','Madagascar':'🇲🇬','Malaysia':'🇲🇾','Mexico':'🇲🇽','Mongolia':'🇲🇳','Morocco':'🇲🇦','Mozambique':'🇲🇿','Myanmar':'🇲🇲','Namibia':'🇳🇦','Nepal':'🇳🇵','New Caledonia':'🇳🇨','New Zealand':'🇳🇿','Nicaragua':'🇳🇮','Nigeria':'🇳🇬','Oman':'🇴🇲','Pakistan':'🇵🇰','Palestine':'🇵🇸','Panama':'🇵🇦','Papua New Guinea':'🇵🇬','Paraguay':'🇵🇾','Peru':'🇵🇪','Philippines':'🇵🇭','Portugal':'🇵🇹','Puerto Rico':'🇵🇷','Russia':'🇷🇺','Saudi Arabia':'🇸🇦','Singapore':'🇸🇬','South Africa':'🇿🇦','South Korea':'🇰🇷','Spain':'🇪🇸','Sri Lanka':'🇱🇰','Suriname':'🇸🇷','Taiwan':'🇹🇼','Tajikistan':'🇹🇯','Tanzania':'🇹🇿','Thailand':'🇹🇭','Timor-Leste':'🇹🇱','Tunisia':'🇹🇳','Turkey':'🇹🇷','Turkmenistan':'🇹🇲','Uganda':'🇺🇬','United Arab Emirates':'🇦🇪','United Kingdom':'🇬🇧','United States':'🇺🇸','Uruguay':'🇺🇾','Uzbekistan':'🇺🇿','Venezuela':'🇻🇪','Vietnam':'🇻🇳','Yemen':'🇾🇪','Zambia':'🇿🇲','Zimbabwe':'🇿🇼'};
function flagCountry(name){return (FLAGS[name]||'🏳️')+' '+esc(name);}
const COUNTRY_CODES={'Afghanistan':'af','Algeria':'dz','Angola':'ao','Argentina':'ar','Armenia':'am','Australia':'au','Bahamas':'bs','Bangladesh':'bd','Belize':'bz','Bhutan':'bt','Bolivia':'bo','Botswana':'bw','Brazil':'br','Brunei':'bn','Cambodia':'kh','Cameroon':'cm','Canada':'ca','Chile':'cl','China':'cn','Colombia':'co','Costa Rica':'cr','Cuba':'cu','DR Congo':'cd','Dominican Republic':'do','Ecuador':'ec','Egypt':'eg','Ethiopia':'et','France':'fr','French Guiana':'gf','Georgia':'ge','Germany':'de','Ghana':'gh','Greece':'gr','Guatemala':'gt','Guyana':'gy','Honduras':'hn','India':'in','Indonesia':'id','Iran':'ir','Israel':'il','Italy':'it','Jamaica':'jm','Japan':'jp','Jordan':'jo','Kazakhstan':'kz','Kenya':'ke','Kyrgyzstan':'kg','Laos':'la','Libya':'ly','Madagascar':'mg','Malaysia':'my','Mexico':'mx','Mongolia':'mn','Morocco':'ma','Mozambique':'mz','Myanmar':'mm','Namibia':'na','Nepal':'np','New Caledonia':'nc','New Zealand':'nz','Nicaragua':'ni','Nigeria':'ng','Oman':'om','Pakistan':'pk','Palestine':'ps','Panama':'pa','Papua New Guinea':'pg','Paraguay':'py','Peru':'pe','Philippines':'ph','Portugal':'pt','Puerto Rico':'pr','Russia':'ru','Saudi Arabia':'sa','Singapore':'sg','South Africa':'za','South Korea':'kr','Spain':'es','Sri Lanka':'lk','Suriname':'sr','Taiwan':'tw','Tajikistan':'tj','Tanzania':'tz','Thailand':'th','Timor-Leste':'tl','Tunisia':'tn','Turkey':'tr','Turkmenistan':'tm','Uganda':'ug','United Arab Emirates':'ae','United Kingdom':'gb','United States':'us','Uruguay':'uy','Uzbekistan':'uz','Venezuela':'ve','Vietnam':'vn','Yemen':'ye','Zambia':'zm','Zimbabwe':'zw'};
function flagImg(name,size){const code=(COUNTRY_CODES[name]||'un').toUpperCase();const w=size==='w20'?20:40;return '<img class="flag-img" src="https://flagcdn.com/'+(size||'w40')+'/'+(COUNTRY_CODES[name]||'un')+'.png" alt="" width="'+w+'" height="'+(w*3/4)+'" loading="lazy" decoding="async" data-flag-code="'+code+'">';}
document.addEventListener('error',e=>{const im=e.target;if(im&&im.tagName==='IMG'&&im.src.includes('flagcdn.com')){const span=document.createElement('span');span.className='flag-fallback';span.textContent=im.dataset.flagCode||'--';im.replaceWith(span);}},true);
// The country dropdown's 96 option rows (with flag images) live in a
// hidden list below the fold, so they are built on first open instead of at
// load. All wiring (button label, select sync, keyboard nav) attaches at
// boot and works whether or not the rows exist yet; the open handlers build
// the rows synchronously before showing them. Re-calling this (live data
// refresh) clears the rows so the next open rebuilds from the new options.
let _countryListBuilt=false;
function buildCountryDropdown(){const list=$('countryList'),btn=$('countryBtn'),select=$('countryFilter');if(!list||!btn||!select)return;_countryListBuilt=false;list.replaceChildren();const updateBtn=()=>{const v=select.value;btn.querySelector('.country-btn-label').innerHTML=v==='all'?'🌍 All countries':flagImg(v)+' '+esc(v);};const syncAria=()=>{list.querySelectorAll('.country-option').forEach(li=>li.setAttribute('aria-selected',String(li.dataset.value===select.value)));};const clearActive=()=>btn.removeAttribute('aria-activedescendant');const setActive=li=>{if(li&&li.id)btn.setAttribute('aria-activedescendant',li.id);};const closeList=refocus=>{list.hidden=true;btn.setAttribute('aria-expanded','false');clearActive();if(refocus)btn.focus();};const ensureList=()=>{if(_countryListBuilt)return;_countryListBuilt=true;list.replaceChildren();[...select.options].forEach((o,idx)=>{const li=document.createElement('li');li.className='country-option';li.setAttribute('role','option');li.id='country-opt-'+idx;li.dataset.value=o.value;li.tabIndex=-1;li.setAttribute('aria-selected',String(select.value===o.value));li.addEventListener('focus',()=>setActive(li));li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();li.click();}});li.innerHTML=(o.value==='all'?'🌍':flagImg(o.value))+' <span>'+esc(o.textContent)+'</span>';li.addEventListener('click',()=>{select.value=o.value;select.dispatchEvent(new Event('change'));updateBtn();syncAria();closeList();btn.focus();});list.append(li);});};if(!list.hidden)ensureList();/* Attach listeners once: this builder also runs after the live sync (applyLiveSpecies), and re-attaching would toggle the list twice per tap so it never opens. */if(!btn.dataset.dropdownBound){btn.dataset.dropdownBound='1';btn.addEventListener('click',e=>{e.stopPropagation();ensureList();const open=list.hidden;list.hidden=!open;btn.setAttribute('aria-expanded','false');if(open){btn.setAttribute('aria-expanded','true');const sel=list.querySelector('[aria-selected="true"]')||list.querySelector('.country-option');setActive(sel);}else{clearActive();}});document.addEventListener('click',e=>{if(!e.target.closest('#countryDropdown')){list.hidden=true;btn.setAttribute('aria-expanded','false');clearActive();}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){list.hidden=true;btn.setAttribute('aria-expanded','false');clearActive();}});select.addEventListener('change',()=>{ensureList();updateBtn();syncAria();});btn.setAttribute('aria-controls','countryList');btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'||e.key===' '){e.preventDefault();ensureList();if(list.hidden){list.hidden=false;btn.setAttribute('aria-expanded','true');}const items=[...list.querySelectorAll('.country-option')];const target=e.key==='ArrowUp'?items[items.length-1]:items[0];if(target)target.focus();}});let typeBuf='',typeTimer=null;list.addEventListener('keydown',e=>{const items=[...list.querySelectorAll('.country-option')];const idx=items.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();(items[idx+1]||items[0]).focus();}else if(e.key==='ArrowUp'){e.preventDefault();(items[idx-1]||items[items.length-1]).focus();}else if(e.key==='Home'){e.preventDefault();items[0].focus();}else if(e.key==='End'){e.preventDefault();items[items.length-1].focus();}else if(e.key==='Escape'){e.preventDefault();closeList(true);}else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){typeBuf=(typeBuf+e.key).toLowerCase();clearTimeout(typeTimer);typeTimer=setTimeout(()=>{typeBuf='';},800);const start=idx+1;const found=items.slice(start).concat(items.slice(0,start)).find(li=>(li.textContent||'').trim().toLowerCase().startsWith(typeBuf));if(found)found.focus();}});}}
// --- Recorded-country dropdown (v8.0.27) ---
// The static options cover only the 95 countries of the 326 profiled
// set, but checklist species have recorded-country links in 187
// countries. Merge the live database country list (cached 24h by
// pagination.js) into the dropdown so every recorded country is
// selectable; COUNTRY_CODES learns each code so the DB country filter
// and flag images work for checklist-only countries too. Offline or
// unconfigured, the scope note says plainly that only the 95
// profiled-set countries are listed — never a silent subset.
let _recordedCountries=null;let _recordedCountriesPromise=null;
function mergeRecordedCountries(){const sel=$('countryFilter');if(!sel||!_recordedCountries)return;const have=new Set([...sel.options].map(o=>o.value));_recordedCountries.forEach(c=>{if(!c||!c.name)return;if(c.code)COUNTRY_CODES[c.name]=c.code;if(!have.has(c.name)){const o=document.createElement('option');o.value=c.name;o.textContent=c.name;sel.append(o);}});[...sel.options].slice(1).sort((a,b)=>a.value.localeCompare(b.value)).forEach(o=>sel.append(o));buildCountryDropdown();}
function loadRecordedCountries(){const scope=$('countryScope');const unavailable='Country list: 95 profiled-set countries (all recorded countries unavailable — live database unreachable).';if(_recordedCountries){mergeRecordedCountries();return Promise.resolve(true);}if(_recordedCountriesPromise)return _recordedCountriesPromise;const P=dbPagination();if(!P||!P.getCountries){if(scope)scope.textContent=unavailable;return Promise.resolve(false);}_recordedCountriesPromise=P.getCountries().then(r=>{if(r&&r.ok&&Array.isArray(r.list)&&r.list.length){_recordedCountries=r.list;mergeRecordedCountries();if(scope)scope.textContent='Country list: all '+r.list.length+' countries from the live database, covering every recorded country (recorded in, not a verified complete range).';return true;}if(scope)scope.textContent=unavailable;return false;}).catch(()=>{if(scope)scope.textContent=unavailable;return false;});return _recordedCountriesPromise;}
function inferredSuffix(s){
  // Venom seeds 006+008e+010+011: 3,260 ratings are family/genus-inferred (labelled)
  // (species.venom_basis), not species-verified. Label them as inferred
  // wherever the rating is shown; the 326 profiled species have no basis.
  if(s.venomBasis==='family_inferred')return ' · inferred from family';
  if(s.venomBasis==='genus_inferred')return ' · inferred from genus';
  return '';
}
function ratingMarkup(s,detail=false){
  // Track C (2026-12-07): a NULL rating means "venom unknown" — 3,933
  // checklist species then; 299 remain after seeds 006+008e+010+011 — never
  // render stars or a 0/5 score for it; that would mislabel an
  // unknown species as non-venomous.
  if(s.rating===null||s.rating===undefined){
    if(detail)return `<div class="venom-banner venom-unknown"><div class="venom-banner-top"><span class="venom-label">VENOM SEVERITY</span><strong class="venom-score">?</strong></div>${confidenceMarkup(s)}<div class="rating-caption">Venom status unverified</div></div>`;
    return `<div class="card-rating venom-unknown">${confidenceMarkup(s)}<div class="rating-caption">Venom status unverified</div></div>`;
  }
  const rating=clampRating(s.rating);const pct=rating*20;if(detail)return `<div class="venom-banner venom-${rating}"><div class="venom-banner-top"><span class="venom-label">VENOM SEVERITY</span><strong class="venom-score">${rating}/5</strong></div>${stars(rating)}<div class="venom-meter"><i class="vm-${pct}"></i></div>${confidenceMarkup(s)}<div class="rating-caption">${esc(s.ratingLabel)}${esc(inferredSuffix(s))}</div><div class="star-caption">${STAR_CAPTION}</div></div>`;return `<div class="card-rating venom-${rating}">${stars(rating)}<div class="venom-meter small"><i class="vm-${pct}"></i></div>${confidenceMarkup(s)}<div class="rating-caption">Severity ${rating}/5 · ${esc(s.ratingLabel)}${esc(inferredSuffix(s))}</div><div class="star-caption">${STAR_CAPTION}</div></div>`;}

function makeCard(s){const card=el('article','snake-card');card.dataset.sid=s.id;const photo=makePhoto(s);photo.classList.add('photo-tap');photo.setAttribute('role','button');photo.tabIndex=0;photo.append(el('span','photo-tap-hint','Tap photo to view ↗'));photo.addEventListener('click',e=>{if(e.target.closest('a'))return;openDetail(s);});photo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail(s);}});
// a11y: the photo is role=button, so its credit link + retry button must sit
// BESIDE it, not inside it — axe nested-interactive fires once fast local
// photos reveal the credit link (48/48 cards). The wrap is the positioning
// context for both, so the credit/retry render in exactly the same place.
const wrap=el('div','photo-wrap');const credit=photo.querySelector('.photo-credit');const retry=photo.querySelector('.photo-retry');wrap.append(photo);if(credit)wrap.append(credit);if(retry)wrap.append(retry);card.append(wrap);const body=el('div','card-content');const topline=el('div','card-topline');const name=el('h3','',s.name);topline.append(name);body.append(topline);if(s.scientific!==s.name)body.append(el('p','scientific',s.scientific));body.insertAdjacentHTML('beforeend',ratingMarkup(s));const tags=el('div','card-tags');tags.innerHTML=profileStatusMarkup(s)+legacyMarkup(s);body.append(tags);if(s.bangla)body.append(el('p','bangla-name','বাংলা নাম: '+s.bangla));const pills=el('div','card-meta');[s.family,s.category].filter(Boolean).forEach(x=>pills.append(el('span','meta-pill',x)));body.append(pills);const region=el('p','card-region');region.innerHTML=`<svg class="icon icon-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg> ${esc(s.region||((s.countries&&s.countries.length)?('Recorded in '+s.countries.slice(0,3).join(', ')+(s.countries.length>3?' +'+(s.countries.length-3)+' more':'')):'Range not yet verified'))}`;body.append(region,el('p','card-note',s.note||'Checklist species — recorded data from the Reptile Database checklist (Oct 2026); open the profile for countries, conservation and venom status.'));const actions=el('div','card-actions');const detail=el('button','detail-btn','Explore profile ↗');detail.type='button';detail.addEventListener('click',()=>openDetail(s));
const fav=el('button','fav-btn');fav.innerHTML=(favs.has(s.id)?HEART_FILLED:HEART_OUTLINE)+(favs.has(s.id)?' Saved':' Save');fav.type='button';if(favs.has(s.id))fav.classList.add('active');fav.addEventListener('click',()=>toggleFav(s.id,fav));const gallery=external(el('a','gallery-link','Photo gallery'),photoGallery(s));const cmp=el('button','compare-btn','⚖ Compare');cmp.type='button';if(compareList.some(x=>x.id===s.id))cmp.classList.add('active');cmp.addEventListener('click',e=>{e.stopPropagation();toggleCompare(s,cmp);});actions.append(detail,fav,cmp,gallery);body.append(actions);card.append(body);return card;}
function match(s){const q=$('search').value.trim().toLowerCase();const colOk=state.collection==='all'||COLLECTIONS.some(c=>c.key===state.collection&&c.test(s));const habOk=state.habitat==='all'||HABITAT_GROUPS.some(h=>h.key===state.habitat&&h.test(s));const family=$('familyFilter').value;const region=$('regionFilter').value;const category=$('categoryFilter').value;const country=$('countryFilter').value;const type=$('typeFilter').value;const f=state.filter;const scopeOk=state.scope!=='full'||(window.SnakeManiaStats?window.SnakeManiaStats.isProfiled(s):!!(s.note&&s.habitat));const searchable=[s.name,s.scientific,s.bangla||'',...(s.altNames||[]),s.family,s.category,s.region,s.habitat,s.diet,s.behavior,s.note,s.length||'',s.activity||'',s.conservation||'',...(s.countries||[]),...s.venom].join(' ').toLowerCase();return scopeOk&&(!q||searchable.includes(q))&&(family==='all'||s.family===family)&&(region==='all'||s.region===region)&&(category==='all'||s.category===category)&&(country==='all'||(s.countries||[]).includes(country))&&(type==='all'||(type==='None'?!s.venom.length:s.venom.some(v=>v.toLowerCase().includes(type.toLowerCase()))))&&(state.continent==='all'||(state.continent==='sea'?(s.category==='Sea snake'||s.category==='Sea krait'):(s.continents||[]).includes(state.continent)))&&colOk&&habOk&&(f==='all'||f==='venomous'&&s.rating>0||f==='non'&&s.rating===0||f==='high'&&s.rating>=4||f==='mild'&&s.rating>=1&&s.rating<=2||f==='unknown'&&(s.rating===null||s.rating===undefined)||f==='fav'&&favs.has(s.id)||f==='eaters'&&/snake/i.test(s.diet||'')||f==='has-photo'&&!!s.image||f==='no-photo'&&!s.image);}
function filtered(){const a=SNAKES.filter(match);const sort=$('sort').value;const rank=s=>(s.rating===null||s.rating===undefined||!Number.isFinite(Number(s.rating)))?null:Number(s.rating);return a.sort((x,y)=>{if(sort==='az')return x.name.localeCompare(y.name);const rx=rank(x),ry=rank(y);if(rx===null&&ry===null)return x.name.localeCompare(y.name);if(rx===null)return 1;if(ry===null)return -1;return (sort==='low'?rx-ry:ry-rx)||x.name.localeCompare(y.name);});}
function emptyStateText(){return state.filter==='unknown'&&!dbBrowse?'No venom-unknown species in the curated 326 set — every profiled species has a known venom status. The 299 venom-unknown checklist species need the live database or a downloaded offline pack.':'No matching species found. Try changing a filter or reset the collection.';}
function render(append=false){_initialRenderToken++;const a=filtered(),grid=$('grid');if(!append){if(photoObserver)grid.querySelectorAll('.photo').forEach(p=>photoObserver.unobserve(p));grid.replaceChildren();}const start=append?grid.children.length:0;a.slice(start,state.limit).forEach(s=>grid.append(makeCard(s)));if(!a.length)grid.append(el('div','empty-state',emptyStateText()));$('count').textContent=`Showing ${Math.min(state.limit,a.length)} of ${a.length} matching species`;$('more').hidden=state.limit>=a.length;grid.setAttribute('aria-busy','false');}
// --- Above-fold render: chunked initial grid hydration (homepage perf) ---
// The first 12 cards sit below the fold at load, so building them all
// synchronously in the boot task blocks first paint (one ~1s long task).
// Render them in small chunks (4 cards) on idle callbacks instead: each
// chunk is a short task, so TBT drops, while the cards still appear within
// ~100-300ms of first paint. Interaction handlers call render() directly
// (synchronous, unchanged); any synchronous render() bumps the token and
// cancels pending chunks, so a search/filter typed mid-hydration still
// renders the correct set immediately.
let _initialRenderToken=0;
function renderInitial(){const a=filtered(),grid=$('grid');if(photoObserver)grid.querySelectorAll('.photo').forEach(p=>photoObserver.unobserve(p));grid.replaceChildren();$('count').textContent=`Showing ${Math.min(state.limit,a.length)} of ${a.length} matching species`;$('more').hidden=state.limit>=a.length;if(!a.length){grid.append(el('div','empty-state',emptyStateText()));grid.setAttribute('aria-busy','false');return;}const items=a.slice(0,state.limit);
// No requestIdleCallback (jsdom, old browsers): render synchronously so test
// harnesses and legacy browsers see exactly the same DOM as before.
if(typeof requestIdleCallback!=='function'){items.forEach(s=>grid.append(makeCard(s)));grid.setAttribute('aria-busy','false');return;}
const token=++_initialRenderToken;let i=0;const chunk=()=>{if(token!==_initialRenderToken)return;const end=Math.min(i+4,items.length);for(;i<end;i++)grid.append(makeCard(items[i]));if(i<items.length)requestIdleCallback(chunk,{timeout:150});else grid.setAttribute('aria-busy','false');};requestIdleCallback(chunk,{timeout:150});}
function fillSelect(id,values){const select=$(id);[...new Set(values.filter(v=>typeof v==='string'&&v))].sort((a,b)=>a.localeCompare(b)).forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;select.append(o);});}
function setQuickFilter(f){if(dbBrowse&&(f==='fav'||f==='eaters'))exitDbBrowse('That filter browses the curated 326 species — live-database browsing is paused for this view.');state.filter=f;state.limit=12;document.querySelectorAll('.quick-filter:not(.scope-filter)').forEach(b=>{const on=b.dataset.filter===f;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});renderList();if(f!=='fav'&&f!=='eaters')maybeResumeDbBrowse();}
function openDetail(s,fromHash=false){s=normalizeSpecies(s);if(!s)return;const root=$('detailContent');root.replaceChildren();const layout=el('div','detail-layout');const media=el('div','detail-media');media.append(makePhoto(s,true));const chips=el('div','detail-media-chips');[s.family,s.category,s.conservation].filter(Boolean).forEach(x=>chips.append(el('span','meta-pill',x)));if(chips.children.length)media.append(chips);layout.append(media);const info=el('div','detail-info');info.append(el('span','detail-status',statusText(s)));info.insertAdjacentHTML('beforeend','<div class="detail-profile-badges">'+profileStatusMarkup(s)+legacyMarkup(s)+'</div>');const title=el('h2','',s.name);title.id='detailTitle';info.append(title);if(s.scientific!==s.name)info.append(el('p','scientific',s.scientific));if(s.mediaType==='illustration')info.append(el('p','media-note','🖼 Historical scientific illustration — not a photograph.'));if(s.imagePhotographer||s.imageLicense)info.append(el('p','detail-credit',(s.mediaType==='illustration'?'Illustration: ':'Photo: ')+(s.imagePhotographer||(s.mediaType==='illustration'?'Artist unknown':'Photographer unknown'))+(s.imageLicense?' · Licence: '+s.imageLicense:'')));if(s.bangla)info.append(el('p','bangla-name','বাংলা নাম: '+s.bangla));info.insertAdjacentHTML('beforeend',ratingMarkup(s,true));info.append(el('p','detail-note',s.note));const fields=el('div','detail-grid');[['FAMILY',s.family||'—'],['GENUS',s.scientific.split(' ')[0]||'—'],['CATEGORY',s.category||'—'],['NATIVE RANGE',s.region||'—'],['COUNTRIES (APPROXIMATE)', '__FLAGS__'],['HABITAT',s.habitat||'—'],['TYPICAL DIET',s.diet||'—'],['EATS OTHER SNAKES',!s.diet?'Not yet verified':(/snake/i.test(s.diet)?'Yes — this snake eats other snakes':'No')],['BEHAVIOUR',s.behavior||'—'],['TYPICAL LENGTH',s.length||'—'],['ACTIVITY',s.activity||'—'],['CONSERVATION',s.conservation||'Not evaluated — no IUCN Red List assessment found'],['ALSO KNOWN AS',(s.altNames||[]).join(', ')||'—']].forEach(([label,value])=>{const f=el('div','detail-field');const b=el('b','');if(label==='COUNTRIES (APPROXIMATE)'){b.innerHTML=(s.countries||[]).map(c=>flagImg(c,'w20')+' '+esc(c)).join(', ')||'—';}else{b.textContent=value;}f.append(el('span','',label),b);fields.append(f);});info.append(fields);if((s.countries||[]).length)info.append(el('p','range-note','Country lists verified against Reptile Database distribution records (Dec 2026); approximate ranges, not field-verified occurrence records.'));const venom=el('div','detail-venom');venom.append(el('h4','','VENOM / TOXIN PROFILE'));const tags=el('div','card-meta');const venomTags=s.venomUnknown?['Venom status unverified']:s.venom.length?s.venom:(s.rating>0?['Venom type not yet verified']:(venomConfidence(s).kind==='inferred'?['Likely no venom — inferred, not species-verified']:['No venom']));venomTags.forEach(v=>tags.append(el('span','meta-pill',v)));venom.append(tags);const cmpBtn=el('button','btn btn-outline compare-detail-btn','⚖ Compare this snake');cmpBtn.type='button';cmpBtn.addEventListener('click',()=>{toggleCompare(s);closeDialogEl('detailDialog');});const shareBtn=el('button','btn btn-outline compare-detail-btn','🔗 Share this snake');shareBtn.type='button';shareBtn.addEventListener('click',shareSpecies);info.append(venom,cmpBtn,shareBtn);if(s.references&&s.references.length){const refs=el('div','detail-refs');refs.append(el('h4','','SCIENTIFIC REFERENCES'));s.references.forEach(r=>{refs.append(external(el('a','ref-link',r.title),r.url));});info.append(refs);}const inLocal=SNAKES.some(x=>x.id===s.id);const related=inLocal?SNAKES.filter(x=>x.family===s.family&&x.id!==s.id).sort((a,b)=>Math.abs((a.rating||0)-(s.rating||0))-Math.abs((b.rating||0)-(s.rating||0))||a.name.localeCompare(b.name)).slice(0,4):[];if(related.length){const relBox=el('div','related-box');relBox.append(el('h4','','RELATED SPECIES'));const relRow=el('div','related-row');related.forEach(r=>{const b=el('button','related-item',r.name);b.type='button';b.addEventListener('click',()=>openDetail(r));relRow.append(b);});relBox.append(relRow);info.append(relBox);}
// Track C: a DB-only species has no in-memory neighbours — fetch its family
// page and fill the related box when it arrives, only if this profile is
// still the open one.
if(!inLocal&&s.family&&window.SnakeMeniaPagination){const _sid=s.id;window.SnakeMeniaPagination.fetchSpeciesPage({family:s.family,pageSize:5,sort:'az'}).then(res=>{if(!res.ok||currentDetailId!==_sid)return;const rows=(res.rows||[]).filter(x=>x.id!==_sid).slice(0,4);if(!rows.length)return;const relBox=el('div','related-box');relBox.append(el('h4','','RELATED SPECIES'));const relRow=el('div','related-row');rows.forEach(r=>{const b=el('button','related-item',r.name);b.type='button';b.addEventListener('click',()=>openDetail(r));relRow.append(b);});relBox.append(relRow);info.append(relBox);}).catch(()=>{});}if((!(s.countries||[]).length||!(s.references||[]).length)&&window.SnakeMeniaPagination&&window.SnakeMeniaPagination.fetchSpeciesById){const _eid=s.id;window.SnakeMeniaPagination.fetchSpeciesById(_eid,{fresh:true}).then(full=>{if(!full||!full.ok||currentDetailId!==_eid)return;const fs=full.species||full.row||full;if(fs&&(fs.countries||[]).length){const cells=info.querySelectorAll('.detail-field b');cells.forEach(b=>{if(b.textContent==='—'&&b.previousSibling&&b.previousSibling.textContent==='COUNTRIES (APPROXIMATE)')b.innerHTML=fs.countries.map(c=>flagImg(c,'w20')+' '+esc(c)).join(', ');});}if(fs&&(fs.references||[]).length&&!info.querySelector('.detail-refs')){const refs=el('div','detail-refs');refs.append(el('h4','','SCIENTIFIC REFERENCES'));fs.references.forEach(r=>{refs.append(external(el('a','ref-link',r.title),r.url));});info.append(refs);}}).catch(()=>{});}
const warning=el('p','detail-warning','Educational summary only. Venom composition and clinical effects vary. Do not identify or handle a snake based on this profile.');info.append(warning,external(el('a','gallery-detail','View more photographs ↗'),photoGallery(s)));layout.append(info);root.append(layout);currentDetailId=s.id;if(!fromHash&&location.hash!=='#species/'+s.slug)location.hash='species/'+s.slug;document.title=s.name+' ('+s.scientific+') — Snake Mania Premium';recordRecent(s.id);showDialog('detailDialog');announce(s.name+' profile opened.');}
function setupReveal(){const revealTarget=()=>{const id=location.hash&&decodeURIComponent(location.hash.slice(1));const t=id&&document.getElementById(id);if(!t)return;const show=()=>{t.classList.add('visible');t.querySelectorAll('.reveal').forEach(x=>x.classList.add('visible'));};show();requestAnimationFrame(show);setTimeout(show,350);};document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(t){t.classList.add('visible');t.querySelectorAll('.reveal').forEach(x=>x.classList.add('visible'));}});window.addEventListener('hashchange',revealTarget);revealTarget();if(!('IntersectionObserver'in window)){document.querySelectorAll('.reveal').forEach(x=>x.classList.add('visible'));return;}const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');ob.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -5% 0px'});document.querySelectorAll('.reveal').forEach(x=>ob.observe(x));}
// Stats-strip animation. Re-runnable: each call bumps the animation token,
// so a later call (live DB values arriving after the 326 fallback animated)
// cancels the stale animation and re-animates to the new values instead of
// leaving the fallback on screen. The "All species" total is driven by
// setTotals(), not by this function, so it never flashes 326 either.
let _statsAnimToken=0;
// Stats strip: four values that add up in both modes. Live (DB) mode uses
// the checklist-scoped rating counts (1,810 venomous / 2,143 non-venomous /
// 299 unknown = 4,252, after seed 011 venom round 4); the offline fallback uses the curated 326
// (227 / 99 / 0 — every profiled species has a known venom status).
// The unknown count is a real, visible stat — never folded into the total.
function animateStats(){const els=[$('totalStat'),$('venomStat'),$('nonStat'),$('unknownStat')];const vals=(dbBrowse&&dbRatingCounts&&dbRatingCounts.ok)?[dbTotal,dbRatingCounts.venomous,dbRatingCounts.non,dbRatingCounts.unknown]:(!_liveSettled&&Sync&&Sync.isConfigured())?CHECKLIST_TOTALS:[SNAKES.length,SNAKES.filter(s=>s.rating>0).length,SNAKES.filter(s=>s.rating===0).length,SNAKES.filter(s=>s.rating===null||s.rating===undefined).length];const token=++_statsAnimToken;els.forEach((e,i)=>{if(!e)return;const target=vals[i];if(!('requestAnimationFrame'in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches){e.textContent=target;return;}const start=performance.now(),duration=950;function step(now){if(token!==_statsAnimToken)return;const pr=Math.min(1,(now-start)/duration);e.textContent=Math.round(target*(1-Math.pow(1-pr,3)));if(pr<1)requestAnimationFrame(step);}requestAnimationFrame(step);});}

// --- Compare any two snakes ---
const compareList=[];
let currentDetailId=null;
function toggleCompare(species,btn){const s=normalizeSpecies(typeof species==='object'?species:SNAKES.find(x=>x.id===species));if(!s)return;const i=compareList.findIndex(x=>x.id===s.id);if(i>=0){compareList.splice(i,1);}else{if(compareList.length>=2)compareList.shift();compareList.push(s);}document.querySelectorAll('.compare-btn').forEach(b=>{const card=b.closest('.snake-card');const sid=card?.dataset.sid;b.classList.toggle('active',!!sid&&compareList.some(x=>x.id===sid));});if(btn)btn.classList.toggle('active',compareList.some(x=>x.id===s.id));updateCompareBar();}
function updateCompareBar(){const bar=$('compareBar');if(!bar)return;bar.hidden=!compareList.length;$('comparePicked').textContent=compareList.map(s=>s.name||s.id).join('  vs  ')||'';$('compareGo').disabled=compareList.length<2;}
function parseLen(s){const m=String(s.length||'').match(/([0-9.]+)\s*[–-]\s*([0-9.]+)/);if(m)return parseFloat(m[2]);const n=parseFloat(String(s.length||''));return isNaN(n)?0:n;}
// Compare photos use the standard 500px thumb (+ srcset) — never the original.
function cmpImg(s){if(!s.image)return '';const ss=thumbSrcset(s.image,false);return `<img class="compare-photo" src="${esc(safeExternalUrl(thumbUrl(s.image)))}"${ss?` srcset="${esc(ss.srcset)}" sizes="${esc(ss.sizes)}"`:''} alt="${s.mediaType==='illustration'?'Historical illustration':'Photograph'} of ${esc(s.name)}" width="640" height="480" loading="lazy">`;}
function openCompare(){const [a,b]=compareList.filter(Boolean);if(!a||!b)return;const root=$('compareContent');const venWin=(a.rating===null||a.rating===undefined||b.rating===null||b.rating===undefined||a.rating===b.rating)?null:(a.rating>b.rating?a:b);const lenWin=(!parseLen(a)||!parseLen(b)||parseLen(a)===parseLen(b))?null:(parseLen(a)>parseLen(b)?a:b); // unknown length never loses
const row=(label,va,vb,win)=>`<tr><th>${label}</th><td data-snake="${esc(a.name)}" class="${win===a?'win':''}">${va}</td><td data-snake="${esc(b.name)}" class="${win===b?'win':''}">${vb}</td></tr>`;root.innerHTML=`<div class="detail-info compare-info"><h2 id="compareTitle">${esc(a.name)} <span class="vs">vs</span> ${esc(b.name)}</h2><p class="scientific">${esc(a.scientific)} · ${esc(b.scientific)}</p><table class="compare-table"><tr class="compare-head"><th></th><th>${cmpImg(a)}<br>${esc(a.name)}</th><th>${cmpImg(b)}<br>${esc(b.name)}</th></tr>${row('Venom severity',`${a.rating===null||a.rating===undefined?'Venom status unverified':'★ '+a.rating+'/5 — '+esc(a.ratingLabel||'')}<br>${confidenceMarkup(a)}${legacyMarkup(a)}`,`${b.rating===null||b.rating===undefined?'Venom status unverified':'★ '+b.rating+'/5 — '+esc(b.ratingLabel||'')}<br>${confidenceMarkup(b)}${legacyMarkup(b)}`,venWin)}${row('Family',esc(a.family||'—'),esc(b.family||'—'))}${row('Typical length',esc(a.length||'—'),esc(b.length||'—'),lenWin)}${row('Activity',esc(a.activity||'—'),esc(b.activity||'—'))}${row('Diet',esc(a.diet||'—'),esc(b.diet||'—'))}${row('Eats other snakes',!a.diet?'Not yet verified':(/snake/i.test(a.diet)?'Yes':'No'),!b.diet?'Not yet verified':(/snake/i.test(b.diet)?'Yes':'No'))}${row('Habitat',esc(a.habitat||'—'),esc(b.habitat||'—'))}${row('Region',esc(a.region||'—'),esc(b.region||'—'))}${row('Countries',(a.countries||[]).map(flagCountry).join(', ')||'—',(b.countries||[]).map(flagCountry).join(', ')||'—')}${row('Conservation',esc(a.conservation||'—'),esc(b.conservation||'—'))}</table><p class="detail-warning">★ marks the higher editorial severity rating / longer snake. ${STAR_CAPTION} Educational summaries only — never handle a snake based on this profile.</p></div>`;showDialog('compareDialog');}
// --- Snake Quiz (5 questions, fun) ---
// Two modes (V6.0, trusted quiz sessions — migration 007):
//   * practice (default): fully local/offline, questions built from data.js,
//     scored in this browser. Labelled "Practice — not a verified result"
//     everywhere; a practice score is never shown as verified.
//   * competitive: server session (start_quiz_session -> submit_quiz_answer
//     -> complete_quiz_session). Questions come from the server, each answer
//     is checked server-side, and the final score is calculated by the
//     server. Requires Supabase configured + signed in; when it is not,
//     competitive mode says verified submissions are unavailable — it never
//     silently falls back to a client-calculated verified score.
// The daily challenge is practice-only (the server has no daily mode).
const quiz={qs:[],i:0,score:0,skipped:0,run:0,diff:'mixed',daily:false,answers:[],mode:'practice',sessionId:null,verified:false,verifyError:null};
let quizMode='practice';
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(arr,n,exclude){const pool=arr.filter(x=>x!==exclude);return shuffle([...pool]).slice(0,n);}
// One local calendar day for daily seed, streak and history — never UTC,
// so an evening quiz in Dhaka is not filed under yesterday/tomorrow.
function localDateKey(d){const x=d||new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
function mulberry32(seed){let a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function seededShuffle(a,rng){const arr=[...a];for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
function seededPick(arr,n,exclude,rng){const pool=arr.filter(x=>x!==exclude);return seededShuffle(pool,rng).slice(0,n);}
const QUIZ_DIFFS={
  beginner:{count:5,kinds:['photo','venom','country','diet','truefalse'],label:'Beginner'},
  intermediate:{count:5,kinds:['photo','venom','country','diet','family','habitat'],label:'Intermediate'},
  expert:{count:8,kinds:['photo','venom','country','diet','family','conservation','length','truefalse'],label:'Expert'},
  mixed:{count:5,kinds:['photo','venom','country','diet'],label:'Mixed'}
};
function quizQuestion(kind,s,rng,expert,usedIds){
  const shuf=a=>rng?seededShuffle(a,rng):shuffle(a);
  const pk=(arr,n,ex)=>rng?seededPick(arr,n,ex,rng):pick(arr,n,ex);
  const tag=/cobra/i.test(s.name)||/cobra/i.test(s.category)?'cobra':null;
  const withPhoto=SNAKES.filter(x=>x.image);
  if(kind==='photo'){
    const fresh=withPhoto.filter(x=>!usedIds||!usedIds.has(x.id));
    const targetPool=fresh.length?fresh:withPhoto;
    const target=targetPool[Math.floor((rng?rng():Math.random())*targetPool.length)];
    const pool=expert?SNAKES.filter(x=>x.family===target.family&&x.id!==target.id):SNAKES;
    const opts=shuf([target,...pk(pool.length>=3?pool:SNAKES,3,target)]).slice(0,4);
    return {kind,speciesId:target.id,q:'Which snake is this?',img:hiRes(target.image),answer:target.name,options:opts.map(o=>o.name),explanation:`${target.name} (${target.scientific}) — ${target.family} family.`,tag:/cobra/i.test(target.name)?'cobra':null};
  }
  if(kind==='venom'){
    const labels=['0/5 — Non-venomous','1/5 — Low','2/5 — Usually limited','3/5 — Medically significant','4/5 — High','5/5 — Very high'];
    const opts=shuf([s.rating,...pk([0,1,2,3,4,5],3,s.rating)]).slice(0,4);
    return {kind,q:`What is the venom level of ${s.name}?`,answer:s.rating,options:opts.map(r=>labels[r]),values:opts,explanation:`${s.name} is rated ${s.rating}/5 (${s.ratingLabel}) — ${s.status}.`,tag};
  }
  if(kind==='country'){
    const c=(s.countries||[])[0]||'Unknown';
    const others=shuf([...new Set(SNAKES.flatMap(x=>x.countries||[]))].filter(x=>!(s.countries||[]).includes(x))).slice(0,3);
    return {kind,q:`Where does ${s.name} live? (pick one country)`,answer:c,options:shuf([c,...others]),explanation:`${s.name} is found in ${(s.countries||[]).join(', ')||'unknown range'} (broad range).`,tag};
  }
  if(kind==='diet'){
    const diets=[...new Set(SNAKES.map(x=>x.diet))];
    const opts=shuf([s.diet,...pk(diets,3,s.diet)]).slice(0,4);
    return {kind,q:`What does ${s.name} eat?`,answer:s.diet,options:opts,explanation:`${s.name} eats ${s.diet}.`,tag};
  }
  if(kind==='family'){
    const fams=[...new Set(SNAKES.map(x=>x.family))];
    const opts=shuf([s.family,...pk(fams,3,s.family)]).slice(0,4);
    return {kind,q:`Which family does ${s.name} belong to?`,answer:s.family,options:opts,explanation:`${s.name} belongs to the ${s.family} family.`,tag};
  }
  if(kind==='habitat'){
    const habs=[...new Set(SNAKES.map(x=>x.habitat))];
    const opts=shuf([s.habitat,...pk(habs,3,s.habitat)]).slice(0,4);
    return {kind,q:`Where does ${s.name} live?`,answer:s.habitat,options:opts,explanation:`${s.name} lives in ${s.habitat}.`,tag};
  }
  if(kind==='conservation'){
    const cons=[...new Set(SNAKES.map(x=>x.conservation))];
    const opts=shuf([s.conservation,...pk(cons,3,s.conservation)]).slice(0,4);
    return {kind,q:`What is the conservation status of ${s.name}?`,answer:s.conservation,options:opts,explanation:`${s.name} is listed as ${s.conservation}.`,tag};
  }
  if(kind==='length'){
    const lens=[...new Set(SNAKES.map(x=>x.length))];
    const opts=shuf([s.length,...pk(lens,3,s.length)]).slice(0,4);
    return {kind,q:`How long does ${s.name} typically grow?`,answer:s.length,options:opts,explanation:`${s.name} typically grows to ${s.length}.`,tag};
  }
  const ans=s.rating>0?'True':'False';
  return {kind,q:`True or false: ${s.name} is venomous.`,answer:ans,options:['True','False'],explanation:`${s.name} is ${s.rating>0?'venomous ('+s.ratingLabel+')':'non-venomous'}.`,tag};
}
function buildQuiz(diff,daily){
  const cfg=QUIZ_DIFFS[diff]||QUIZ_DIFFS.mixed;
  const rng=daily?mulberry32(Number(localDateKey().replace(/-/g,''))):null;
  // Sample species WITHOUT replacement: one shuffled pool, each species
  // used at most once per quiz (photo targets excluded via usedIds too).
  const pool=rng?seededShuffle(SNAKES,rng):shuffle([...SNAKES]);
  const usedIds=new Set();
  const qs=[];
  let poolIdx=0;
  for(let k=0;k<cfg.count;k++){
    while(poolIdx<pool.length&&usedIds.has(pool[poolIdx].id))poolIdx++;
    const s=pool[poolIdx%pool.length];poolIdx++;
    const q=quizQuestion(cfg.kinds[k%cfg.kinds.length],s,rng,diff==='expert',usedIds);
    usedIds.add(q.speciesId||s.id);
    qs.push(q);
  }
  return qs;
}
// Map a server question payload (start_quiz_session) onto the local
// question shape. The server never sends the correct answer — correctness
// comes from submit_quiz_answer per question. Options carry both a display
// label and the raw value the server expects back (species id, rating
// number, country name, 'True'/'False', ...). The explanation is built
// from the local species record (same wording as the practice questions).
function serverQuestionExplanation(sq,s){
  if(!s)return 'The correct answer was revealed by the server after you answered.';
  if(sq.kind==='photo')return s.name+' ('+s.scientific+') — '+s.family+' family.';
  if(sq.kind==='venom')return s.name+' is rated '+s.rating+'/5 ('+s.ratingLabel+') — '+s.status+'.';
  if(sq.kind==='country')return s.name+' is found in '+(s.countries||[]).join(', ')+' (broad range).';
  if(sq.kind==='diet')return s.name+' eats '+s.diet+'.';
  if(sq.kind==='family')return s.name+' belongs to the '+s.family+' family.';
  if(sq.kind==='habitat')return s.name+' lives in '+s.habitat+'.';
  if(sq.kind==='conservation')return s.name+' is listed as '+s.conservation+'.';
  if(sq.kind==='length')return s.name+' typically grows to '+s.length+'.';
  if(sq.kind==='truefalse')return s.name+' is '+(s.rating>0?'venomous ('+s.ratingLabel+')':'non-venomous')+'.';
  return '';
}
function mapServerQuestions(serverQs){
  return (serverQs||[]).map(sq=>{
    const s=SNAKES.find(x=>x.id===sq.species_id)||null;
    const opts=Array.isArray(sq.options)?sq.options:[];
    return {kind:sq.kind,q:sq.question_text,img:(sq.kind==='photo'&&sq.image_url)?hiRes(sq.image_url):null,answer:null,options:opts.map(o=>o.label),values:opts.map(o=>o.value),explanation:serverQuestionExplanation(sq,s),tag:s?(/cobra/i.test(s.name)||/cobra/i.test(s.category)?'cobra':null):null,speciesId:sq.species_id,serverIndex:sq.index};
  });
}
// Shown when a verified (competitive) quiz cannot start: Supabase not
// configured, not signed in, or the server rejected the start (rate limit,
// suspended account, ...). The server's own reason is shown, never hidden,
// and the user is offered practice instead — a practice score is never
// presented as verified.
function showQuizUnavailable(reason){
  const root=$('quizContent');
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Verified quiz unavailable</h2><p>${esc(reason)}</p><p>Practice mode works offline — no signup needed, and your best scores and badges are saved in this browser. A practice score is never shown as verified.</p><div class="quiz-actions"><button class="btn btn-primary" id="quizPracticeInstead" type="button">Play practice instead</button><button class="btn btn-outline" id="quizUnavailableClose" type="button">Close</button></div></div>`;
  announce('Verified quiz unavailable. '+reason);
  $('quizPracticeInstead').addEventListener('click',()=>startQuiz(quiz.diff||'mixed',quiz.daily,'practice'));
  $('quizUnavailableClose').addEventListener('click',()=>{quiz.run++;closeDialogEl('quizDialog');});
  showDialog('quizDialog');
}
async function startCompetitiveQuiz(diff){
  if(!Sync||!Sync.isConfigured()||!syncUserId){
    showQuizUnavailable('Verified submissions are unavailable — sign in and connect Supabase to play a competitive (verified) quiz.');
    return;
  }
  const root=$('quizContent');
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Starting your verified quiz…</h2><p>Questions are coming from the server — your score will be calculated there, not in this browser.</p></div>`;
  showDialog('quizDialog');
  const runAtStart=quiz.run;
  let res;
  try{res=await Sync.startQuizSession(diff);}catch(e){res={ok:false,error:(e&&e.message)||'Could not start the quiz session.'};}
  if(runAtStart!==quiz.run)return; // user closed the dialog while starting — do not reopen it
  if(!res||!res.ok){
    showQuizUnavailable((res&&res.error)||'Could not start the quiz session.');
    return;
  }
  quiz.run++;quiz.diff=diff;quiz.daily=false;quiz.mode='competitive';quiz.sessionId=res.sessionId;quiz.verified=false;quiz.verifyError=null;
  quiz.qs=mapServerQuestions(res.questions);quiz.i=0;quiz.score=0;quiz.skipped=0;quiz.answers=[];
  showQuizQ();
}
function setQuizDiffActive(id){document.querySelectorAll('.quiz-diff').forEach(b=>{const on=b.id===id;b.classList.toggle('btn-primary',on);b.classList.toggle('btn-outline',!on);b.setAttribute('aria-pressed',String(on));});}
function startQuiz(diff,daily,mode){
  const chosenMode=(daily?'practice':(mode||quizMode||'practice'));
  if(chosenMode==='competitive'){startCompetitiveQuiz(diff||'mixed');return;}
  quiz.run++;quiz.diff=diff||'mixed';quiz.daily=!!daily;quiz.mode='practice';quiz.sessionId=null;quiz.verified=false;quiz.verifyError=null;
  quiz.qs=buildQuiz(quiz.diff,quiz.daily);quiz.i=0;quiz.score=0;quiz.skipped=0;quiz.answers=[];showQuizQ();showDialog('quizDialog');
}
function showQuizQ(){
  const root=$('quizContent');const q=quiz.qs[quiz.i];
  if(!q){finishQuiz(root);return;}
  const total=quiz.qs.length;
  const modeLabel=quiz.mode==='competitive'?' · Competitive · Verified':' · Practice — not a verified result';
  root.innerHTML=`<div class="detail-info"><span class="detail-status">Question ${quiz.i+1} / ${total} · ${QUIZ_DIFFS[quiz.diff].label}${quiz.daily?' · Daily challenge':''} · Score ${quiz.score}${modeLabel}</span>${quiz.mode==='competitive'?'':`<p class="small-note scope-note" data-scope="quiz" data-i18n="dynamic.scope.quiz">${SCOPE_TEXT.quiz}</p>`}<h2 id="quizTitle">${esc(q.q)}</h2>${q.img?`<div class="quiz-photo-wrap"><div class="quiz-photo-loading" role="status"><span class="quiz-spinner" aria-hidden="true"></span>Loading photo…</div><img class="quiz-photo" src="${esc(safeExternalUrl(q.img))}" alt="Mystery snake" loading="eager" fetchpriority="high" decoding="async"></div>`:''}<div class="quiz-options">${q.options.map((o,idx)=>`<button class="btn btn-outline quiz-option" type="button" data-idx="${idx}"${q.img?' disabled':''}>${esc(o)}</button>`).join('')}</div><p class="quiz-feedback" id="quizFeedback"></p><p class="quiz-explain" id="quizExplain" hidden></p></div>`;
  if(q.img){const img=root.querySelector('.quiz-photo');let photoSettled=false;const ready=()=>{if(photoSettled)return;photoSettled=true;const l=root.querySelector('.quiz-photo-loading');if(l)l.remove();root.querySelectorAll('.quiz-option').forEach(b=>{if(!b.classList.contains('correct')&&!b.classList.contains('wrong'))b.disabled=false;});};const photoFailed=()=>{if(photoSettled)return;photoSettled=true;const wrap=root.querySelector('.quiz-photo-wrap');if(wrap){wrap.innerHTML='<div class="quiz-photo-unavailable" role="status"><b>Photo unavailable.</b><span>This question cannot be answered fairly without the photograph, so it will not be scored.</span></div>';}root.querySelectorAll('.quiz-option').forEach(b=>{b.disabled=true;});const fb=$('quizFeedback');if(fb){fb.textContent=quiz.mode==='competitive'?'Photo unavailable — this verified question cannot be swapped safely. Close the quiz and try again when the photo loads.':'Photo unavailable — skip this question without penalty.';fb.className='quiz-feedback bad';}const ex=$('quizExplain');if(ex&&quiz.mode!=='competitive'){ex.hidden=false;ex.innerHTML='<button class="btn btn-primary btn-small" id="quizSkipPhoto" type="button">Skip question</button>';const skip=$('quizSkipPhoto');if(skip)skip.addEventListener('click',()=>{quiz.skipped++;quiz.i++;showQuizQ();});}announce('Photo unavailable. '+(quiz.mode==='competitive'?'This verified question cannot be swapped safely.':'Skip this question without penalty.'));};if(img.complete&&img.naturalWidth>0)ready();else if(img.complete&&img.naturalWidth===0)photoFailed();else{img.addEventListener('load',ready);img.addEventListener('error',photoFailed);const runAtShow=quiz.run;setTimeout(()=>{if(runAtShow===quiz.run&&!photoSettled){if(img.complete&&img.naturalWidth>0)ready();else photoFailed();}},6000);}}
  const nextQ=quiz.qs[quiz.i+1];if(nextQ&&nextQ.img){const pre=new Image();pre.src=nextQ.img;}
  announce('Question '+(quiz.i+1)+' of '+total+': '+q.q);
  root.querySelectorAll('.quiz-option').forEach(btn=>btn.addEventListener('click',()=>{
    const idx=parseInt(btn.dataset.idx,10);
    if(quiz.mode==='competitive'){answerServerQuestion(idx);return;}
    const chosen=q.values?q.values[idx]:q.options[idx];
    const correct=chosen===q.answer;
    if(correct)quiz.score++;
    quiz.answers.push({kind:q.kind,correct,tag:q.tag});
    const fb=$('quizFeedback');
    const answerIdx=q.values?q.values.indexOf(q.answer):q.options.indexOf(q.answer);const answerLabel=answerIdx>=0?q.options[answerIdx]:q.answer;fb.textContent=correct?'✓ Correct!':'✗ Not quite — the answer was: '+answerLabel;
    fb.className='quiz-feedback '+(correct?'good':'bad');announce(fb.textContent);
    const ex=$('quizExplain');ex.textContent=q.explanation||'';ex.hidden=!q.explanation;
    root.querySelectorAll('.quiz-option').forEach(b=>{b.disabled=true;const v=q.values?q.values[parseInt(b.dataset.idx,10)]:q.options[parseInt(b.dataset.idx,10)];if(v===q.answer)b.classList.add('correct');else if(parseInt(b.dataset.idx,10)===idx)b.classList.add('wrong');});
    const run=quiz.run;setTimeout(()=>{if(run!==quiz.run)return;quiz.i++;showQuizQ();},2000);
  }));
}
// Competitive answer: the server checks the answer and returns correct /
// incorrect (+ the correct answer, revealed only after the question is
// spent). The running score counts server-confirmed correct answers; the
// FINAL score always comes from complete_quiz_session at the end.
// On a failed submit the options are re-enabled so the user can retry —
// except "question already answered" (replay prevented): the answer was
// recorded server-side but the confirmation was lost, so the run advances
// and the final server score still counts it.
function labelForServerValue(q,value){
  if(!q.values)return String(value);
  const i=q.values.findIndex(v=>String(v)===String(value));
  return i>=0?q.options[i]:String(value);
}
async function answerServerQuestion(idx){
  const q=quiz.qs[quiz.i];const run=quiz.run;
  const chosen=q.values?q.values[idx]:q.options[idx];
  const root=$('quizContent');
  root.querySelectorAll('.quiz-option').forEach(b=>b.disabled=true);
  const fb=$('quizFeedback');fb.textContent='Checking with the server…';fb.className='quiz-feedback';
  const ex=$('quizExplain');ex.hidden=true;
  let res;
  try{res=await Sync.submitQuizAnswer(quiz.sessionId,quiz.i,chosen);}catch(e){res={ok:false,error:(e&&e.message)||'Could not submit the answer.'};}
  if(run!==quiz.run)return;
  if(!res||!res.ok){
    const msg=(res&&res.error)||'Could not submit the answer.';
    if(/already answered/i.test(msg)){
      quiz.answers.push({kind:q.kind,correct:null,tag:q.tag});
      fb.textContent='Your answer was already recorded — moving on. The final score is calculated by the server.';
      fb.className='quiz-feedback';announce(fb.textContent);
      const run2=quiz.run;setTimeout(()=>{if(run2!==quiz.run)return;quiz.i++;showQuizQ();},2600);
      return;
    }
    fb.textContent='Could not submit this answer: '+msg+' — try again.';
    fb.className='quiz-feedback bad';announce(fb.textContent);
    root.querySelectorAll('.quiz-option').forEach(b=>b.disabled=false);
    return;
  }
  const correct=res.correct===true;
  if(correct)quiz.score++;
  quiz.answers.push({kind:q.kind,correct,tag:q.tag});
  fb.textContent=correct?'✓ Correct!':'✗ Not quite — the answer was: '+labelForServerValue(q,res.correctAnswer);
  fb.className='quiz-feedback '+(correct?'good':'bad');announce(fb.textContent);
  ex.textContent=q.explanation||'';ex.hidden=!q.explanation;
  root.querySelectorAll('.quiz-option').forEach(b=>{const bi=parseInt(b.dataset.idx,10);const v=q.values?q.values[bi]:q.options[bi];if(String(v)===String(res.correctAnswer))b.classList.add('correct');else if(bi===idx)b.classList.add('wrong');});
  const run3=quiz.run;setTimeout(()=>{if(run3!==quiz.run)return;quiz.i++;showQuizQ();},2000);
}
function computeStreak(days){
  const set=new Set(Array.isArray(days)?days:[]);let streak=0;const cur=new Date();
  if(!set.has(localDateKey(cur)))cur.setDate(cur.getDate()-1);
  while(set.has(localDateKey(cur))){streak++;cur.setDate(cur.getDate()-1);}
  return streak;
}
const QUIZ_BADGES=[
  {id:'first-quiz',icon:'🐍',name:'First Slither',desc:'Complete your first quiz'},
  {id:'perfect',icon:'💯',name:'Perfect Score',desc:'Score 100% in a quiz'},
  {id:'sharpshooter',icon:'🎯',name:'Sharpshooter',desc:'Score 80%+ on Expert'},
  {id:'daily',icon:'📅',name:'Daily Challenger',desc:'Complete a daily challenge'},
  {id:'streak-3',icon:'🔥',name:'3-Day Streak',desc:'Play 3 days in a row'},
  {id:'scholar',icon:'📚',name:'Scholar',desc:'Answer 50 questions'},
  {id:'cobra-fan',icon:'👑',name:'Cobra Charmer',desc:'Answer 5 cobra questions correctly'}
];
// Quiz cloud write-through: practice history/stats go to user_preferences
// (exact JSON round-trip). Competitive runs NEVER submit a score here —
// their score is calculated by the server in a trusted session (see
// startQuizSession / submitQuizAnswer / completeQuizSession in
// supabase/sync.js); the old client-score submit_quiz_result RPC is
// disabled server-side. A failed prefs write never loses the local run.
function syncQuizToCloud(hist,stats){
  if(!Sync||!Sync.isConfigured()||!syncUserId)return;
  // Route the write-through through the MERGE (syncQuizPrefs), never a
  // blind saveQuizPrefs overwrite: a stale local copy (another device
  // played since, history capped at 20) must not shrink the cloud
  // totals. The merged result is written back locally so this device
  // adopts the larger totals too — unless a newer run or an account
  // switch landed while the merge was in flight.
  const uid=syncUserId;
  const sentHist=JSON.stringify(hist||[]),sentStats=JSON.stringify(stats||{});
  try{
    var p=Sync.syncQuizPrefs(uid,hist,stats);
    if(p&&typeof p.then==='function')p.then(function(r){
      if(!r||!r.ok||syncUserId!==uid)return;
      if(JSON.stringify(storeParse(LKEY('snake-menia-quiz-history'),[]))!==sentHist)return;
      if(JSON.stringify(storeParse(LKEY('snake-menia-quiz-stats'),{}))!==sentStats)return;
      storeSet(LKEY('snake-menia-quiz-history'),JSON.stringify(r.history));
      storeSet(LKEY('snake-menia-quiz-stats'),JSON.stringify(r.stats));
      renderQuizMeta();
    }).catch(function(){});
  }catch(e){/* local quiz history is the fallback */}
}
// Shared local bookkeeping for a finished run (both modes): history (cap
// 20), best score per difficulty, stats + local badges. The score passed
// in is the server-calculated score for a verified competitive run, or the
// local count otherwise. History entries carry verified/mode so the UI can
// label them honestly.
// Stored/cloud stats may be partial or wrongly typed (old shape, hand-edited,
// another device): coerce to a known shape before any .includes/+= touches it.
function normalizeQuizStats(raw){
  const o=(raw&&typeof raw==='object'&&!Array.isArray(raw))?raw:{};
  const num=v=>{const n=Math.floor(Number(v));return Number.isFinite(n)&&n>0?n:0;};
  const days=Array.isArray(o.days)?[...new Set(o.days.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)))]:[];
  const badges=Array.isArray(o.badges)?[...new Set(o.badges.filter(b=>typeof b==='string'))]:[];
  return {totalQ:num(o.totalQ),correctQ:num(o.correctQ),cobraCorrect:num(o.cobraCorrect),days,badges};
}
function recordQuizRun(total,today,score,verified){
  const hist=storeParse(LKEY('snake-menia-quiz-history'),[]).filter(h=>h&&typeof h==='object');
  hist.unshift({date:today,diff:quiz.diff,daily:quiz.daily,score:score,total,verified:!!verified,mode:quiz.mode});
  storeSet(LKEY('snake-menia-quiz-history'),JSON.stringify(hist.slice(0,20)));
  const bk=LKEY('snake-menia-quiz-best-'+quiz.diff);
  const best=parseInt(storeGet(bk)||'0',10)||0;
  const nb=Math.max(best,score);
  storeSet(bk,String(nb));
  if(quiz.diff==='mixed'){const obk=LKEY('snake-menia-quiz-best');const ob=parseInt(storeGet(obk)||'0',10)||0;storeSet(obk,String(Math.max(ob,score)));}
  const stats=normalizeQuizStats(storeParse(LKEY('snake-menia-quiz-stats'),{}));
  stats.totalQ+=total;stats.correctQ+=score;
  quiz.answers.forEach(a=>{if(a.correct&&a.tag==='cobra')stats.cobraCorrect++;});
  if(!stats.days.includes(today))stats.days.push(today);
  const earned=[];
  const award=(id)=>{if(!stats.badges.includes(id)){stats.badges.push(id);earned.push(id);}};
  award('first-quiz');
  if(total>0&&score===total&&!(quiz.skipped>0))award('perfect');
  if(quiz.diff==='expert'&&total>0&&score/total>=0.8)award('sharpshooter');
  if(quiz.daily)award('daily');
  if(computeStreak(stats.days)>=3)award('streak-3');
  if(stats.totalQ>=50)award('scholar');
  if(stats.cobraCorrect>=5)award('cobra-fan');
  storeSet(LKEY('snake-menia-quiz-stats'),JSON.stringify(stats));
  return {hist:hist.slice(0,20),stats,earned,nb};
}
function renderQuizFinish(root,total,score,rec,modeLine){
  syncQuizToCloud(rec.hist,rec.stats);
  renderQuizMeta();
  const bestEl=$('quizBest');if(bestEl)bestEl.textContent='Best ('+QUIZ_DIFFS[quiz.diff].label+'): '+rec.nb+'/'+total;
  const badgeNames=rec.earned.map(id=>{const b=QUIZ_BADGES.find(x=>x.id===id);return b?b.name:null;}).filter(Boolean);
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Quiz finished!</h2><p class="quiz-score">You scored <b>${score} / ${total}</b> (${QUIZ_DIFFS[quiz.diff].label}${quiz.daily?' · Daily challenge':''})</p>${modeLine}<p>${total>0&&score===total&&!(quiz.skipped>0)?'Perfect! You know your snakes.':total>0&&score/total>=0.6?'Great job — almost a snake expert!':'Good try — explore the collection and play again!'}</p>${badgeNames.length?`<p class="quiz-badges-earned">🏅 New badge${badgeNames.length>1?'s':''}: <b>${esc(badgeNames.join(', '))}</b></p>`:''}<div class="quiz-actions"><button class="btn btn-primary" id="quizAgain" type="button">Play again</button><button class="btn btn-outline" id="quizClose2" type="button">Close</button></div></div>`;
  announce('Quiz finished. You scored '+score+' out of '+total+'.');
  $('quizAgain').addEventListener('click',()=>startQuiz(quiz.diff,quiz.daily,quiz.mode));
  $('quizClose2').addEventListener('click',()=>{quiz.run++;closeDialogEl('quizDialog');});
  if(rec.earned.length)showToast('🏅 New badge'+(rec.earned.length>1?'s':'')+': '+badgeNames.join(', '));
}
// Competitive finish: the server calculates the score from its stored
// answers. On success the SERVER score is shown and the run is marked
// verified. On failure (e.g. completed too quickly — the server requires
// >= 5s per question — or the session expired) the rejection is shown
// honestly and the run is recorded as practice only, with the local
// provisional score; nothing is ever presented as verified.
async function finishCompetitiveQuiz(root,total,today){
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Verifying your result…</h2><p>The server is calculating your score from your recorded answers.</p></div>`;
  const run=quiz.run;
  let res;
  try{res=await Sync.completeQuizSession(quiz.sessionId);}catch(e){res={ok:false,error:(e&&e.message)||'Could not verify the result.'};}
  if(run!==quiz.run)return;
  if(res&&res.ok){
    quiz.verified=true;quiz.verifyError=null;
    const rec=recordQuizRun(total,today,res.score,true);
    renderQuizFinish(root,total,res.score,rec,'<p class="quiz-mode-note">✓ Verified — your score was calculated by the server and recorded on the leaderboard.</p>');
  }else{
    quiz.verified=false;quiz.verifyError=(res&&res.error)||'Could not verify the result.';
    const rec=recordQuizRun(total,today,quiz.score,false);
    renderQuizFinish(root,total,quiz.score,rec,'<p class="quiz-mode-note">⚠ Not verified: '+esc(quiz.verifyError)+' — this run is recorded as practice only.</p>');
  }
}
function finishQuiz(root){
  const total=Math.max(0,quiz.qs.length-(quiz.skipped||0));
  const today=localDateKey();
  if(quiz.mode==='competitive'&&quiz.sessionId){finishCompetitiveQuiz(root,total,today);return;}
  const rec=recordQuizRun(total,today,quiz.score,false);
  renderQuizFinish(root,total,quiz.score,rec,'<p class="quiz-mode-note">Practice — not a verified result. Your best scores and badges are saved in this browser.</p>');
}
function renderQuizMeta(){
  const badgesEl=$('quizBadges');const histEl=$('quizHistory');
  const stats=normalizeQuizStats(storeParse(LKEY('snake-menia-quiz-stats'),{}));
  if(badgesEl){
    badgesEl.replaceChildren();
    QUIZ_BADGES.forEach(b=>{
      const got=stats.badges.includes(b.id);
      const chip=el('span','badge-chip'+(got?' earned':''),`${b.icon} ${b.name}`);
      chip.title=b.desc+(got?' — earned':' — not earned yet');
      badgesEl.append(chip);
    });
  }
  if(histEl){
    const hist=storeParse(LKEY('snake-menia-quiz-history'),[]).filter(h=>h&&typeof h==='object'&&typeof h.date==='string').slice(0,5);
    histEl.replaceChildren();
    if(!hist.length){histEl.append(el('li','quiz-history-empty','No quizzes yet — your results will show up here.'));return;}
    hist.forEach(h=>{
      histEl.append(el('li','quiz-history-item',`${h.date} · ${((QUIZ_DIFFS[h.diff]||{}).label)||h.diff}${h.daily?' · Daily':''} — ${h.score}/${h.total}${h.verified?' · ✓ Verified':''}`));
    });
  }
}

// --- Toast ---
let toastTimer=null;
function showToast(msg){const elx=$('toast');if(!elx)return;elx.textContent=msg;elx.hidden=false;elx.classList.add('show');announce(msg);clearTimeout(toastTimer);toastTimer=setTimeout(()=>{elx.classList.remove('show');elx.hidden=true;},2600);}
async function shareSpecies(){const url=location.href;try{await navigator.clipboard.writeText(url);showToast('Link copied — share it anywhere');}catch(e){const ta=document.createElement('textarea');ta.value=url;document.body.append(ta);ta.select();try{document.execCommand('copy');showToast('Link copied — share it anywhere');}catch(_){showToast('Copy this link: '+url);}ta.remove();}}
// --- Search autocomplete ---
let suggestIdx=-1;let _suggestToken=0;
function closeSuggest(){_suggestToken++;const box=$('searchSuggest');if(!box)return;box.hidden=true;box.replaceChildren();suggestIdx=-1;}
function renderSuggest(q){const box=$('searchSuggest');if(!box)return;const _tok=++_suggestToken;const query=(q||'').trim().toLowerCase();if(query.length<2){closeSuggest();return;}const hits=SNAKES.filter(s=>s.name.toLowerCase().includes(query)||s.scientific.toLowerCase().includes(query)||(s.bangla&&s.bangla.toLowerCase().includes(query))||(s.altNames||[]).some(a=>a.toLowerCase().includes(query))).slice(0,8);if(!hits.length&&!dbBrowse){closeSuggest();return;}box.replaceChildren();hits.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='suggest-item';b.setAttribute('role','option');b.innerHTML=`<b>${esc(s.name)}</b><span>${esc(s.scientific)} · ${esc(s.family)}</span>`;b.addEventListener('click',()=>{closeSuggest();openDetail(s);});box.append(b);});if(hits.length)box.hidden=false;suggestIdx=-1;
// Track C: in DB mode the local 326 may hold fewer than 8 hits — top up
// from the live database (skipping ids already shown). Stale responses
// (the query changed meanwhile) are dropped.
if(dbBrowse&&window.SnakeMeniaPagination&&hits.length<8){const _q=query;window.SnakeMeniaPagination.fetchSpeciesPage({search:_q,pageSize:8,sort:'az'}).then(res=>{if(_tok!==_suggestToken||!res.ok||$('search').value.trim().toLowerCase()!==_q)return;const seen=new Set(hits.map(s=>s.id));const extra=(res.rows||[]).filter(s=>!seen.has(s.id)).slice(0,8-hits.length);if(!extra.length)return;extra.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='suggest-item';b.setAttribute('role','option');b.innerHTML=`<b>${esc(s.name)}</b><span>${esc(s.scientific)} · ${esc(s.family)}</span>`;b.addEventListener('click',()=>{closeSuggest();openDetail(s);});box.append(b);});box.hidden=false;}).catch(()=>{});}}
// --- Collections ---
const COLLECTIONS=[
 {key:'cobras',label:'Cobras',desc:'True cobras, king cobras & spitting cobras',test:s=>/cobra/i.test(s.name)||/cobra/i.test(s.category)},
 {key:'vipers',label:'Vipers',desc:'Vipers & pit vipers',test:s=>/viper/i.test(s.category)},
 {key:'pythons',label:'Pythons',desc:'Pythons & burrowing pythons',test:s=>/python/i.test(s.category)},
 {key:'boas',label:'Boas',desc:'Boas & sand boas',test:s=>/boa/i.test(s.category)},
 {key:'sea',label:'Sea snakes',desc:'True sea snakes',test:s=>s.category==='Sea snake'},
 {key:'kraits',label:'Sea kraits',desc:'Amphibious sea kraits',test:s=>s.category==='Sea krait'},
 {key:'rattlesnakes',label:'Rattlesnakes',desc:'Rattlesnakes of the Americas',test:s=>s.category==='Rattlesnake'},
 {key:'coral',label:'Coral snakes',desc:'Coral snakes & allies',test:s=>/coral/i.test(s.name)},
 {key:'blind',label:'Blind snakes',desc:'Tiny burrowing blind & thread snakes',test:s=>/blind/i.test(s.category)||/thread/i.test(s.category)},
 {key:'nonvenomous',label:'Non-venomous (profiled)',desc:'Verified non-venomous in the 326 profiled set',test:s=>s.rating===0},
 {key:'eaters',label:'Snake-eating snakes',desc:'Snakes that eat other snakes',test:s=>/snake/i.test(s.diet||'')},
 {key:'endangered',label:'Vulnerable, Endangered & Critically Endangered',desc:'Vulnerable, Endangered & Critically Endangered species',test:s=>/Vulnerable|Endangered/.test(s.conservation||'')},
 {key:'rare',label:'Rare species',desc:'Not Least Concern — at risk or data-poor',test:s=>s.conservation!=='Least Concern'},
 {key:'bangladesh',label:'Snakes of Bangladesh',desc:'34 of 326 profiled species recorded in Bangladesh; 89 confirmed nationally (Haidar et al. 2025)',test:s=>(s.countries||[]).includes('Bangladesh')},
];
function setCollection(k){if(dbBrowse&&k!=='all')exitDbBrowse('Collections browse the curated 326 species — live-database browsing is paused for this view.');state.collection=k;state.limit=12;const chip=$('collectionChip');if(chip){chip.hidden=k==='all';if(k!=='all'){const c=COLLECTIONS.find(x=>x.key===k);if(c)$('collectionChipName').textContent=collectionText(c).label;}}renderList();}
function clearCollection(){setCollection('all');buildCollections();maybeResumeDbBrowse();}
function setHabitat(k){if(dbBrowse&&k!=='all')exitDbBrowse('Habitat cards browse the curated 326 species — live-database browsing is paused for this view.');state.habitat=k;state.limit=12;const chip=$('habitatChip');if(chip){chip.hidden=k==='all';if(k!=='all'){const h=HABITAT_GROUPS.find(x=>x.key===k);if(h)$('habitatChipName').textContent=h.label;}}buildHabitats();renderList();}
function clearHabitat(){setHabitat('all');maybeResumeDbBrowse();}
function collectionText(c){const I=window.SnakeMeniaI18n;const label=I&&I.t?I.t('dynamic.collections.'+c.key):null;const desc=I&&I.t?I.t('dynamic.collections.'+c.key+'Desc'):null;return{label:label&&label!=='dynamic.collections.'+c.key?label:c.label,desc:desc&&desc!=='dynamic.collections.'+c.key+'Desc'?desc:c.desc};}
function buildCollections(){const g=$('collectionGrid');if(!g)return;g.replaceChildren();COLLECTIONS.forEach(c=>{const n=SNAKES.filter(c.test).length;const tx=collectionText(c);const card=document.createElement('button');card.className='collection-card';card.type='button';card.setAttribute('aria-pressed',String(state.collection===c.key));card.innerHTML=`<span class="collection-count">${n}</span><span class="scope-label">of 326 profiled</span><b>${esc(tx.label)}</b><span>${esc(tx.desc)}</span>`;card.addEventListener('click',()=>{setCollection(state.collection===c.key?'all':c.key);buildCollections();document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});}
// --- Taxonomy explorer ---
function buildTaxonomy(){const g=$('taxonomyGrid');if(!g)return;const fams=[...new Set(SNAKES.map(s=>s.family))].sort();g.replaceChildren();fams.forEach(f=>{const list=SNAKES.filter(s=>s.family===f);const ven=list.filter(s=>s.rating>0).length;const card=document.createElement('button');card.className='taxonomy-card';card.type='button';card.innerHTML=`<b>${esc(f)}</b><span>${esc(tr('dynamic.scope.taxonomyCard','{count} of 326 profiled species · {venomous} venomous (profiled)',{count:fmtN(list.length),venomous:fmtN(ven)}))}</span>`;card.addEventListener('click',()=>{$('familyFilter').value=f;$('familyFilter').dispatchEvent(new Event('change'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});renderGenus('');}
function renderGenus(q){const list=$('genusList');if(!list)return;const query=(q||'').trim().toLowerCase();const genera={};SNAKES.forEach(s=>{const g=s.scientific.split(' ')[0];genera[g]=(genera[g]||0)+1;});const rows=Object.entries(genera).filter(([g])=>!query||g.toLowerCase().includes(query)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,24);list.replaceChildren();if(!rows.length){list.append(el('li','genus-empty','No genus matches that search.'));return;}rows.forEach(([g,n])=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='genus-item';b.innerHTML=`<i>${esc(g)}</i><span>${n} profiled species</span>`;b.addEventListener('click',()=>{$('search').value=g;$('search').dispatchEvent(new Event('input'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});li.append(b);list.append(li);});}
// --- World atlas (Leaflet; approximate country centres only) ---
const COUNTRY_GEO={'Afghanistan':[33,65],'Algeria':[28,3],'Angola':[-12,18],'Argentina':[-34,-64],'Armenia':[40,45],'Australia':[-25,133],'Bahamas':[24,-78],'Bangladesh':[24,90],'Belize':[17,-89],'Bhutan':[27,90],'Bolivia':[-17,-64],'Botswana':[-22,24],'Brazil':[-10,-55],'Brunei':[4,115],'Cambodia':[13,105],'Cameroon':[6,12],'Canada':[56,-106],'Chile':[-33,-71],'China':[35,105],'Colombia':[4,-74],'Costa Rica':[10,-84],'Cuba':[21,-79],'DR Congo':[-2,23],'Dominican Republic':[19,-71],'Ecuador':[-1,-78],'Egypt':[26,30],'Ethiopia':[9,39],'France':[46,2],'French Guiana':[4,-53],'Georgia':[42,44],'Germany':[51,10],'Ghana':[8,-1],'Greece':[39,22],'Guatemala':[15,-90],'Guyana':[5,-59],'Honduras':[15,-87],'India':[21,78],'Indonesia':[-2,118],'Iran':[32,54],'Israel':[31,35],'Italy':[43,12],'Jamaica':[18,-77],'Japan':[36,138],'Jordan':[31,36],'Kazakhstan':[48,68],'Kenya':[0,38],'Kyrgyzstan':[41,75],'Laos':[18,104],'Libya':[25,17],'Madagascar':[-19,47],'Malaysia':[4,102],'Mexico':[23,-102],'Mongolia':[46,105],'Morocco':[32,-6],'Mozambique':[-19,35],'Myanmar':[22,96],'Namibia':[-22,17],'Nepal':[28,84],'New Caledonia':[-22,166],'New Zealand':[-41,174],'Nicaragua':[13,-85],'Nigeria':[10,8],'Oman':[21,57],'Pakistan':[30,70],'Palestine':[32,35],'Panama':[9,-80],'Papua New Guinea':[-6,147],'Paraguay':[-23,-58],'Peru':[-10,-76],'Philippines':[13,122],'Portugal':[39,-8],'Puerto Rico':[18,-66],'Russia':[60,100],'Saudi Arabia':[24,45],'Singapore':[1,104],'South Africa':[-29,25],'South Korea':[36,128],'Spain':[40,-4],'Sri Lanka':[7,81],'Suriname':[4,-56],'Taiwan':[24,121],'Tajikistan':[39,71],'Tanzania':[-6,35],'Thailand':[16,101],'Timor-Leste':[-9,126],'Tunisia':[34,9],'Turkey':[39,35],'Turkmenistan':[39,59],'Uganda':[1,32],'United Arab Emirates':[24,54],'United Kingdom':[54,-2],'United States':[39,-98],'Uruguay':[-33,-56],'Uzbekistan':[41,64],'Venezuela':[7,-66],'Vietnam':[14,108],'Yemen':[15,48],'Zambia':[-14,28],'Zimbabwe':[-19,30]};
let atlasApi=null;let atlasLoadPromise=null;let atlasVenom='all';let atlasContinent='all';let atlasDataset='profiled';let atlasChecklistTotal=4245;let checklistDirStats=null;
const COUNTRY_CONTINENTS={'Afghanistan':['Asia'],'Algeria':['Africa'],'Angola':['Africa'],'Argentina':['South America'],'Armenia':['Asia'],'Australia':['Oceania'],'Bahamas':['North America'],'Bangladesh':['Asia'],'Belize':['North America'],'Bhutan':['Asia'],'Bolivia':['South America'],'Botswana':['Africa'],'Brazil':['South America'],'Brunei':['Asia'],'Cambodia':['Asia'],'Cameroon':['Africa'],'Canada':['North America'],'Chile':['South America'],'China':['Asia'],'Colombia':['South America'],'Costa Rica':['North America'],'Cuba':['North America'],'DR Congo':['Africa'],'Dominican Republic':['North America'],'Ecuador':['South America'],'Egypt':['Africa','Asia'],'Ethiopia':['Africa'],'France':['Europe'],'French Guiana':['South America'],'Georgia':['Asia','Europe'],'Germany':['Europe'],'Ghana':['Africa'],'Greece':['Europe'],'Guatemala':['North America'],'Guyana':['South America'],'Honduras':['North America'],'India':['Asia'],'Indonesia':['Asia','Oceania'],'Iran':['Asia'],'Israel':['Asia'],'Italy':['Europe'],'Jamaica':['North America'],'Japan':['Asia'],'Jordan':['Asia'],'Kazakhstan':['Asia','Europe'],'Kenya':['Africa'],'Kyrgyzstan':['Asia'],'Laos':['Asia'],'Libya':['Africa'],'Madagascar':['Africa'],'Malaysia':['Asia'],'Mexico':['North America'],'Mongolia':['Asia'],'Morocco':['Africa'],'Mozambique':['Africa'],'Myanmar':['Asia'],'Namibia':['Africa'],'Nepal':['Asia'],'New Caledonia':['Oceania'],'New Zealand':['Oceania'],'Nicaragua':['North America'],'Nigeria':['Africa'],'Oman':['Asia'],'Pakistan':['Asia'],'Palestine':['Asia'],'Panama':['North America'],'Papua New Guinea':['Oceania'],'Paraguay':['South America'],'Peru':['South America'],'Philippines':['Asia'],'Portugal':['Europe'],'Puerto Rico':['North America'],'Russia':['Europe','Asia'],'Saudi Arabia':['Asia'],'Singapore':['Asia'],'South Africa':['Africa'],'South Korea':['Asia'],'Spain':['Europe'],'Sri Lanka':['Asia'],'Suriname':['South America'],'Taiwan':['Asia'],'Tajikistan':['Asia'],'Tanzania':['Africa'],'Thailand':['Asia'],'Timor-Leste':['Asia'],'Tunisia':['Africa'],'Turkey':['Asia','Europe'],'Turkmenistan':['Asia'],'Uganda':['Africa'],'United Arab Emirates':['Asia'],'United Kingdom':['Europe'],'United States':['North America'],'Uruguay':['South America'],'Uzbekistan':['Asia'],'Venezuela':['South America'],'Vietnam':['Asia'],'Yemen':['Asia'],'Zambia':['Africa'],'Zimbabwe':['Africa']};
function countryContinents(name){return new Set(COUNTRY_CONTINENTS[name]||[]);}
function loadAtlas(){if(atlasApi)return Promise.resolve(atlasApi);if(!atlasLoadPromise){const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('Atlas load timed out')),12000));atlasLoadPromise=Promise.race([import('./js/atlas.js?v=45').then(m=>m.initAtlas({$,esc,announce,flagImg,countryStats,selectCountry,COUNTRY_GEO,COUNTRY_CODES,COUNTRY_CONTINENTS,SNAKES,venom:atlasVenom,continent:atlasContinent,onContinentChange:(c)=>{atlasContinent=c;renderCountryDir(($('countryDirSearch')||{}).value||'');},getChecklistStats:async()=>{const P=dbPagination();if(!P||!P.fetchAtlasChecklist)return{ok:false,reason:'Live database unavailable'};const r=await P.fetchAtlasChecklist();if(!r.ok)return r;const byName={};Object.values(r.countries).forEach(c=>{byName[c.name]={total:c.total,ven:c.venomous,mild:c.mild,non:c.non,end:c.atRisk,unknown:c.unknown,inferred:c.inferred,noPhoto:c.noPhoto,code:c.code,continent:c.continent};if(c.code)COUNTRY_CODES[c.name]=c.code;});checklistDirStats=byName;return{ok:true,totalSpecies:r.totalSpecies,byName};}})).then(a=>{atlasApi=a;return a;}),timeout]).catch(e=>{atlasLoadPromise=null;throw e;});}return atlasLoadPromise;}
function atlasFocus(name){loadAtlas().then(a=>a.focusCountry(name)).catch(()=>{});}
function applyAtlasVenom(){if(atlasApi)atlasApi.setVenom(atlasVenom);}
function countryStats(name){const list=SNAKES.filter(s=>(s.countries||[]).includes(name));const isEnd=s=>['Critically Endangered','Endangered','Vulnerable'].includes(s.conservation);return{total:list.length,ven:list.filter(s=>s.rating>=3).length,mild:list.filter(s=>s.rating>=1&&s.rating<=2).length,non:list.filter(s=>s.rating===0).length,end:list.filter(isEnd).length,unknown:list.filter(s=>s.rating===null||s.rating===undefined).length,inferred:list.filter(s=>s.venomBasis==='family_inferred'||s.venomBasis==='genus_inferred').length,noPhoto:list.filter(s=>!s.image).length};}
function selectCountry(name){const sel=$('countryFilter');if(!sel)return;if(name&&![...sel.options].some(o=>o.value===name)){const o=document.createElement('option');o.value=name;o.textContent=name;sel.append(o);}sel.value=name;sel.dispatchEvent(new Event('change'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});}
function buildAtlas(){const elx=$('map');if(!elx)return;if(window.__SM_EAGER_SECTIONS===true||!('IntersectionObserver' in window))renderCountryDir('');elx.innerHTML='<p class="map-loading" role="status">Loading the world map…</p>';
  // Self-hosted atlas (js/atlas.js): local Leaflet + Natural Earth GeoJSON —
  // no tile server, no API key, no CDN. Lazy-load when the section nears the
  // viewport so the map never blocks first paint; the country directory
  // renders immediately and works even if the map itself never loads.
  const onFail=()=>{const m=$('map');if(m&&!m.querySelector('.leaflet-container')){m.innerHTML='<p class="map-error" role="alert">The map could not load its local files. The country directory on the right still works. <button type="button" class="btn btn-outline" id="atlasRetry">Try again</button></p>';const b=$('atlasRetry');if(b)b.addEventListener('click',()=>{m.innerHTML='<p class="map-loading" role="status">Loading the world map…</p>';loadAtlas().catch(onFail);});}};
  if(!('IntersectionObserver' in window)){loadAtlas().catch(onFail);return;}
  const io=new IntersectionObserver((es)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();renderCountryDir('');loadAtlas().catch(onFail);}}, {rootMargin:'400px'});io.observe(elx);}
function renderCountryDir(q){const list=$('countryDirList');if(!list)return;const query=(q||'').trim().toLowerCase();const scope=$('countryDirScope');const search=$('countryDirSearch');let rows;
// Directory counts follow the atlas dataset (v8.0.27): checklist mode
// lists every recorded country with its checklist count, profiled mode
// the 95 curated-set countries — the scope note always says which.
if(atlasDataset==='checklist'&&checklistDirStats){const recorded=Object.values(checklistDirStats).filter(st=>st.total>0).length;rows=Object.entries(checklistDirStats).map(([n,st])=>({n,total:st.total,continent:st.continent})).filter(r=>r.total>0&&(!query||r.n.toLowerCase().includes(query))&&(atlasContinent==='all'||r.continent===atlasContinent||countryContinents(r.n).has(atlasContinent))).sort((a,b)=>b.total-a.total||a.n.localeCompare(b.n));if(scope)scope.textContent='Counts: checklist recorded countries — '+recorded+' recorded countries (recorded in, not a verified complete range).';if(search)search.placeholder='Search '+recorded+' recorded countries...';}
else{rows=Object.keys(COUNTRY_GEO).map(n=>({n,...countryStats(n)})).filter(r=>r.total>0&&(!query||r.n.toLowerCase().includes(query))&&(atlasContinent==='all'||countryContinents(r.n).has(atlasContinent))).sort((a,b)=>b.total-a.total);if(scope)scope.textContent='Counts: 326 profiled species across 95 countries.';if(search)search.placeholder='Search 95 countries (curated set)...';}
list.replaceChildren();rows.forEach(r=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='country-dir-item';b.innerHTML=`${flagImg(r.n,'w20')} <span>${esc(r.n)}</span><b>${r.total}</b>`;b.addEventListener('click',()=>{selectCountry(r.n);atlasFocus(r.n);});li.append(b);list.append(li);});}
// --- Recently viewed ---
// getRecent() returns the validated stored ids ONLY — no SNAKES/cache
// filter. DB-only species (the 4,252 checklist) are not in the curated
// in-memory set and may not be in the page cache, so filtering here
// made recordRecent() destructively prune them from storage on the
// next view. Rendering resolves what it can synchronously and
// hydrates the misses from the DB (see renderRecent).
function getRecent(){
  const stored=storeParse(LKEY('snake-menia-recent'),[]);
  const out=[],seen=new Set();
  (Array.isArray(stored)?stored:[]).forEach(id=>{
    if(typeof id!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)||seen.has(id))return;
    seen.add(id);out.push(id);
  });
  return out.slice(0,10);
}
let lastRecentPush=0;
function recordRecent(id){let r=getRecent().filter(x=>x!==id);r.unshift(id);r=r.slice(0,10);storeSet(LKEY('snake-menia-recent'),JSON.stringify(r));renderRecent();syncRecentToCloud(r);}
function syncRecentToCloud(r){if(!Sync||!Sync.isConfigured()||!syncUserId)return;const now=Date.now();if(now-lastRecentPush<30000)return;lastRecentPush=now;try{var p=Sync.syncRecentlyViewed(syncUserId,r||getRecent());if(p&&typeof p.catch==='function')p.catch(function(){});}catch(e){/* local recents are the fallback */}}
let recentRenderToken=0;
function renderRecent(){
  const sec=$('recently'),row=$('recentRow');if(!sec||!row)return;
  const token=++recentRenderToken;
  const ids=getRecent();
  const P=window.SnakeMeniaPagination||null;
  const resolved=new Map();
  ids.forEach(id=>{
    let s=SNAKES.find(x=>x.id===id)||null;
    if(!s&&P&&typeof P.getCachedRowById==='function'){try{s=P.getCachedRowById(id)||null;}catch(e){s=null;}}
    if(s&&s.name)resolved.set(id,normalizeSpecies(s));
  });
  const paint=(pending)=>{
    const items=ids.map(id=>resolved.get(id)).filter(Boolean);
    row.replaceChildren();
    items.forEach(s=>{
      const b=document.createElement('button');b.type='button';b.className='recent-item';
      b.innerHTML=`${s.image?`<img src="${esc(safeExternalUrl(thumbUrl(s.image,330)))}" alt="" width="330" height="248" loading="lazy" decoding="async">`:''}<span>${esc(s.name)}</span>`;
      b.addEventListener('click',()=>openDetail(s));row.append(b);
    });
    // Collapsed with no vertical space until at least one species resolves.
    sec.hidden=!items.length;
    sec.classList.toggle('recent-visible',!!items.length);
    sec.classList.toggle('recent-empty',!items.length);
  };
  const misses=ids.filter(id=>!resolved.has(id));
  const canHydrate=misses.length>0&&P&&typeof P.fetchSpeciesById==='function';
  paint(canHydrate);
  if(!canHydrate)return;
  // Hydrate DB-only misses, then repaint in STORED order (paint maps
  // over ids, not completion order). The token drops a stale repaint
  // when a newer renderRecent (new view, account switch) superseded
  // this one. The section hides only if nothing resolves at all.
  Promise.all(misses.map(id=>Promise.resolve()
    .then(()=>P.fetchSpeciesById(id))
    .then(r=>{
      const s=r&&(r.species||r.row||(r.ok?null:r));
      if(s&&s.name&&(s.id===id||s.slug===id))resolved.set(id,normalizeSpecies(s));
    })
    .catch(()=>{})
  )).then(()=>{if(token===recentRenderToken)paint();});
}
// --- Snake of the Day (deterministic by date) ---
function dailySnake(){const d=new Date();const key=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();return SNAKES[key%SNAKES.length];}
function renderDaily(){const card=$('dailyCard');if(!card)return;const s=dailySnake();card.replaceChildren();const info=el('div','daily-info');const _lang=(window.SnakeMeniaI18n&&window.SnakeMeniaI18n.getLanguage&&window.SnakeMeniaI18n.getLanguage())||'en-GB';const date=new Date().toLocaleDateString(_lang,{weekday:'long',day:'numeric',month:'long',year:'numeric'});info.append(el('span','detail-status',(tr('dynamic.daily.today','Today')+' · '+date).toLocaleUpperCase(_lang)));info.append(el('h2','',s.name),el('p','scientific',s.scientific));info.insertAdjacentHTML('beforeend',ratingMarkup(s));info.append(el('p','detail-note',s.note));const b=el('button','btn btn-primary','Explore profile ↗');b.type='button';b.addEventListener('click',()=>openDetail(s));info.append(scopeNote('daily'),b);card.append(makePhoto(s),info);}
// --- Habitat explorer ---
const HABITAT_GROUPS=[
 {key:'forest',label:'Forests',desc:'Rainforests, woodlands & trees',test:s=>/forest|woodland|tree|arboreal|canopy/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'desert',label:'Deserts & dry lands',desc:'Arid, rocky & sandy places',test:s=>/desert|arid|dry|rocky|sand/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'wetland',label:'Wetlands & rivers',desc:'Marshes, rivers & lakes',test:s=>/wetland|marsh|river|lake|swamp|freshwater/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'ocean',label:'Oceans & seas',desc:'Sea snakes & sea kraits',test:s=>s.category==='Sea snake'||s.category==='Sea krait'||/ocean|sea|marine|coastal/i.test(s.habitat||'')},
 {key:'grass',label:'Grasslands & savannas',desc:'Open plains & fields',test:s=>/grass|savan|savanna|plain|field|meadow|steppe/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'mountain',label:'Mountains',desc:'Highlands & hills',test:s=>/mountain|highland|hill|alpine/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'urban',label:'Near people',desc:'Gardens, farms & cities',test:s=>/garden|urban|city|village|farm|agricultur|human/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'underground',label:'Underground',desc:'Burrowers & blind snakes',test:s=>/burrow|underground|soil|leaf litter|fossorial/i.test((s.habitat||'')+' '+(s.region||''))},
];
function buildHabitats(){const g=$('habitatGrid');if(!g)return;g.replaceChildren();HABITAT_GROUPS.forEach(h=>{const n=SNAKES.filter(h.test).length;const card=document.createElement('button');card.className='habitat-card';card.type='button';card.setAttribute('aria-pressed',String(state.habitat===h.key));card.innerHTML=`<span class="collection-count">${n}</span><span class="scope-label">of 326 profiled</span><b>${esc(h.label)}</b><span>${esc(h.desc)}</span>`;card.addEventListener('click',()=>{setHabitat(state.habitat===h.key?'all':h.key);document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});}
// --- Taxonomy tree (family > genus > species) ---
function buildTaxonomyTree(){const root=$('treeRoot');if(!root)return;root.replaceChildren();const fams=[...new Set(SNAKES.map(s=>s.family))].sort();fams.forEach(f=>{const famList=SNAKES.filter(s=>s.family===f);const det=document.createElement('details');det.className='tree-family';const sum=document.createElement('summary');const genusCount=new Set(famList.map(s=>s.scientific.split(' ')[0])).size;sum.innerHTML=`<b>${esc(f)}</b><span>${famList.length} profiled species · ${genusCount} profiled ${genusCount===1?'genus':'genera'}</span>`;det.append(sum);const genera={};famList.forEach(s=>{const g=s.scientific.split(' ')[0];(genera[g]=genera[g]||[]).push(s);});Object.entries(genera).sort((a,b)=>b[1].length-a[1].length).forEach(([g,list])=>{const gdet=document.createElement('details');gdet.className='tree-genus';const gsum=document.createElement('summary');gsum.innerHTML=`<i>${esc(g)}</i><span>${list.length} profiled species</span>`;gdet.append(gsum);const ul=document.createElement('ul');ul.className='tree-species';list.sort((a,b)=>a.name.localeCompare(b.name)).forEach(sp=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='tree-species-btn';b.textContent=sp.name;b.addEventListener('click',()=>openDetail(sp));li.append(b);ul.append(li);});gdet.append(ul);det.append(gdet);});root.append(det);});}
// --- Hash routing for species pages ---
window.addEventListener('hashchange',()=>{if(location.hash.includes('access_token=')){location.replace('auth.html'+location.hash);return;}const m=location.hash.match(/^#species\/([a-z0-9-]+)$/);if(m){const s=SNAKES.find(x=>x.slug===m[1]);if(s&&currentDetailId!==s.id)openDetail(s,true);else if(!s&&window.SnakeMeniaPagination)window.SnakeMeniaPagination.fetchSpeciesById(m[1]).then(r=>{if(r.ok&&currentDetailId!==r.species.id)openDetail(r.species,true);}).catch(()=>{});}else if(currentDetailId){closeDialogEl('detailDialog');}});
const DEFAULT_TITLE='Snake Mania Premium — 4,252 Snakes From Around the World';
$('closeDialog').addEventListener('click',()=>closeDialogEl('detailDialog'));$('detailDialog').addEventListener('close',()=>{if(location.hash.startsWith('#species/'))history.replaceState(null,'',location.pathname+location.search+'#explore');document.title=DEFAULT_TITLE;currentDetailId=null;announce('Species profile closed.');});const _cc=$('collectionChip');if(_cc)_cc.addEventListener('click',clearCollection);const _cds=$('countryDirSearch');if(_cds)_cds.addEventListener('input',()=>renderCountryDir(_cds.value));const _gs=$('genusSearch');if(_gs)_gs.addEventListener('input',()=>renderGenus(_gs.value));const _bb=$('bangladeshBtn');if(_bb)_bb.addEventListener('click',()=>{atlasFocus('Bangladesh');selectCountry('Bangladesh');});
const _acb=$('atlasChecklistBtn');if(_acb)_acb.addEventListener('click',async()=>{const on=_acb.getAttribute('aria-pressed')!=='true';_acb.disabled=true;_acb.textContent=on?tr('dynamic.atlas.loadingChecklist','Loading checklist countries…'):tr('dynamic.atlas.showingProfiled','Showing profiled…');try{const a=await loadAtlas();const r=await a.setDataset(on?'checklist':'profiled');_acb.setAttribute('aria-pressed',String(on));_acb.textContent=on?tr('dynamic.atlas.showingChecklist','Showing checklist recorded countries — tap for 326 profiled'):tr('dynamic.atlas.checklistButton','Checklist recorded countries (4,245 species)');atlasDataset=on?'checklist':'profiled';atlasChecklistTotal=r.totalSpecies;renderCountryDir(($('countryDirSearch')||{}).value||'');const scope=$('atlasScope');if(scope)scope.textContent=on?tr('dynamic.atlas.scopeChecklist','Checklist recorded countries — {total} species with a recorded country (recorded in, not a verified complete range)',{total:fmtN(r.totalSpecies)}):tr('dynamic.atlas.scopeProfiled','Showing the 326 profiled species');announce(scope?scope.textContent:'');}catch(e){atlasDataset='profiled';renderCountryDir(($('countryDirSearch')||{}).value||'');_acb.textContent=tr('dynamic.atlas.unavailable','Checklist recorded countries unavailable — Retry');showToast(tr('dynamic.atlas.loadFailed','Checklist atlas could not load — still showing the 326 profiled species.'));}finally{_acb.disabled=false;}});
const _dbr=$('dbRetry');if(_dbr)_dbr.addEventListener('click',retryDbBrowse);document.addEventListener('snakemenia:languagechange',()=>{setTotals(dbTotal||CHECKLIST_TOTALS[0]);document.querySelectorAll('[data-count]').forEach(x=>{x.textContent=fmtN(Number(x.dataset.count));});const _q=document.querySelector('.stat-qualifier');if(_q&&!_dbUnavailable)_q.textContent=renderStatQualifier();if(lazySectionBuilt('collections'))buildCollections();if(lazySectionBuilt('taxonomy'))buildTaxonomy();if(lazySectionBuilt('daily'))renderDaily();const _b=$('atlasChecklistBtn'),_s=$('atlasScope');if(_b&&!_b.disabled)_b.textContent=atlasDataset==='checklist'?tr('dynamic.atlas.showingChecklist','Showing checklist recorded countries — tap for 326 profiled'):tr('dynamic.atlas.checklistButton','Checklist recorded countries (4,245 species)');if(_s)_s.textContent=atlasDataset==='checklist'?tr('dynamic.atlas.scopeChecklist','Checklist recorded countries — {total} species with a recorded country (recorded in, not a verified complete range)',{total:fmtN(atlasChecklistTotal)}):tr('dynamic.atlas.scopeProfiled','Showing the 326 profiled species');});$('detailDialog').addEventListener('click',e=>{if(e.target===$('detailDialog'))closeDialogEl('detailDialog');});
let searchTimer=null,renderTimer=null;$('search').addEventListener('input',()=>{if(!$('search').value.trim()){clearTimeout(searchTimer);closeSuggest();}clearTimeout(renderTimer);renderTimer=setTimeout(()=>{state.limit=12;renderList();},250);clearTimeout(searchTimer);searchTimer=setTimeout(()=>renderSuggest($('search').value),150);});$('search').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();const first=$('searchSuggest')?.querySelector('.suggest-item');if(first)first.focus();}else if(e.key==='Enter'){clearTimeout(searchTimer);closeSuggest();}else if(e.key==='Escape'){clearTimeout(searchTimer);closeSuggest();}});document.addEventListener('click',e=>{if(!e.target.closest('.search-box')&&!e.target.closest('#searchSuggest')){clearTimeout(searchTimer);closeSuggest();}});$('search').addEventListener('search',()=>{if(!$('search').value){clearTimeout(searchTimer);closeSuggest();}});['familyFilter','regionFilter','countryFilter','categoryFilter','typeFilter','sort'].forEach(id=>$(id).addEventListener('change',()=>{state.limit=12;if(id==='regionFilter'&&dbBrowse&&$('regionFilter').value!=='all'){exitDbBrowse('Region is only verified for the curated 326 species — live-database browsing is paused for this view. Reset to return to all 4,252.');return;}renderList();}));document.querySelectorAll('.quick-filter').forEach(b=>b.addEventListener('click',()=>{if(!b.dataset.filter)return;setQuickFilter(b.dataset.filter);}));document.querySelectorAll('.scope-filter').forEach(b=>b.addEventListener('click',()=>{state.scope=b.dataset.scope||'all';state.limit=12;document.querySelectorAll('.scope-filter').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});renderList();}));$('reset').addEventListener('click',()=>{$('search').value='';['familyFilter','regionFilter','countryFilter','categoryFilter','typeFilter'].forEach(id=>$(id).value='all');$('sort').value='high';$('countryFilter').dispatchEvent(new Event('change'));state.collection='all';state.habitat='all';state.continent='all';state.scope='all';document.querySelectorAll('.scope-filter').forEach(x=>{const on=x.dataset.scope==='all';x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});const cc=$('collectionChip');if(cc)cc.hidden=true;const hc=$('habitatChip');if(hc)hc.hidden=true;const oc=$('continentChip');if(oc)oc.hidden=true;buildCollections();buildHabitats();buildRegions();setQuickFilter('all');maybeResumeDbBrowse();});const _hchip=$('habitatChip');if(_hchip)_hchip.addEventListener('click',clearHabitat);const _chip=$('continentChip');if(_chip)_chip.addEventListener('click',clearContinent);$('more').addEventListener('click',()=>{renderList(true);});
$('menuToggle').addEventListener('click',()=>{const nav=$('mainNav'),open=nav.classList.toggle('open');$('menuToggle').setAttribute('aria-expanded',String(open));if(open){const first=nav.querySelector('a');if(first)first.focus();}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('mainNav').classList.contains('open')){$('mainNav').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false');$('menuToggle').focus();}});document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{$('mainNav').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false');}));
document.addEventListener('click',e=>{const a=e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;const hash=a.getAttribute('href');if(!hash||hash.length<2||hash.startsWith('#species/'))return;const target=document.getElementById(hash.slice(1));if(!target)return;e.preventDefault();buildAllLazySections();target.classList.add('visible');const nav=$('mainNav');if(nav)nav.classList.remove('open');const mt=$('menuToggle');if(mt)mt.setAttribute('aria-expanded','false');try{history.pushState(null,'',hash);}catch(err){}requestAnimationFrame(()=>{const dist=Math.abs(target.getBoundingClientRect().top);target.scrollIntoView({behavior:dist>2500?'instant':'smooth',block:'start'});});});
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-window.innerHeight;const p=max>0?window.scrollY/max*100:0;$('scrollProgress').style.width=p+'%';},{passive:true});
setTotals(CHECKLIST_TOTALS[0]);
function doRandom(){const s=randomSnake();showSpotlight(s);openDetail(s);}
function doSpotlightRandom(){showSpotlight(randomSnake());}
// Quiz mode toggle (V6.0, trusted sessions): Practice (local, always) vs
// Competitive (verified, server session). Injected here so index.html stays
// static. The note is re-rendered on sign-in/out via renderAuthArea, so it
// never claims verified play is available when it is not.
function renderQuizModeNote(){
  const note=$('quizModeNote');if(!note)return;
  if(quizMode==='competitive'){
    note.textContent=(Sync&&Sync.isConfigured()&&syncUserId)?'Competitive — questions come from the server and your score is verified.':'Competitive — verified submissions are unavailable until you sign in and Supabase is connected.';
  }else{
    note.textContent='Practice — not a verified result. No signup, works offline.';
  }
  const pb=$('quizModePractice'),cb=$('quizModeCompetitive');
  if(pb)pb.classList.toggle('active',quizMode==='practice');
  if(cb)cb.classList.toggle('active',quizMode==='competitive');
}
function initQuizMode(){
  const setup=document.querySelector('.quiz-setup');if(!setup)return;
  const row=document.createElement('div');row.className='quiz-mode-row';
  const pb=document.createElement('button');pb.type='button';pb.className='btn btn-outline quiz-mode-btn';pb.id='quizModePractice';pb.textContent='Practice';
  const cb=document.createElement('button');cb.type='button';cb.className='btn btn-outline quiz-mode-btn';cb.id='quizModeCompetitive';cb.textContent='Competitive · verified';
  const note=document.createElement('span');note.className='quiz-note';note.id='quizModeNote';
  row.append(pb,cb,note);
  setup.after(row);
  pb.addEventListener('click',()=>{quizMode='practice';renderQuizModeNote();});
  cb.addEventListener('click',()=>{quizMode='competitive';renderQuizModeNote();});
  renderQuizModeNote();
}

// --- 326-scope labels + offline pack download UI (v8.0.27) ---
// Quiz (practice/daily), Snake of the Day, spotlight and random picks all
// draw from the in-memory curated set (326 fully profiled species), not
// the 4,252 checklist. Each surface says so visibly; text is i18n-keyed
// (dynamic.scope.*, EN+BN in scripts/build_locales.js) with the English
// string as the pre-i18n fallback.
const SCOPE_TEXT={quiz:'Scope: practice and daily quiz questions are drawn from the 326 fully profiled species only — not all 4,252 checklist species.',daily:'Scope: Snake of the Day is chosen from the 326 fully profiled species only — not all 4,252 checklist species.',spotlight:'Scope: the spotlight picks from the 326 fully profiled species only — not all 4,252 checklist species.',random:'Scope: random picks come from the 326 fully profiled species only — not all 4,252 checklist species.'};
function tr(key,fallback,vars){const I=window.SnakeMeniaI18n;let v=I&&I.t?I.t(key,vars):null;if(!v||v===key)v=fallback;if(vars)Object.keys(vars).forEach(k=>{v=v.split('{'+k+'}').join(String(vars[k]));});return v;}
function scopeNote(kind){const p=document.createElement('p');p.className='small-note scope-note';p.dataset.scope=kind;p.setAttribute('data-i18n','dynamic.scope.'+kind);p.textContent=SCOPE_TEXT[kind];return p;}
function initScopeLabels(){
  const quizSec=$('quiz');if(quizSec&&!quizSec.querySelector('[data-scope="quiz"]')){const setup=quizSec.querySelector('.quiz-setup');if(setup)setup.before(scopeNote('quiz'));else quizSec.append(scopeNote('quiz'));}
  const dailySec=$('daily');if(dailySec&&!dailySec.querySelector('[data-scope="daily"]')){const card=$('dailyCard');if(card)card.before(scopeNote('daily'));else dailySec.append(scopeNote('daily'));}
  const spotSec=$('spotlight');if(spotSec&&!spotSec.querySelector('[data-scope="spotlight"]')){const actions=spotSec.querySelector('.spotlight-actions');if(actions)actions.before(scopeNote('spotlight'));else spotSec.append(scopeNote('spotlight'));}
  ['randomHero','randomBtn','randomSpot'].forEach(id=>{const b=$(id);if(b)b.title=SCOPE_TEXT.random;});
}
// Offline family packs: the loader (supabase/pagination.js downloadPack)
// existed with no way to reach it. This panel (in About, injected so
// index.html stays static) lists packs from the manifest with their
// snapshot date/size and downloads the chosen family into the pack
// cache, where it now stays usable for 30 days (see pagination.js).
function initOfflinePackPanel(){
  const copy=document.querySelector('#about .about-copy');if(!copy||$('offlinePackPanel'))return;
  const panel=document.createElement('div');panel.id='offlinePackPanel';panel.className='offline-pack-panel';
  const title=document.createElement('p');title.className='small-note';const strong=document.createElement('b');strong.setAttribute('data-i18n','dynamic.offlinePack.title');strong.textContent='Offline family packs';title.append(strong);
  const note=document.createElement('p');note.className='small-note';note.setAttribute('data-i18n','dynamic.offlinePack.note');note.textContent='Download a family pack to browse its checklist species offline for 30 days. Packs are a dated snapshot (common names, recorded countries, conservation and photo links where verified) — the photos themselves still need internet, and unknowns stay unknown.';
  const row=document.createElement('div');row.className='offline-pack-row';
  const sel=document.createElement('select');sel.id='offlinePackFamily';sel.setAttribute('aria-label','Choose a family pack');
  const btn=document.createElement('button');btn.type='button';btn.className='btn btn-outline';btn.id='offlinePackDownload';btn.setAttribute('data-i18n','dynamic.offlinePack.download');btn.textContent='Download pack';btn.disabled=true;
  const status=document.createElement('p');status.className='quiz-note';status.id='offlinePackStatus';status.setAttribute('role','status');
  row.append(sel,btn);panel.append(title,note,row,status);copy.append(panel);
  const P=dbPagination();if(!P||!P.loadPackManifest||!P.downloadPack){status.textContent=tr('dynamic.offlinePack.failed','Pack download failed — check your connection and try again. Nothing was saved.');return;}
  P.loadPackManifest().then(manifest=>{
    if(!manifest||!Array.isArray(manifest.families)||!manifest.families.length){status.textContent=tr('dynamic.offlinePack.failed','Pack download failed — check your connection and try again. Nothing was saved.');return;}
    manifest.families.forEach(f=>{const o=document.createElement('option');o.value=f.slug;o.textContent=f.name+' · '+f.count+' species · '+Math.round((f.bytes||0)/1024)+' KB';sel.append(o);});
    btn.disabled=false;
    const date=manifest.generatedAt?String(manifest.generatedAt).slice(0,10):'';
    status.textContent=tr('dynamic.offlinePack.snapshot','Snapshot generated {date} · {count} species · {size} KB',{date:date,count:fmtN(manifest.speciesCount||0),size:fmtN(Math.round((manifest.totalBytes||0)/1024))});
  }).catch(()=>{status.textContent=tr('dynamic.offlinePack.failed','Pack download failed — check your connection and try again. Nothing was saved.');});
  btn.addEventListener('click',async()=>{
    const slug=sel.value;if(!slug)return;btn.disabled=true;
    status.textContent=tr('dynamic.offlinePack.downloading','Downloading…');
    try{
      const r=await P.downloadPack(slug);
      if(r&&r.ok)status.textContent=tr('dynamic.offlinePack.saved','Saved offline: {family} ({count} species). It stays available for 30 days; download again to refresh it.',{family:r.family,count:r.count});
      else if(r&&String(r.reason||'').startsWith('pack-too-large'))status.textContent='That pack is too large for this browser\'s offline storage, so it was not saved. Smaller family packs still work.';
      else status.textContent=tr('dynamic.offlinePack.failed','Pack download failed — check your connection and try again. Nothing was saved.');
    }catch(e){status.textContent=tr('dynamic.offlinePack.failed','Pack download failed — check your connection and try again. Nothing was saved.');}
    btn.disabled=false;
  });
}
initScopeLabels();initOfflinePackPanel();
initQuizMode();
['quizHero'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',()=>startQuiz('mixed',false,quizMode));});$('closeQuiz').addEventListener('click',()=>{quiz.run++;closeDialogEl('quizDialog');});$('quizDialog').addEventListener('close',()=>{quiz.run++;});$('quizDialog').addEventListener('cancel',()=>{quiz.run++;});$('closeCompare').addEventListener('click',()=>closeDialogEl('compareDialog'));$('closeLightbox').addEventListener('click',()=>closeDialogEl('photoLightbox'));$('photoLightbox').addEventListener('click',e=>{if(e.target===$('photoLightbox'))closeDialogEl('photoLightbox');});$('compareGo').addEventListener('click',openCompare);$('compareClear').addEventListener('click',()=>{compareList.length=0;document.querySelectorAll('.compare-btn').forEach(b=>b.classList.remove('active'));updateCompareBar();});[['quizBeginner','beginner'],['quizStart','intermediate'],['quizExpert','expert']].forEach(([id,diff])=>{const b=$(id);if(b)b.addEventListener('click',()=>{setQuizDiffActive(id);startQuiz(diff,false,quizMode);});});const _qd=$('quizDaily');if(_qd)_qd.addEventListener('click',()=>{setQuizDiffActive('quizDaily');startQuiz('mixed',true,quizMode);});const _best=storeGet(LKEY('snake-menia-quiz-best'));if(_best&&$('quizBest'))$('quizBest').textContent='Best score: '+_best+'/5';renderQuizMeta();
['randomHero','randomBtn'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',doRandom);});const _rs=$('randomSpot');if(_rs)_rs.addEventListener('click',doSpotlightRandom);
const favSpot=$('favSpot');if(favSpot)favSpot.addEventListener('click',()=>{setQuickFilter('fav');document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});

// --- Authentication (Phase C / V4.0) ---
// Header auth area + dialog. Works unconfigured (honest "not connected" state);
// never shows a fake signed-in state. Session restore uses restoreSession()
// (expired refresh token -> clean sign-out, no retry loop). The auth-state
// subscription is stored and unsubscribed on pagehide (fixes the old no-op cleanup).
const Auth=window.SnakeMeniaAuth||null;
let authSession=null,authRole=null,authUnsub=null,authMigrated=false,authEventSeq=0;
function authInitial(name){const c=String(name||'?').trim().charAt(0).toUpperCase();return c||'?';}
function renderAuthArea(){
  const area=$('authArea');if(!area)return;
  if(typeof renderQuizModeNote==='function')renderQuizModeNote(); // quiz mode availability changed with sign-in state
  area.replaceChildren();
  const signinBtn=()=>{const b=el('button','btn btn-outline auth-signin-btn','Sign in');b.type='button';b.id='authSigninBtn';b.addEventListener('click',()=>openAuthDialog('signin'));return b;};
  if(!Auth||!Auth.isConfigured()||!authSession){area.append(signinBtn());return;}
  const user=authSession.user||{};
  const name=(user.user_metadata&&user.user_metadata.display_name)||user.email||'Member';
  const btn=el('button','auth-user-btn');btn.type='button';btn.setAttribute('aria-haspopup','true');btn.setAttribute('aria-expanded','false');
  btn.append(el('span','auth-avatar',authInitial(name)),el('span','',name));
  const menu=el('div','auth-menu');menu.hidden=true;
  menu.append(el('div','auth-menu-email',user.email||''));
  const dash=el('a','','📇 Dashboard');dash.href='dashboard.html';
  const comm=el('a','','👥 Community');comm.href='community.html';
  menu.append(dash,comm);
  if(authRole==='admin'){const adm=el('a','','🛡 Admin');adm.href='admin.html';menu.append(adm);}
  const out=el('button','','Sign out');out.type='button';
  out.addEventListener('click',async()=>{try{await Auth.signOut();}catch(e){}authEventSeq++;authSession=null;authRole=null;authMigrated=false;resetLocalSessionData();renderAuthArea();showToast('Signed out');});
  menu.append(out);
  btn.addEventListener('click',e=>{e.stopPropagation();const open=menu.hidden;menu.hidden=!open;btn.setAttribute('aria-expanded',String(open));});
  area.append(btn,menu);
}
// 'signup' = verification email, 'reset' = password-reset email. The shared
// check-email panel's Resend button must resend whichever was just sent —
// after a forgot-password submit it must NOT call signup resendVerification.
let authCheckEmailMode='signup',authCheckEmailAddress='';
function showAuthCheckEmail(mode,email,text){
  authCheckEmailMode=mode;authCheckEmailAddress=email;
  $('authCheckEmail').hidden=false;
  $('authCheckEmailText').textContent=text;
  const rb=$('authResendBtn');
  if(rb){rb.hidden=false;rb.disabled=false;rb.textContent=mode==='reset'?'Resend password-reset email':'Resend verification email';}
  authErr('authResendError','');
}
function setAuthTab(name){
  document.querySelectorAll('#authDialog [data-auth-tab]').forEach(b=>{const on=b.dataset.authTab===name;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));});
  $('authSigninForm').hidden=name!=='signin';
  $('authSignupForm').hidden=name!=='signup';
  $('authForgotForm').hidden=name!=='forgot';
  $('authCheckEmail').hidden=true;
}
function openAuthDialog(tab){
  const dlg=$('authDialog');if(!dlg)return;
  if(!Auth||!Auth.isConfigured()){$('authUnconfigured').hidden=false;$('authForms').hidden=true;}
  else{$('authUnconfigured').hidden=true;$('authForms').hidden=false;setAuthTab(tab||'signin');}
  showDialog('authDialog');
}
function authErr(id,msg){const e=$(id);if(!e)return;e.textContent=msg||'';e.hidden=!msg;}
async function migrateGuestData(){
  if(authMigrated||!authSession||!Auth)return;
  authMigrated=true;
  // Capture the account id up front: if the account switches (or signs
  // out) while a merge below is in flight, this run must not write the
  // old account's merged data into the new account's namespaced keys.
  const uid=authSession.user.id;
  const stillCurrent=()=>syncUserId===uid&&!!authSession&&!!authSession.user&&authSession.user.id===uid;
  syncUserId=uid;
  let favN=0,colN=0;
  if(Sync&&Sync.isConfigured()){
    // Two-way merge (union, no duplicates, cloud wins on conflict) for every
    // entity, written back to BOTH the cloud and the per-user namespaced
    // local key. The legacy guest keys are then removed so a different
    // account signing in later never inherits this guest data.
    try{
      const nsFavs=normalizeFavIds(storeParse(LKEY('snake-menia-favs'),[]));nsFavs.forEach(id=>favs.add(id));
      const r=await Sync.mergeFavourites(uid,[...favs,...(Array.isArray(nsFavs)?nsFavs:[])]);
      if(!stillCurrent())return;
      if(r.ok){storeRemove('snake-menia-favs');favs.clear();(r.ids||[]).forEach(id=>favs.add(id));saveFavs();favN=(r.ids||[]).length;}
    }catch(e){/* local favourites stay */}
    try{
      const cols=storeParse('snake-menia-collections',[]);
      const nsCols=storeParse(LKEY('snake-menia-collections'),[]);
      const r2=await Sync.syncCollections(uid,(Array.isArray(cols)?cols:[]).concat(Array.isArray(nsCols)?nsCols:[]));
      if(!stillCurrent())return;
      if(r2.collections)storeSet(LKEY('snake-menia-collections'),JSON.stringify(r2.collections));
      if(r2.ok){storeRemove('snake-menia-collections');colN=r2.collections.length;}
    }catch(e){/* local collections stay */}
    try{
      const hist=storeParse('snake-menia-quiz-history',[]);
      const nsHist=storeParse(LKEY('snake-menia-quiz-history'),[]);
      const st=normalizeQuizStats(storeParse('snake-menia-quiz-stats',{}));
      const nsSt=normalizeQuizStats(storeParse(LKEY('snake-menia-quiz-stats'),{}));
      // Totals never shrink: the totalQ/correctQ pair comes from the
      // side (guest or namespaced) with the larger totalQ.
      const bigger=(st.totalQ||0)>=(nsSt.totalQ||0)?st:nsSt;
      const localStats={totalQ:bigger.totalQ||0,correctQ:bigger.correctQ||0,
        cobraCorrect:Math.max(st.cobraCorrect||0,nsSt.cobraCorrect||0),
        days:[...new Set([...(st.days||[]),...(nsSt.days||[])])],
        badges:[...new Set([...(st.badges||[]),...(nsSt.badges||[])])]};
      const r3=await Sync.syncQuizPrefs(uid,(Array.isArray(hist)?hist:[]).concat(Array.isArray(nsHist)?nsHist:[]),localStats);
      if(!stillCurrent())return;
      if(r3.ok){storeRemove('snake-menia-quiz-history');storeRemove('snake-menia-quiz-stats');storeSet(LKEY('snake-menia-quiz-history'),JSON.stringify(r3.history));storeSet(LKEY('snake-menia-quiz-stats'),JSON.stringify(r3.stats));}
    }catch(e){/* local quiz data stays */}
    try{
      const rec=storeParse('snake-menia-recent',[]);
      const guestRec=(Array.isArray(rec)?rec:[]).filter(id=>typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id));
      const r4=await Sync.syncRecentlyViewed(uid,guestRec.concat(getRecent()));
      if(!stillCurrent())return;
      if(r4.ok){storeRemove('snake-menia-recent');storeSet(LKEY('snake-menia-recent'),JSON.stringify(r4.ids));}
    }catch(e){/* local recents stay */}
    try{
      const explored=[...new Set([...getRecent(),...favs])];
      await Sync.syncLearningProgress(uid,explored);
      if(!stillCurrent())return;
    }catch(e){/* learning progress stays local */}
    // Guest keys are removed per-merge above, only after that merge
    // succeeded — a failed merge keeps its guest copy for the next sign-in.
    // Defer the grid re-render until the live outcome is known: this runs
    // concurrently with initLiveContent(), and a bare render() here flashed
    // the curated 326 before renderDb settled on 4,252 (2026-12-07).
    // _liveReady is the boot's initLiveContent() promise; if it already
    // settled this fires on the next microtask. renderList() is DB-aware:
    // it re-renders the DB page when DB mode won, the curated set when the
    // fallback won — never the curated set while the DB is still loading.
    // (A global render() guard was tried first and reverted: it blocked
    // user-initiated renders while a hung DB probe never settled.)
    Promise.resolve(_liveReady).then(()=>renderList(),()=>renderList());
    renderRecent();renderQuizMeta();
    const bestEl=$('quizBest');if(bestEl){const bk=LKEY('snake-menia-quiz-best');const b=storeGet(bk);if(b)bestEl.textContent='Best score: '+b+'/5';}
  }else{
    try{const r=await Auth.migrateGuestFavourites([...favs]);if(!stillCurrent())return;favN=r.migrated||0;}catch(e){/* local favourites stay */}
    try{const cols=storeParse('snake-menia-collections',[]);const r2=await Auth.migrateGuestCollections(cols);if(!stillCurrent())return;colN=r2.migrated||0;}catch(e){/* local collections stay */}
  }
  if(!stillCurrent())return;
  if(favN>0||colN>0){
    const parts=[];
    if(favN>0)parts.push(favN+' favourite'+(favN>1?'s':''));
    if(colN>0)parts.push(colN+' collection'+(colN>1?'s':''));
    showToast(parts.join(' and ')+' synced to your account');
  }
}
function resetLocalSessionData(){
  // Sign-out / account switch: drop the in-memory account state and reload
  // the guest browser keys, so the next user never sees this account's data.
  syncUserId=null;
  reloadFavsFromStorage();
  // Defer the grid re-render until the live outcome is known: supabase-js
  // fires INITIAL_SESSION(null) on subscribe, which runs this while
  // initLiveContent()'s DB probe is still in flight — a bare render() here
  // flashed the curated 326 before renderDb settled on 4,252 (2026-12-07,
  // proven in a real-browser repro with a stack trace; the jsdom suite
  // mocked onAuthChange as a no-op, so it never saw this path). renderList()
  // is DB-aware: it re-renders the DB page when DB mode won, the curated
  // set when the fallback won — never the curated set while the DB is still
  // loading. _liveReady is the boot's initLiveContent() promise; if it
  // already settled (e.g. a real sign-out click) this fires on the next
  // microtask. Same deferral as migrateGuestData (round 2).
  Promise.resolve(_liveReady).then(()=>renderList(),()=>renderList());
  renderRecent();renderQuizMeta();
}
async function initAuth(){
  const area=$('authArea');if(!area)return;
  // Hide the Google button while the Google provider is disabled in
  // Supabase (otherwise it dead-ends on a raw "provider is not enabled"
  // error page). Email sign-in is unaffected.
  if(Auth&&Auth.applyGoogleSignInVisibility)Auth.applyGoogleSignInVisibility();
  $('closeAuth').addEventListener('click',()=>closeDialogEl('authDialog'));
  $('authDialog').addEventListener('click',e=>{if(e.target===$('authDialog'))closeDialogEl('authDialog');});
  document.querySelectorAll('#authDialog [data-auth-tab]').forEach(b=>b.addEventListener('click',()=>setAuthTab(b.dataset.authTab)));
  document.querySelectorAll('#authDialog [data-show-pw]').forEach(b=>b.addEventListener('click',()=>{const inp=$(b.dataset.showPw);if(!inp)return;inp.type=inp.type==='password'?'text':'password';b.textContent=inp.type==='password'?'Show':'Hide';}));
  document.addEventListener('click',e=>{const menu=document.querySelector('#authArea .auth-menu');if(menu&&!e.target.closest('#authArea')){menu.hidden=true;const b=document.querySelector('#authArea .auth-user-btn');if(b)b.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const menu=document.querySelector('#authArea .auth-menu');if(menu){menu.hidden=true;const b=document.querySelector('#authArea .auth-user-btn');if(b)b.setAttribute('aria-expanded','false');}}});
  const needConfigured=()=>{if(!Auth||!Auth.isConfigured()){return true;}return false;};
  $('authSigninForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(e.target.dataset.busy)return;
    if(needConfigured()){authErr('authSigninError','Account features are not connected yet.');return;}
    const email=$('authSigninEmail').value.trim(),pw=$('authSigninPassword').value;
    if(!email||!pw){authErr('authSigninError','Enter your email and password.');return;}
    authErr('authSigninError','');
    const btn=e.target.querySelector('button[type="submit"]');if(btn)btn.disabled=true;e.target.dataset.busy='1';try{const res=await Auth.signIn(email,pw);if(res.error){authErr('authSigninError','Sign-in failed. Check your email and password, or use Google sign-in.');return;}closeDialogEl('authDialog');showToast('Signed in — welcome back!');}
    catch(ex){authErr('authSigninError','Sign-in failed. Please try again.');}finally{if(btn)btn.disabled=false;delete e.target.dataset.busy;}
  });
  $('authSignupForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(needConfigured()){authErr('authSignupError','Account features are not connected yet.');return;}
    const name=$('authSignupName').value.trim(),email=$('authSignupEmail').value.trim(),pw=$('authSignupPassword').value;
    if(!email||pw.length<8){authErr('authSignupError','Enter an email and a password of at least 8 characters.');return;}
    authErr('authSignupError','');
    const btn=e.target.querySelector('button[type="submit"]');if(btn)btn.disabled=true;try{const res=await Auth.signUp(email,pw,name);if(res.error){authErr('authSignupError','Could not create the account. Check the details and try again.');return;}if(res.data&&res.data.session){closeDialogEl('authDialog');showToast('Account created — welcome!');return;}
      $('authSignupForm').hidden=true;window.__smPendingVerifyEmail=email;
      showAuthCheckEmail('signup',email,'Check your email — we sent a verification link to '+email+'. Open it to finish creating your account.');}
    catch(ex){authErr('authSignupError','Could not create the account. Please try again.');}finally{if(btn)btn.disabled=false;}
  });
  $('authForgotForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(e.target.dataset.busy)return;
    if(needConfigured()){authErr('authForgotError','Account features are not connected yet.');return;}
    const email=$('authForgotEmail').value.trim();
    if(!email){authErr('authForgotError','Enter your email address.');return;}
    authErr('authForgotError','');
    const btn=e.target.querySelector('button[type="submit"]');if(btn)btn.disabled=true;e.target.dataset.busy='1';
    try{const res=await Auth.resetPassword(email);if(res.error){authErr('authForgotError',res.error.message||'Could not send the reset link.');return;}
      $('authForgotForm').hidden=true;
      showAuthCheckEmail('reset',email,'If an account exists for '+email+', a password-reset link is on its way.');}
    catch(ex){authErr('authForgotError',(ex&&ex.message)||'Could not send the reset link.');}
    finally{if(btn)btn.disabled=false;delete e.target.dataset.busy;}
  });
  $('authGoogleBtn').addEventListener('click',async ()=>{
    if(needConfigured()){authErr('authGoogleError','Account features are not connected yet.');return;}
    authErr('authGoogleError','');
    try{const res=await Auth.signInWithGoogle();if(res.error)authErr('authGoogleError',res.error.message||'Google sign-in is not available. The Google provider may not be enabled in Supabase.');}
    catch(ex){authErr('authGoogleError',(ex&&ex.message)||'Google sign-in is not available.');}
  });
  const _resend=$('authResendBtn');if(_resend)_resend.addEventListener('click',async()=>{
    const isReset=authCheckEmailMode==='reset';
    const email=authCheckEmailAddress||(isReset?$('authForgotEmail').value.trim():(window.__smPendingVerifyEmail||$('authSignupEmail').value.trim()));
    if(!email||!Auth)return;
    if(isReset&&!Auth.resetPassword)return;
    if(!isReset&&!Auth.resendVerification)return;
    _resend.disabled=true;
    try{
      const r=isReset?await Auth.resetPassword(email):await Auth.resendVerification(email);
      authErr('authResendError',r.error?'Could not resend yet. Wait a minute and try again.':(isReset?'Password-reset email resent to ':'Verification email resent to ')+email+'.');
    }catch(e){authErr('authResendError','Could not resend yet. Wait a minute and try again.');}
    setTimeout(()=>{_resend.disabled=false;},60000);
  });
  renderAuthArea();
  if(!Auth||!Auth.isConfigured())return;
  const restored=await Auth.restoreSession();
  if(restored.expired)showToast('Your session expired — please sign in again');
  if(restored.session){
    authSession=restored.session;
    const restoredId=authSession.user.id; // capture before the await
    try{const r=await Auth.getUserRole(restoredId);if(authSession&&authSession.user&&authSession.user.id===restoredId)authRole=r.role;}catch(e){if(authSession&&authSession.user&&authSession.user.id===restoredId)authRole=null;}
    if(authSession&&authSession.user&&authSession.user.id===restoredId){
      renderAuthArea();
      migrateGuestData();
    }
  }
  // Subscribe to auth changes (sign-in/out, token refresh, other tabs).
  // Compare user IDS, not a signed-in boolean: a direct A→B switch is
  // still "signed in", and the old boolean check left A's in-memory
  // data (favs, recents, quiz) in place for B and never migrated B.
  authUnsub=Auth.onAuthChange(async session=>{
    const prevId=(authSession&&authSession.user&&authSession.user.id)||null;
    const nextId=(session&&session.user&&session.user.id)||null; // capture before any await
    if(prevId===nextId){authSession=session||null;return;} // same-id event (token refresh / initial session): no-op
    const seq=++authEventSeq;
    authSession=session||null;
    authRole=null;
    if(nextId){
      if(prevId){
        // A→B: drop A's session state first, then migrate for B.
        authMigrated=false;
        resetLocalSessionData();
      }else{
        authMigrated=false;
      }
      renderAuthArea();
      try{const r=await Auth.getUserRole(nextId);if(seq===authEventSeq)authRole=r.role;}catch(e){if(seq===authEventSeq)authRole=null;}
      if(seq!==authEventSeq)return; // a newer auth event owns the UI now
      migrateGuestData();
    }else{
      authMigrated=false;
      resetLocalSessionData();
    }
    renderAuthArea();
  });
  window.addEventListener('pagehide',()=>{if(authUnsub){authUnsub();authUnsub=null;}});
}
// --- PWA: service worker, install prompt, network status ---
if('serviceWorker' in navigator&&(location.protocol==='http:'||location.protocol==='https:')){
  window.addEventListener('load',()=>{
    // A controller exists only when a previous worker already controls this
    // page (a real update). On first install there is no controller yet, and
    // the claim() in sw.js activate would otherwise reload the page once
    // for no reason — so only reload when a previous controller existed.
    const hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg=>{
      // Show a persistent "new version" banner with a Refresh button. The
      // button posts SKIP_WAITING to the waiting worker; the controllerchange
      // listener below then reloads exactly once.
      function promptUpdate(worker){
        if(!worker)return;const t=$('toast');if(!t)return;
        clearTimeout(toastTimer);t.replaceChildren();t.classList.add('update-available');
        const span=document.createElement('span');span.textContent='A new version is available — ';
        const btn=document.createElement('button');btn.type='button';btn.className='toast-btn';btn.textContent='Refresh';
        btn.addEventListener('click',()=>{worker.postMessage({type:'SKIP_WAITING'});});
        t.append(span,btn);t.hidden=false;t.classList.add('show');
      }
      if(reg.waiting)promptUpdate(reg.waiting);
      reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)promptUpdate(nw);});});
      let refreshing=false;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadController||refreshing)return;refreshing=true;window.location.reload();});
    }).catch(()=>{/* PWA is optional — the site works without it */});
  });
}
let deferredPrompt=null;
// Configurable direct-APK slot: set url/version/size when a GitHub
// Releases .apk exists; empty url keeps the honest "coming soon" state.
const ANDROID_APK={url:'',version:'',size:''};
const _isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
function _syncInstallButtons(){const show=!_isStandalone;const b=$('installBtn');if(b)b.hidden=!(show&&deferredPrompt);const c=$('installBtnCard');if(c)c.hidden=!show;}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(_isStandalone)return;deferredPrompt=e;_syncInstallButtons();});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;_syncInstallButtons();});
async function _promptInstall(){if(_isStandalone)return;if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;_syncInstallButtons();}else if(typeof showToast==='function')showToast('Use your browser menu: Install app / Add to Home screen.');}
['installBtn','installBtnCard'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',_promptInstall);});
(function(){const a=$('apkDownloadBtn'),meta=$('apkMeta');if(a&&ANDROID_APK.url){a.href=ANDROID_APK.url;a.hidden=false;a.textContent='Download APK'+(ANDROID_APK.version?' v'+ANDROID_APK.version:'');if(meta)meta.textContent='Direct APK'+(ANDROID_APK.version?' v'+ANDROID_APK.version:'')+(ANDROID_APK.size?' · '+ANDROID_APK.size:'')+' from GitHub Releases.';} _syncInstallButtons();})();
let _dbUnavailable=false;
function retryDbBrowse(){hideDbError();initDbBrowse().then(ok=>{if(!ok)showDbError(false);else showToast('Live database reconnected — all 4,252 checklist species.');}).catch(()=>showDbError(false));}
function updateNet(){const elx=$('netStatus');if(!elx)return;const browserOn=navigator.onLine!==false;const dbOn=dbBrowse||liveSpeciesOn;let text,title,on;if(!browserOn){text='● Offline';title='Offline — saved pages and the curated encyclopedia still work';on=false;}else if(_dbUnavailable&&!dbOn){text='● Database unavailable';title='Your browser is online, but the live Snake Mania database could not be reached — showing the curated 326 species';on=false;}else{text='● Online';title=dbOn?'Online — live database connected':'Online';on=true;}elx.textContent=text;elx.classList.toggle('online',on);elx.classList.toggle('offline',!on);elx.title=title;}
function settleOfflineFallback(){_liveSettled=true;_dbUnavailable=true;setSyncBadge('offline','Live database unavailable — showing the curated 326 fully profiled species. The full checklist is 4,252 species (1,810 venomous, 2,143 non-venomous, 299 venom status not yet verified).');const q=document.querySelector('.stat-qualifier');if(q)q.textContent='Live database unavailable — the strip and library currently show the curated 326 fully profiled species (227 venomous, 99 non-venomous, 0 unknown). The full checklist remains 1,810 + 2,143 + 299 = 4,252 species; the 299 venom-unknown species need the live database or a downloaded offline pack.';setTotals(SNAKES.length);animateStats();updateNet();}
window.addEventListener('online',()=>{updateNet();showToast('Back online');const box=$('dbError');if(box&&!box.hidden)retryDbBrowse();});
window.addEventListener('offline',()=>{updateNet();showToast('You are offline — saved pages still work');});
updateNet();
// --- Lazy below-fold sections (homepage perf) ---
// The builders below used to run synchronously at load, creating ~1,600
// DOM nodes (the taxonomy tree alone is 1,259) before first paint. Each
// section now builds the first time it nears the viewport (600px
// rootMargin, so it is ready before the user arrives). Builders always read
// the live SNAKES array and current state, so a section built late still
// shows current data. The atlas keeps its own eager placeholder + lazy
// Leaflet load (buildAtlas), and Recently Viewed stays eager (cheap, and
// hidden when empty). Test harnesses that cannot scroll (jsdom: its
// IntersectionObserver stub never fires) set
// window.__SM_EAGER_SECTIONS before loading script.js to build everything
// eagerly, preserving the pre-lazy DOM for unit tests.
const LAZY_SECTIONS=[
 {id:'regions',build:()=>buildRegions()},
 {id:'collections',build:()=>buildCollections()},
 {id:'habitats',build:()=>buildHabitats()},
 {id:'taxonomy-tree',build:()=>buildTaxonomyTree()},
 {id:'taxonomy',build:()=>buildTaxonomy()},
 {id:'daily',build:()=>renderDaily()},
 {id:'spotlight',build:()=>{const c=$('spotlightCard');if(c&&!c.querySelector('h3'))showSpotlight(randomSnake());}},
];
const lazyBuilt=new Set();
function buildLazySection(entry){if(lazyBuilt.has(entry.id))return;lazyBuilt.add(entry.id);entry.build();const el=document.getElementById(entry.id);if(el)el.setAttribute('data-built','true');}
function buildAllLazySections(){LAZY_SECTIONS.forEach(buildLazySection);}
function rebuildBuiltLazySections(){LAZY_SECTIONS.forEach(e=>{if(lazyBuilt.has(e.id))e.build();});}
function lazySectionBuilt(id){return lazyBuilt.has(id);}
function initLazySections(){
  if(window.__SM_EAGER_SECTIONS===true||!('IntersectionObserver' in window)){buildAllLazySections();return;}
  const io=new IntersectionObserver(entries=>{entries.forEach(en=>{if(!en.isIntersecting)return;const entry=LAZY_SECTIONS.find(x=>x.id===en.target.id);if(!entry)return;io.unobserve(en.target);buildLazySection(entry);});},{rootMargin:'600px'});
  LAZY_SECTIONS.forEach(entry=>{const el=document.getElementById(entry.id);if(el)io.observe(el);});
}
// Apply a fresh cached live set synchronously (before first paint) when one
// exists — no network wait. initLiveContent() revalidates it in background.
if(Sync&&Sync.isConfigured()){try{const cached=Sync.getCachedSpecies();if(cached&&cached.length>=300&&cached.every(s=>s&&s.id&&s.name&&s.scientific)){SNAKES.splice(0,SNAKES.length,...normalizeSpeciesList(cached));liveSpeciesOn=true;}}catch(e){}}
const _liveReady=initLiveContent();
initLazySections();buildAtlas();renderRecent();document.querySelectorAll('.atlas-filter').forEach(b=>b.addEventListener('click',()=>{atlasVenom=b.dataset.venom;document.querySelectorAll('.atlas-filter').forEach(x=>x.classList.toggle('active',x===b));applyAtlasVenom();}));
fillSelect('familyFilter',SNAKES.map(s=>s.family));fillSelect('regionFilter',SNAKES.map(s=>s.region));fillSelect('categoryFilter',SNAKES.map(s=>s.category));fillSelect('countryFilter',SNAKES.flatMap(s=>s.countries||[]));buildCountryDropdown();loadRecordedCountries();animateStats();setupReveal();
if(Sync&&Sync.isConfigured()){
  // The live database may still load: the counters already show the real
  // checklist numbers (painted at boot), never the 326 fallback first.
  // initLiveContent renders the DB grid or the live whole-set; only if
  // both fail do we paint the local set as a genuine offline fallback and
  // drop the counters to the curated set to match.
  setTotals(CHECKLIST_TOTALS[0]);
  const _browseLocal=(()=>{try{return new URLSearchParams(location.search).get('browse')==='local';}catch(e){return false;}})();
  const _renderIfEmpty=()=>{if(!$('grid')||!$('grid').children.length){settleOfflineFallback();renderInitial();}else{_liveSettled=true;}};
  if(_browseLocal){settleOfflineFallback();renderInitial();}
  // Bound the wait: on a hung/unreachable database the probe can take ~30 s
  // to fail (a proxy holding the connection), and the page must not sit on
  // an empty grid that long — that also broke the e2e suite's 30 s card
  // waits once the early bare render() was removed. After 8 s with no live
  // outcome, paint the genuine offline fallback; if the probe later
  // succeeds, renderDb still replaces it (its token bump cancels the
  // fallback's pending chunks). On a working connection the probe resolves
  // in ~1 s, so this never fires and the loading state is never replaced
  // by the 326 fallback.
  const _liveTimeout=new Promise((resolve)=>setTimeout(resolve,8000));
  Promise.race([Promise.resolve(_liveReady),_liveTimeout]).then(_renderIfEmpty,_renderIfEmpty);
}else{
  setTotals(SNAKES.length);renderInitial();
}
initAuth();
// Auth links (password recovery / email verification) carry tokens in the hash.
// They must reach auth.html BEFORE the species router ever sees the hash.
if(location.hash.includes('access_token=')){location.replace('auth.html'+location.hash);}else{const _hm=location.hash.match(/^#species\/([a-z0-9-]+)$/);if(_hm){const _s=SNAKES.find(x=>x.slug===_hm[1]);if(_s)openDetail(_s,true);else if(window.SnakeMeniaPagination)window.SnakeMeniaPagination.fetchSpeciesById(_hm[1]).then(r=>{if(r.ok)openDetail(r.species,true);}).catch(()=>{});}}
