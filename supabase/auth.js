// Snake Menia Premium — Supabase Auth client (Phase 3, extended Phase C / V4.0)
// Loads the Supabase JS client (bundled locally, supabase/supabase.js)
// only when configured (see config.js).
// All functions are no-ops returning { configured: false } until then —
// the site never pretends a user is logged in.
//
// Public API (kept stable since Phase 3):
//   isConfigured(), loadClient(), getInitError(), redirectBase(), authPageUrl(),
//   signUp(), signIn(), signInWithGoogle(), signOut(), resetPassword(),
//   updatePassword(), getSession(), restoreSession(), onAuthChange(),
//   getUserRole(), migrateGuestFavourites(), migrateGuestCollections(),
//   requestAccountDeletion()
//
// Token storage (audited 2026-12-26): persistSession keeps the access +
// refresh token in localStorage under supabase-js's default key
// (sb-<project-ref>-auth-token). A static site has no server to set an
// httpOnly cookie, so any XSS on this origin could read the token; the
// mitigations are the strict CSP on every page, no third-party scripts,
// and textContent-only rendering of user data. sessionStorage was
// rejected: it would sign users out on every tab close / PWA restart.
// Do NOT rename the storage key — that silently signs everyone out.
//
// Flow type (audited 2026-12-26): pinned to 'implicit' below. PKCE is
// technically feasible on a static site (the code verifier lives in
// localStorage and detectSessionInUrl exchanges ?code=), but flipping
// now would (a) break every already-sent implicit email link
// ("Not a valid PKCE flow url"), and (b) break email verification /
// password reset when the link is opened in a different browser or on
// a phone, because the verifier only exists where the request started.
// A safe PKCE move needs the Supabase email templates switched to
// token_hash links (dashboard step) plus a live cross-device test.
// auth-page.js already recognises ?code= callbacks and the
// PASSWORD_RECOVERY event, so the flip stays a one-line change.
//
// Session rules:
//   * getSession() handles an expired/invalid refresh token by signing out
//     cleanly once and reporting { expired: true } — it never retries in a loop.
//   * restoreSession() is the never-throwing wrapper pages should use on load.
//   * onAuthChange() returns a real unsubscribe function even though the
//     client loads asynchronously (the old version returned a no-op).
//   * Failed client init retries exactly once after 2s, then reports the
//     failure via getInitError() — pages show an honest "unavailable" state.

(function () {
  'use strict';
  // Read the config fresh on every use, never capture it at script load:
  // pages load config.js and auth.js as separate deferred scripts, and a
  // load-order slip (config after auth) used to leave cfg permanently
  // empty — isConfigured() false forever with no error anywhere.
  function getCfg() { return (typeof window !== 'undefined' && window.SNAKE_MENIA_CONFIG) || {}; }
  // Bundled locally (Phase 2): supabase/supabase.js is the vendored
  // @supabase/supabase-js 2.120.0 UMD — no CDN fetch, works offline-pinned.
  // Depth-proof: resolve supabase.js next to THIS script (auth.js or its
  // hashed bundle supabase/auth-<hash>.min.js), so pages at any depth
  // (e.g. species/index.html) load it correctly instead of resolving a
  // bare 'supabase/supabase.js' against the page URL.
  var SUPABASE_JS_URL = (function () {
    try {
      var src = document.currentScript && document.currentScript.src;
      if (src) return src.replace(/[^/]*$/, 'supabase.js');
    } catch (e) { /* fall through to the root-relative default */ }
    return 'supabase/supabase.js';
  })();
  var client = null;
  var clientPromise = null;
  var initError = null;
  var initRetried = false;
  // Last auth event seen by the recorder attached at client creation.
  // PASSWORD_RECOVERY fires from detectSessionInUrl during client init,
  // before any page can subscribe via onAuthChange() — recording it here
  // is the only reliable way for auth.html to tell a recovery callback
  // apart from a plain sign-in (required once PKCE links carry no
  // type=recovery hash).
  var lastAuthEvent = null;

  function isConfigured() {
    var cfg = getCfg();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  }

  function getLastAuthEvent() { return lastAuthEvent; }

  function getInitError() { return initError; }

  // Base URL for every auth redirect (email confirmation, Google OAuth,
  // password recovery, session recovery). Resolution (see
  // supabase/site_config.js, loaded before this file):
  //   1. window.SnakeMeniaSite.getSiteBase() — deploy override, meta tag,
  //      or origin + repo subpath derived from the current URL, so GitHub
  //      Pages keeps its /Snake-Mania/ subpath instead of redirecting to
  //      the bare origin (which would 404 on auth.html).
  //   2. The legacy config.js `redirectBase` value (kept as a fallback;
  //      do not hardcode a production URL there).
  //   3. window.location.origin.
  function redirectBase() {
    try {
      if (window.SnakeMeniaSite && typeof window.SnakeMeniaSite.getSiteBase === 'function') {
        var base = window.SnakeMeniaSite.getSiteBase();
        // The deploy override / meta tag is trusted input, but a stray
        // non-http(s) value must never become an auth redirect target.
        if (base && /^https?:\/\//i.test(base)) return base;
      }
    } catch (e) { /* fall through to the legacy behaviour */ }
    var cfgBase = getCfg().redirectBase;
    if (cfgBase && /^https?:\/\//i.test(String(cfgBase))) return String(cfgBase).replace(/\/$/, '');
    if (typeof window !== 'undefined' && window.location) return window.location.origin;
    return '';
  }

  function authPageUrl() { return redirectBase() + '/auth.html'; }

  function loadClient() {
    if (!isConfigured()) return Promise.resolve(null);
    if (client) return Promise.resolve(client);
    if (clientPromise) return clientPromise;
    clientPromise = new Promise(function (resolve, reject) {
      function make() {
        try {
          var cfg = getCfg();
          client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
          });
          try {
            client.auth.onAuthStateChange(function (event) { lastAuthEvent = event; });
          } catch (e) { /* recorder is best-effort; auth itself must not fail */ }
          resolve(client);
        } catch (e) { fail(e); }
      }
      function fail(err) { initError = err; clientPromise = null; reject(err); }
      if (window.supabase && window.supabase.createClient) { make(); return; }
      function loadScript(onOk, onFail) {
        var s = document.createElement('script');
        var settled = false;
        // A stalled fetch (dead network, captive portal) fires neither
        // onload nor onerror; without a timeout loadClient() — and every
        // page awaiting restoreSession() — hangs forever.
        var timer = setTimeout(function () { if (!settled) { settled = true; onFail(); } }, 10000);
        s.src = SUPABASE_JS_URL;
        s.onload = function () { if (!settled) { settled = true; clearTimeout(timer); onOk(); } };
        s.onerror = function () { if (!settled) { settled = true; clearTimeout(timer); onFail(); } };
        document.head.appendChild(s);
      }
      loadScript(function () {
        if (window.supabase && window.supabase.createClient) make();
        else fail(new Error('Supabase library loaded but createClient is missing.'));
      }, function () {
        if (!initRetried) {
          // One retry after 2s (e.g. a transient load failure), then give up honestly.
          initRetried = true;
          setTimeout(function () {
            loadScript(function () {
              if (window.supabase && window.supabase.createClient) make();
              else fail(new Error('Supabase library loaded but createClient is missing.'));
            }, function () { fail(new Error('Could not load the Supabase client library.')); });
          }, 2000);
        } else {
          fail(new Error('Could not load the Supabase client library.'));
        }
      });
    });
    return clientPromise;
  }

  async function signUp(email, password, displayName) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    // NOTE: display_name is profile metadata only. Roles are NEVER taken from
    // signup metadata — the database trigger always creates role 'user'
    // (see supabase/migrations/005_auth.sql).
    return sb.auth.signUp({
      email: String(email || '').trim(), password: password,
      options: { data: { display_name: String(displayName || '').trim().slice(0, 60) }, emailRedirectTo: authPageUrl() }
    });
  }

  async function signIn(email, password) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.signInWithPassword({ email: String(email || '').trim(), password: password });
  }

  async function signInWithGoogle() {
    if (!isConfigured()) return { configured: false };
    // Never redirect to Supabase's Google authorize URL while the provider
    // is disabled — Supabase answers that with a raw 400 JSON page
    // ("Unsupported provider: provider is not enabled") instead of an
    // error the site can show. The button is hidden in that state too;
    // this guard is the backstop.
    if (!isGoogleSignInEnabled()) return { configured: true, error: { message: 'Google sign-in is not enabled yet. Please sign in with email instead.' } };
    var sb = await loadClient();
    // Google OAuth needs the provider enabled in the Supabase dashboard
    // (Authentication -> Providers -> Google) with a Google Cloud client.
    return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authPageUrl() } });
  }

  // True only when the site owner has enabled the Google provider in the
  // Supabase dashboard AND flipped googleSignInEnabled in config.js.
  function isGoogleSignInEnabled() {
    try {
      return getCfg().googleSignInEnabled === true;
    } catch (e) { return false; }
  }

  // Hide the "Continue with Google" section (button, divider, error, note)
  // on the current page while Google sign-in is disabled. Safe to call on
  // any page: it no-ops when the elements are absent.
  function applyGoogleSignInVisibility() {
    if (isGoogleSignInEnabled()) return;
    try {
      var btn = document.getElementById('authGoogleBtn');
      if (btn) btn.hidden = true;
      var err = document.getElementById('authGoogleError');
      if (err) err.hidden = true;
      var marked = document.querySelectorAll('[data-google-only]');
      for (var i = 0; i < marked.length; i++) marked[i].hidden = true;
    } catch (e) { /* never break sign-in for a visibility tweak */ }
  }

  async function signOut() {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.signOut({ scope: 'local' });
  }

  async function resendVerification(email) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.resend({ type: 'signup', email: String(email || '').trim(), options: { emailRedirectTo: authPageUrl() } });
  }

  async function resetPassword(email) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    // Supabase appends #access_token=...&type=recovery; auth.html detects
    // that hash and shows the set-new-password form.
    return sb.auth.resetPasswordForEmail(String(email || '').trim(), { redirectTo: authPageUrl() });
  }

  async function updatePassword(newPassword) {
    if (!isConfigured()) return { configured: false };
    var sb = await loadClient();
    return sb.auth.updateUser({ password: newPassword });
  }

  function isRefreshTokenError(err) {
    var code = String((err && err.code) || '');
    if (/^refresh_token_(not_found|already_used|expired|revoked)$/.test(code)) return true;
    var m = String((err && err.message) || err || '');
    return /invalid refresh token|refresh token (not found|expired|revoked|already used)/i.test(m);
  }

  async function getSession() {
    if (!isConfigured()) return { configured: false, session: null };
    var sb = await loadClient();
    var res = await sb.auth.getSession();
    if (res.error) {
      if (isRefreshTokenError(res.error)) {
        // Expired/invalid session: sign out cleanly ONCE and report it.
        // No silent retry loop — the caller shows "session expired, sign in again".
        // scope:'local' — an expired token on THIS device must not
        // revoke the user's sessions on every other device (the
        // supabase-js default signOut scope is global).
        try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { /* already signed out */ }
        return { configured: true, session: null, expired: true };
      }
      throw res.error;
    }
    return { configured: true, session: (res.data && res.data.session) || null };
  }

  // Never-throwing wrapper for page load: { configured, session, expired, error? }
  async function restoreSession() {
    if (!isConfigured()) return { configured: false, session: null, expired: false };
    try {
      return await getSession();
    } catch (e) {
      return { configured: true, session: null, expired: false, error: (e && e.message) || String(e) };
    }
  }

  // Returns a REAL unsubscribe function (fixed: the old version returned a
  // no-op because loadClient() is async). Call it on pagehide/unload.
  function onAuthChange(cb) {
    if (!isConfigured()) return function () {};
    var unsub = function () {};
    var cancelled = false;
    loadClient().then(function (sb) {
      if (cancelled) return;
      var sub = sb.auth.onAuthStateChange(function (event, session) { cb(session, event); });
      unsub = function () { sub.data.subscription.unsubscribe(); };
    }).catch(function () { /* client failed to load; nothing to subscribe to */ });
    return function () { cancelled = true; unsub(); };
  }

  // Role lookup: the separate user_roles table is the only source of truth
  // (the database-security model). Never trusts anything from the browser —
  // the value comes from the DB. Any miss (no row, table missing, query
  // error) fails CLOSED to plain 'user' rather than throwing and breaking
  // the admin gate. (V7.0: the old profiles.role fallback was removed —
  // the column no longer exists anywhere, so the fallback was dead code.)
  async function getUserRole(userId) {
    if (!isConfigured()) return { configured: false, role: null };
    if (!userId) return { configured: true, role: 'user' };
    var sb = await loadClient();
    try {
      var r = await sb.from('user_roles').select('role').eq('user_id', userId).maybeSingle();
      if (!r.error && r.data && r.data.role) return { configured: true, role: r.data.role };
    } catch (e) { /* table missing or query failed — fall through to 'user' */ }
    if (typeof console !== 'undefined' && console.warn) console.warn('getUserRole: no role found for user; treating as plain user.');
    return { configured: true, role: 'user' };
  }

  // Sync a guest's local favourites to their account after login.
  async function migrateGuestFavourites(localIds) {
    if (!isConfigured()) return { configured: false, migrated: 0 };
    var sb = await loadClient();
    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user || !localIds || !localIds.length) return { configured: true, migrated: 0 };
    // Dedupe: a duplicate id in one upsert batch makes Postgres reject
    // the whole statement (ON CONFLICT cannot affect a row twice).
    var uniqueIds = Array.from(new Set(localIds.filter(Boolean)));
    if (!uniqueIds.length) return { configured: true, migrated: 0 };
    var rows = uniqueIds.map(function (species_id) { return { user_id: user.id, species_id: species_id }; });
    var res = await sb.from('favourites').upsert(rows, { onConflict: 'user_id,species_id' });
    if (res.error) throw res.error;
    return { configured: true, migrated: rows.length };
  }

  // Sync guest collections (localStorage snake-menia-collections) to the cloud
  // collections + collection_items tables. Idempotent: a same-name collection
  // owned by the user is reused instead of duplicated; items upsert on the
  // (collection_id, species_id) key. Local data is kept as a fallback.
  async function migrateGuestCollections(localCollections) {
    if (!isConfigured()) return { configured: false, migrated: 0 };
    var sb = await loadClient();
    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user || !localCollections || !localCollections.length) return { configured: true, migrated: 0 };
    var migrated = 0;
    for (var i = 0; i < localCollections.length; i++) {
      var c = localCollections[i] || {};
      var name = String(c.name || '').trim().slice(0, 60);
      if (!name) continue;
      var ids = Array.isArray(c.speciesIds) ? Array.from(new Set(c.speciesIds.filter(Boolean))) : [];
      var colId = null;
      var existing = await sb.from('collections').select('id').eq('user_id', user.id).eq('name', name).maybeSingle();
      if (!existing.error && existing.data) colId = existing.data.id;
      if (!colId) {
        var ins = await sb.from('collections').insert({ user_id: user.id, name: name, is_public: false }).select('id').single();
        if (ins.error) continue;
        colId = ins.data.id;
      }
      if (ids.length) {
        var rows = ids.map(function (sid) { return { collection_id: colId, species_id: sid }; });
        var up = await sb.from('collection_items').upsert(rows, { onConflict: 'collection_id,species_id' });
        if (up.error) continue;
      }
      migrated++;
    }
    return { configured: true, migrated: migrated };
  }

  // Account deletion: there is NO service-role key in the browser, so the
  // server-side delete itself is an admin action. This only *requests* it:
  // it flags the profile (migration 005_auth.sql) and the caller erases local
  // data immediately. The UI must say "deletion requested — an admin will
  // complete it within 30 days", never "your account was deleted".
  async function requestAccountDeletion() {
    if (!isConfigured()) return { configured: false, requested: false };
    var sb = await loadClient();
    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user) return { configured: true, requested: false, error: 'Not signed in.' };
    var res = await sb.from('profiles').update({
      deletion_requested: true,
      deletion_requested_at: new Date().toISOString()
    }).eq('id', user.id).select('id');
    if (res.error) return { configured: true, requested: false, error: res.error.message };
    // An update matching zero rows (profile row missing) is not a
    // recorded request — never report success for it.
    if (!res.data || !res.data.length) return { configured: true, requested: false, error: 'Profile not found — deletion request was not recorded.' };
    return { configured: true, requested: true };
  }

  window.SnakeMeniaAuth = {
    isConfigured, loadClient, getInitError, getLastAuthEvent, redirectBase, authPageUrl,
    signUp, signIn, signInWithGoogle, signOut, resendVerification, resetPassword, updatePassword,
    getSession, restoreSession, onAuthChange, getUserRole,
    migrateGuestFavourites, migrateGuestCollections, requestAccountDeletion,
    isGoogleSignInEnabled, applyGoogleSignInVisibility
  };
})();
