// Snake Mania Premium — shared mobile-nav toggle.
(function () {
  'use strict';
  var btn = document.getElementById('menuToggle');
  var nav = document.getElementById('mainNav');
  if (!btn || !nav || btn.dataset.navToggleWired) return;
  btn.dataset.navToggleWired = 'true';
  function close() {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open navigation');
  }
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); }
  });
})();
(function(){var b=document.querySelector('.nav-more-btn'),m=document.querySelector('.nav-more-menu');if(!b||!m)return;b.addEventListener('click',function(){var o=m.hidden;m.hidden=!o;b.setAttribute('aria-expanded',String(o));if(o)m.querySelector('a').focus()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){m.hidden=true;b.setAttribute('aria-expanded','false');b.focus()}});m.addEventListener('click',function(){m.hidden=true;b.setAttribute('aria-expanded','false')})})();
