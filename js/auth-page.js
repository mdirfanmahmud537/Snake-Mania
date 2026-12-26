// Snake Mania Premium — auth page wiring (Phase 3 CSP: moved verbatim
// from the inline <script> at the end of auth.html; no behaviour change).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var Auth = window.SnakeMeniaAuth;

  function show(el, on) { if (el) el.hidden = !on; }
  function err(id, msg) { var e = $(id); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; }
  function toast(msg) { var t = $('toast'); if (!t) return; t.textContent = msg; t.hidden = false; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600); }
  // Disable a form's submit button while its request is in flight (a
  // double-submit sends duplicate auth emails, and each new email
  // invalidates the previous link). Returns the button so the caller can
  // re-enable it on failure; on a redirect the button stays disabled.
  function setSubmitDisabled(formId, disabled) {
    var form = $(formId);
    var btn = form && form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = disabled;
    return btn;
  }
  // Which email the shared check-email panel is waiting on, and for what:
  // 'verify' (signup) vs 'reset' (password reset). Resend must repeat the
  // SAME kind of email — resending a signup verification after a reset
  // request sends the wrong link (and can error for an existing account).
  var pendingEmail = null;
  var pendingKind = null;
  function showCheckEmail(email, kind, text) {
    pendingEmail = email;
    pendingKind = kind;
    window.__smPendingVerifyEmail = kind === 'verify' ? email : null;
    show($('authSignupForm'), false);
    show($('authForgotForm'), false);
    show($('authCheckEmail'), true);
    $('authCheckEmailText').textContent = text;
    var resendBtn = $('authResendBtn');
    if (resendBtn) resendBtn.textContent = kind === 'reset' ? 'Resend password-reset email' : 'Resend verification email';
    err('authResendError', '');
  }

  // Tabs (shared by dialog + page markup)
  function setTab(name) {
    document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
      var on = b.dataset.authTab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    show($('authSigninForm'), name === 'signin');
    show($('authSignupForm'), name === 'signup');
    show($('authForgotForm'), name === 'forgot');
    show($('authCheckEmail'), false);
  }
  document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.dataset.authTab); });
  });
  document.querySelectorAll('[data-show-pw]').forEach(function (b) {
    b.addEventListener('click', function () {
      var inp = $(b.dataset.showPw);
      if (!inp) return;
      inp.type = inp.type === 'password' ? 'text' : 'password';
      b.textContent = inp.type === 'password' ? 'Show' : 'Hide';
    });
  });

  // Recovery / verification links arrive as a URL hash: #access_token=...&type=recovery
  // (or type=signup / type=email for verification). Consume the hash so the
  // tokens never linger in the address bar or browser history.
  function hashParams() {
    var out = {};
    // URLSearchParams decodes '+' as space and keeps '=' inside values —
    // both occur in Supabase error_description text.
    try {
      new URLSearchParams((location.hash || '').replace(/^#/, '')).forEach(function (v, k) { out[k] = v; });
    } catch (e) { /* malformed hash — treat as no params */ }
    var q = new URLSearchParams(location.search);
    ['type', 'error', 'error_code', 'error_description'].forEach(function (k) {
      if (!out[k] && q.get(k)) out[k] = q.get(k);
    });
    return out;
  }
  // A failed auth link (expired / already used) redirects back with
  // #error=...&error_code=otp_expired&error_description=... and NO token.
  // Surface it instead of silently wiping the hash and showing a plain
  // sign-in form that explains nothing.
  function authLinkErrorMessage(params) {
    if (!params.error && !params.error_description && !params.error_code) return '';
    var detail = String(params.error_description || '').trim();
    if (params.error_code === 'otp_expired' || /expired|invalid/i.test(detail)) {
      return 'That link has expired or was already used. Sign in below, or request a new link with “Forgot password” / by signing up again.';
    }
    return 'That sign-in link could not be used' + (detail ? ': ' + detail : '') + '. Sign in below, or request a new link.';
  }
  function clearAuthHash() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }

  async function init() {
    var menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      var nav = $('mainNav'); var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      
    });

    if (!Auth || !Auth.isConfigured()) {
      show($('unconfiguredState'), true);
      show($('authCard'), false);
      return;
    }

    // Hide the Google button while the Google provider is disabled in
    // Supabase (otherwise it dead-ends on a raw "provider is not enabled"
    // error page). Email sign-in is unaffected.
    if (Auth.applyGoogleSignInVisibility) Auth.applyGoogleSignInVisibility();

    var params = hashParams();
    var linkError = authLinkErrorMessage(params);
    var isRecovery = !linkError && params.type === 'recovery' && params.access_token;
    var isVerification = !linkError && (params.type === 'signup' || params.type === 'email' || params.type === 'invite') && params.access_token;
    // Message to show on the sign-in form once the normal forms are wired
    // (error link / dead recovery or verification link). The hash is
    // cleared only after the message is captured — never silently wiped.
    var pendingSigninError = linkError;

    // Restore the session first — supabase-js reads the tokens from the URL
    // (detectSessionInUrl) when the client is created.
    var restored;
    try { restored = await Auth.restoreSession(); } catch (e) { restored = { session: null }; }

    if (isRecovery && restored.session) {
      // The recovery form is only usable with the session the recovery
      // link establishes; without one updatePassword cannot work, so a
      // dead link falls through to the sign-in form with an explanation
      // instead of showing a form that can only fail.
      show($('authCard'), false);
      show($('recoveryState'), true);
      clearAuthHash();
      $('recoveryForm').addEventListener('submit', async function (e) {
        e.preventDefault();
        var p1 = $('recoveryPassword').value, p2 = $('recoveryPassword2').value;
        if (p1.length < 8) { err('recoveryError', 'Password must be at least 8 characters.'); return; }
        if (p1 !== p2) { err('recoveryError', 'The two passwords do not match.'); return; }
        err('recoveryError', '');
        setSubmitDisabled('recoveryForm', true);
        try {
          var res = await Auth.updatePassword(p1);
          if (res.error) { err('recoveryError', res.error.message || 'Could not update the password. The link may have expired — request a new one.'); setSubmitDisabled('recoveryForm', false); return; }
          show($('recoveryOk'), true);
          setTimeout(function () { location.href = 'index.html'; }, 2000);
        } catch (ex) { err('recoveryError', (ex && ex.message) || 'Could not update the password.'); setSubmitDisabled('recoveryForm', false); }
      });
      return;
    }
    if (isRecovery && !restored.session) {
      pendingSigninError = 'That password-reset link did not sign you in — it may have expired or was already used. Sign in below, or request a new reset link with “Forgot password”.';
    }

    if (isVerification && restored.session) {
      clearAuthHash();
      show($('authCard'), false);
      show($('verifiedState'), true);
      setTimeout(function () { location.href = 'index.html'; }, 2500);
      return;
    }
    if (isVerification && !restored.session) {
      pendingSigninError = 'That verification link did not sign you in — it may have expired. Sign in below, or request a new link.';
    }

    clearAuthHash();
    if (restored.session) {
      show($('authCard'), false);
      show($('signedInState'), true);
      $('signedInText').textContent = 'Signed in as ' + (restored.session.user.email || 'member') + '.' +
        (pendingSigninError ? ' ' + pendingSigninError : '');
      $('authPageSignOut').addEventListener('click', async function () {
        var signOutBtn = $('authPageSignOut');
        if (signOutBtn) signOutBtn.disabled = true;
        // Verify the session is actually gone before reloading (same fix
        // as the dashboard sign-out: a failed sign-out must not silently
        // leave the user signed in).
        try { await Auth.signOut(); } catch (e) { /* verify below */ }
        var stillSignedIn = false;
        try {
          var s = await Auth.getSession();
          stillSignedIn = !!(s && s.session);
        } catch (e) { stillSignedIn = false; }
        if (stillSignedIn) {
          try { await Auth.signOut(); } catch (e2) { /* verify below */ }
          try {
            var s2 = await Auth.getSession();
            stillSignedIn = !!(s2 && s2.session);
          } catch (e3) { stillSignedIn = false; }
        }
        if (stillSignedIn) {
          $('signedInText').textContent = 'Sign-out did not complete — please try again.';
          if (signOutBtn) signOutBtn.disabled = false;
          return;
        }
        location.reload();
      });
      return;
    }
    if (pendingSigninError) {
      show($('authCard'), true);
      err('authSigninError', pendingSigninError);
    } else if (restored.expired) {
      err('authSigninError', 'Your session expired. Please sign in again.');
    }

    // Normal forms
    $('authSigninForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = $('authSigninEmail').value.trim();
      var pw = $('authSigninPassword').value;
      if (!email || !pw) { err('authSigninError', 'Enter your email and password.'); return; }
      err('authSigninError', '');
      setSubmitDisabled('authSigninForm', true);
      try {
        var res = await Auth.signIn(email, pw);
        if (res.error) { err('authSigninError', 'Sign-in failed. Check your email and password, or use Google sign-in.'); setSubmitDisabled('authSigninForm', false); return; }
        toast('Signed in — welcome back!');
        setTimeout(function () { location.href = 'index.html'; }, 600);
      } catch (ex) { err('authSigninError', 'Sign-in failed. Please try again.'); setSubmitDisabled('authSigninForm', false); }
    });
    $('authSignupForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var name = $('authSignupName').value.trim();
      var email = $('authSignupEmail').value.trim();
      var pw = $('authSignupPassword').value;
      if (!email || pw.length < 8) { err('authSignupError', 'Enter an email and a password of at least 8 characters.'); return; }
      err('authSignupError', '');
      // Disable the button while the request is in flight: a double-click
      // sends two signup emails, and each new email invalidates the previous
      // verification token (the earlier link then fails with otp_expired).
      setSubmitDisabled('authSignupForm', true);
      try {
        var res = await Auth.signUp(email, pw, name);
        if (res.error) { err('authSignupError', 'Could not create the account. Check the details and try again.'); setSubmitDisabled('authSignupForm', false); return; }
        if (res.data && res.data.session) { toast('Account created — welcome!'); setTimeout(function () { location.href = 'index.html'; }, 600); return; }
        showCheckEmail(email, 'verify', 'Check your email — we sent a verification link to ' + email + '. Open it to finish creating your account.');
        setSubmitDisabled('authSignupForm', false);
      } catch (ex) { err('authSignupError', (ex && ex.message) || 'Could not create the account.'); setSubmitDisabled('authSignupForm', false); }
    });
    $('authForgotForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = $('authForgotEmail').value.trim();
      if (!email) { err('authForgotError', 'Enter your email address.'); return; }
      err('authForgotError', '');
      setSubmitDisabled('authForgotForm', true);
      try {
        var res = await Auth.resetPassword(email);
        if (res.error) { err('authForgotError', res.error.message || 'Could not send the reset link.'); setSubmitDisabled('authForgotForm', false); return; }
        showCheckEmail(email, 'reset', 'If an account exists for ' + email + ', a password-reset link is on its way.');
        setSubmitDisabled('authForgotForm', false);
      } catch (ex) { err('authForgotError', (ex && ex.message) || 'Could not send the reset link.'); setSubmitDisabled('authForgotForm', false); }
    });
    var _resend = $('authResendBtn');
    if (_resend) _resend.addEventListener('click', async function () {
      // Repeat the same kind of email that was just sent: after a password
      // reset this must call resetPassword again, never the signup
      // verification resend.
      var kind = pendingKind || (window.__smPendingVerifyEmail ? 'verify' : null);
      var email = pendingEmail || window.__smPendingVerifyEmail ||
        (kind === 'verify' && $('authSignupEmail') && $('authSignupEmail').value.trim());
      if (!email || !kind) return;
      if (kind === 'reset' && !Auth.resetPassword) return;
      if (kind === 'verify' && !Auth.resendVerification) return;
      _resend.disabled = true;
      try {
        var r = kind === 'reset' ? await Auth.resetPassword(email) : await Auth.resendVerification(email);
        err('authResendError', r.error
          ? 'Could not resend yet. Wait a minute and try again.'
          : (kind === 'reset' ? 'Password-reset email resent to ' : 'Verification email resent to ') + email + '.');
      } catch (e) { err('authResendError', 'Could not resend yet. Wait a minute and try again.'); }
      setTimeout(function () { _resend.disabled = false; }, 60000);
    });
    $('authGoogleBtn').addEventListener('click', async function () {
      err('authGoogleError', '');
      var googleBtn = $('authGoogleBtn');
      if (googleBtn) googleBtn.disabled = true;
      try {
        var res = await Auth.signInWithGoogle();
        if (res.error) { err('authGoogleError', res.error.message || 'Google sign-in is not available. The Google provider may not be enabled in Supabase.'); if (googleBtn) googleBtn.disabled = false; }
      } catch (ex) { err('authGoogleError', (ex && ex.message) || 'Google sign-in is not available.'); if (googleBtn) googleBtn.disabled = false; }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
