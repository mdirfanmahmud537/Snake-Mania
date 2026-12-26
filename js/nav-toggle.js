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
(function(){var b=document.querySelector('.nav-more-btn'),m=document.querySelector('.nav-more-menu');if(!b||!m||b.dataset.moreWired)return;b.dataset.moreWired='true';function close(focus){m.hidden=true;b.setAttribute('aria-expanded','false');if(focus)b.focus()}function open(){m.hidden=false;b.setAttribute('aria-expanded','true')}b.addEventListener('click',function(e){e.stopPropagation();m.hidden?open():close(false)});b.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();open();var a=m.querySelector('a');if(a)a.focus()}else if(e.key==='Escape'&&!m.hidden){e.preventDefault();close(true)}});document.addEventListener('click',function(e){if(!m.hidden&&!e.target.closest('.nav-more'))close(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)close(true)});m.addEventListener('click',function(e){if(e.target.closest('a'))close(false)});})();
