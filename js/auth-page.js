// Snake Mania Premium — auth page wiring (Phase 3 CSP: moved verbatim
// from the inline <script> at the end of auth.html; no behaviour change).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var Auth = window.SnakeMeniaAuth;

  function show(el, on) { if (el) el.hidden = !on; }
  function err(id, msg) { var e = $(id); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; }
  var toastTimer = null;
  function toast(msg) { var t = $('toast'); if (!t) return; t.textContent = msg; t.hidden = false; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600); }
  // Move focus to a state panel's heading when the panel replaces the
  // form the user was interacting with (otherwise focus falls to <body>
  // and screen-reader / keyboard users lose their place).
  function focusPanel(id) {
    var panel = $(id);
    var target = panel && (panel.querySelector('h2[tabindex="-1"]') || panel);
    if (target && target.focus) target.focus();
  }
  function validEmail(input) {
    // novalidate forms skip native validation; type=email validity is
    // still available and catches typos before a doomed server round-trip.
    return input && input.value.trim() && input.checkValidity();
  }
  // Map Supabase auth errors to honest, specific copy. Raw messages are
  // never shown verbatim (they leak provider internals), and existence
  // of an account is never confirmed on reset/signup paths.
  function authErrorMessage(error, fallback) {
    var m = String((error && error.message) || '');
    var code = String((error && error.code) || '');
    if (code === 'email_not_confirmed' || /email not confirmed/i.test(m)) return 'email-not-confirmed';
    if (code === 'invalid_credentials' || /invalid login credentials/i.test(m)) return 'Sign-in failed. Check your email and password' + (Auth && Auth.isGoogleSignInEnabled && Auth.isGoogleSignInEnabled() ? ', or use Google sign-in.' : '.');
    if (code === 'weak_password' || /password.*(weak|too short|at least)/i.test(m)) return 'That password is too weak. Use at least 8 characters with a mix of letters and numbers.';
    if (code === 'same_password' || /same.*password|different from the old/i.test(m)) return 'The new password must be different from your current password.';
    if (/rate limit|too many|over_email_send_rate_limit/i.test(m + ' ' + code)) return 'Too many attempts. Wait a minute and try again.';
    if (/failed to fetch|network/i.test(m)) return 'Could not reach the account service. Check your connection and try again.';
    return fallback;
  }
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
    var textEl = $('authCheckEmailText');
    if (textEl && textEl.focus) textEl.focus();
  }

  // Tabs (shared by dialog + page markup)
  function setTab(name) {
    document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
      var on = b.dataset.authTab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1; // roving tabindex (tab pattern)
    });
    show($('authSigninForm'), name === 'signin');
    show($('authSignupForm'), name === 'signup');
    show($('authForgotForm'), name === 'forgot');
    show($('authCheckEmail'), false);
  }
  var authTabs = Array.prototype.slice.call(document.querySelectorAll('[data-auth-tab]'));
  authTabs.forEach(function (b, i) {
    b.addEventListener('click', function () { setTab(b.dataset.authTab); });
    b.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % authTabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + authTabs.length) % authTabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = authTabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      setTab(authTabs[j].dataset.authTab);
      authTabs[j].focus();
    });
  });
  document.querySelectorAll('[data-show-pw]').forEach(function (b) {
    b.addEventListener('click', function () {
      var inp = $(b.dataset.showPw);
      if (!inp) return;
      inp.type = inp.type === 'password' ? 'text' : 'password';
      var showing = inp.type === 'text';
      b.textContent = showing ? 'Hide' : 'Show';
      b.setAttribute('aria-pressed', String(showing));
      b.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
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
    ['type', 'error', 'error_code', 'error_description', 'code', 'token_hash'].forEach(function (k) {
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
    // Strip the hash AND any sensitive query params (?code= PKCE codes,
    // token_hash, error details) so credentials never linger in the
    // address bar, history, or a copied/shared URL. Unrelated query
    // params are preserved.
    var q = new URLSearchParams(location.search);
    ['code', 'token_hash', 'type', 'error', 'error_code', 'error_description'].forEach(function (k) { q.delete(k); });
    var qs = q.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }

  var formsWired = false;
  // Wire every form/button exactly once, BEFORE awaiting session restore:
  // restore can take seconds (client library + network), and a submit in
  // that window used to do a native form submission and reload the page,
  // losing everything the user typed.
  function wireForms() {
    if (formsWired) return;
    formsWired = true;

    $('recoveryForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var p1 = $('recoveryPassword').value, p2 = $('recoveryPassword2').value;
      if (p1.length < 8) { err('recoveryError', 'Password must be at least 8 characters.'); $('recoveryPassword').focus(); return; }
      if (p1 !== p2) { err('recoveryError', 'The two passwords do not match.'); $('recoveryPassword2').focus(); return; }
      err('recoveryError', '');
      setSubmitDisabled('recoveryForm', true);
      try {
        var res = await Auth.updatePassword(p1);
        if (res.error) { err('recoveryError', authErrorMessage(res.error, 'Could not update the password. The link may have expired — request a new one.')); setSubmitDisabled('recoveryForm', false); return; }
        show($('recoveryOk'), true);
        setTimeout(function () { location.href = 'index.html'; }, 2000);
      } catch (ex) { err('recoveryError', authErrorMessage(ex, 'Could not update the password.')); setSubmitDisabled('recoveryForm', false); }
    });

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

    $('authSigninForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var emailInput = $('authSigninEmail');
      var email = emailInput.value.trim();
      var pw = $('authSigninPassword').value;
      if (!email || !pw) { err('authSigninError', 'Enter your email and password.'); return; }
      if (!validEmail(emailInput)) { err('authSigninError', 'Enter a valid email address.'); emailInput.focus(); return; }
      err('authSigninError', '');
      setSubmitDisabled('authSigninForm', true);
      try {
        var res = await Auth.signIn(email, pw);
        if (res.error) {
          var msg = authErrorMessage(res.error, 'Sign-in failed. Check your email and password.');
          setSubmitDisabled('authSigninForm', false);
          if (msg === 'email-not-confirmed') {
            // Offer the resend path instead of a dead-end error.
            showCheckEmail(email, 'verify', 'Your email is not verified yet. We can resend the verification link to ' + email + '.');
          } else {
            err('authSigninError', msg);
          }
          return;
        }
        if (!res.data || !res.data.session) { err('authSigninError', 'Sign-in did not complete. Please try again.'); setSubmitDisabled('authSigninForm', false); return; }
        toast('Signed in — welcome back!');
        setTimeout(function () { location.href = 'index.html'; }, 600);
      } catch (ex) { err('authSigninError', authErrorMessage(ex, 'Sign-in failed. Please try again.')); setSubmitDisabled('authSigninForm', false); }
    });
    $('authSignupForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var name = $('authSignupName').value.trim();
      var emailInput = $('authSignupEmail');
      var email = emailInput.value.trim();
      var pw = $('authSignupPassword').value;
      if (!email || pw.length < 8) { err('authSignupError', 'Enter an email and a password of at least 8 characters.'); return; }
      if (!validEmail(emailInput)) { err('authSignupError', 'Enter a valid email address.'); emailInput.focus(); return; }
      err('authSignupError', '');
      // Disable the button while the request is in flight: a double-click
      // sends two signup emails, and each new email invalidates the previous
      // verification token (the earlier link then fails with otp_expired).
      setSubmitDisabled('authSignupForm', true);
      try {
        var res = await Auth.signUp(email, pw, name);
        if (res.error) { err('authSignupError', authErrorMessage(res.error, 'Could not create the account. Check the details and try again.')); setSubmitDisabled('authSignupForm', false); return; }
        if (res.data && res.data.session) { toast('Account created — welcome!'); setTimeout(function () { location.href = 'index.html'; }, 600); return; }
        showCheckEmail(email, 'verify', 'Check your email — we sent a verification link to ' + email + '. Open it to finish creating your account.');
        setSubmitDisabled('authSignupForm', false);
      } catch (ex) { err('authSignupError', authErrorMessage(ex, 'Could not create the account.')); setSubmitDisabled('authSignupForm', false); }
    });
    $('authForgotForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var emailInput = $('authForgotEmail');
      var email = emailInput.value.trim();
      if (!email) { err('authForgotError', 'Enter your email address.'); return; }
      if (!validEmail(emailInput)) { err('authForgotError', 'Enter a valid email address.'); emailInput.focus(); return; }
      err('authForgotError', '');
      setSubmitDisabled('authForgotForm', true);
      try {
        var res = await Auth.resetPassword(email);
        if (res.error) { err('authForgotError', authErrorMessage(res.error, 'Could not send the reset link.')); setSubmitDisabled('authForgotForm', false); return; }
        showCheckEmail(email, 'reset', 'If an account exists for ' + email + ', a password-reset link is on its way.');
        setSubmitDisabled('authForgotForm', false);
      } catch (ex) { err('authForgotError', authErrorMessage(ex, 'Could not send the reset link.')); setSubmitDisabled('authForgotForm', false); }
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
      var statusEl = $('authResendError');
      try {
        var r = kind === 'reset' ? await Auth.resetPassword(email) : await Auth.resendVerification(email);
        // Success must not render in error styling (or vice versa).
        if (statusEl) statusEl.className = r.error ? 'auth-error' : 'auth-ok';
        err('authResendError', r.error
          ? 'Could not resend yet. Wait a minute and try again.'
          : (kind === 'reset' ? 'Password-reset email resent to ' : 'Verification email resent to ') + email + '.');
      } catch (e) {
        if (statusEl) statusEl.className = 'auth-error';
        err('authResendError', 'Could not resend yet. Wait a minute and try again.');
      }
      setTimeout(function () { _resend.disabled = false; }, 60000);
    });
    $('authGoogleBtn').addEventListener('click', async function () {
      err('authGoogleError', '');
      var googleBtn = $('authGoogleBtn');
      if (googleBtn) googleBtn.disabled = true;
      try {
        var res = await Auth.signInWithGoogle();
        if (res.error) { err('authGoogleError', authErrorMessage(res.error, res.error.message || 'Google sign-in is not available.')); if (googleBtn) googleBtn.disabled = false; }
        else if (!res.data || !res.data.url) {
          // No redirect happened and no error was reported: do not leave
          // the button disabled forever with no explanation.
          err('authGoogleError', 'Google sign-in did not start. Please try again, or sign in with email.');
          if (googleBtn) googleBtn.disabled = false;
        }
      } catch (ex) { err('authGoogleError', authErrorMessage(ex, 'Google sign-in is not available.')); if (googleBtn) googleBtn.disabled = false; }
    });
  }

  async function init() {
    var menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      var nav = $('mainNav'); var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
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

    wireForms();

    var params = hashParams();
    var linkError = authLinkErrorMessage(params);
    var isRecovery = !linkError && params.type === 'recovery' && params.access_token;
    var isVerification = !linkError && (params.type === 'signup' || params.type === 'email' || params.type === 'invite') && params.access_token;
    // PKCE callbacks arrive as ?code=... with no type; whether it was a
    // recovery or a verification is known only from the auth event the
    // client fires while exchanging the code (see getLastAuthEvent).
    var isPkceCallback = !linkError && !!params.code;
    // Message to show on the sign-in form once the normal forms are wired
    // (error link / dead recovery or verification link). The hash is
    // cleared only after the message is captured — never silently wiped.
    var pendingSigninError = linkError;

    // Restore the session — supabase-js reads the tokens from the URL
    // (detectSessionInUrl) when the client is created.
    var restored;
    try { restored = await Auth.restoreSession(); } catch (e) { restored = { session: null, error: (e && e.message) || String(e) }; }

    if (!isRecovery && restored.session && Auth.getLastAuthEvent &&
        Auth.getLastAuthEvent() === 'PASSWORD_RECOVERY') {
      isRecovery = true;
    }

    if (isRecovery && restored.session) {
      // The recovery form is only usable with the session the recovery
      // link establishes; without one updatePassword cannot work, so a
      // dead link falls through to the sign-in form with an explanation
      // instead of showing a form that can only fail.
      show($('authCard'), false);
      show($('recoveryState'), true);
      clearAuthHash();
      focusPanel('recoveryState');
      return;
    }
    if (isRecovery && !restored.session) {
      pendingSigninError = 'That password-reset link did not sign you in — it may have expired or was already used. Sign in below, or request a new reset link with “Forgot password”.';
    }

    if ((isVerification || isPkceCallback) && restored.session && !isRecovery) {
      clearAuthHash();
      show($('authCard'), false);
      show($('verifiedState'), true);
      focusPanel('verifiedState');
      setTimeout(function () { location.href = 'index.html'; }, 2500);
      return;
    }
    if (isVerification && !restored.session) {
      pendingSigninError = 'That verification link did not sign you in — it may have expired. Sign in below, or request a new link.';
    }
    if (isPkceCallback && !restored.session) {
      pendingSigninError = 'That sign-in link did not sign you in. If you opened it in a different browser or on another device, request a new link from this browser, or sign in below.';
    }

    clearAuthHash();
    if (restored.session) {
      show($('authCard'), false);
      show($('signedInState'), true);
      $('signedInText').textContent = 'Signed in as ' + (restored.session.user.email || 'member') + '.' +
        (pendingSigninError ? ' ' + pendingSigninError : '');
      return;
    }
    if (pendingSigninError) {
      show($('authCard'), true);
      err('authSigninError', pendingSigninError);
    } else if (restored.expired) {
      err('authSigninError', 'Your session expired. Please sign in again.');
    } else if (restored.error) {
      // Client library / network failure: say so instead of presenting a
      // normal-looking form whose first submit mysteriously fails. The
      // forms stay wired — submitting retries the client load.
      err('authSigninError', 'The account service could not be reached just now. Check your connection and try signing in — it will retry.');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
