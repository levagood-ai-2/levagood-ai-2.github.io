// The menu at the top of every page. It marks the page you're on, says "Your account" once you're signed in, and closes itself when you're done with it. The links work without this.
(function(){
  'use strict';
  var N = document.querySelector('.site-nav'), M = N && N.querySelector('.sn-more'); if (!M) return;
  var S = M.querySelector('summary'), all = function(q){ return [].slice.call(N.querySelectorAll(q)); }, get = function(k){ try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  var page = function(p){ return p.split('/').pop().replace(/\.html$/, '') || 'index'; }, here = page(location.pathname);
  all('a[href]').forEach(function(a){ var h = a.getAttribute('href'); if (h.indexOf('#') < 0 && !a.classList.contains('sn-logo') && page(h) === here) a.setAttribute('aria-current', 'page'); });
  if (N.querySelector('.sn-rest a[aria-current]:not(.sn-acct)')) M.setAttribute('data-here', '');
  // "Sign in" turns into "Your account", up here, in the footer and anywhere else on the page. The account page calls this when somebody signs in or out
  function who(){
    var on = !!get('leva_session');
    [].forEach.call(document.querySelectorAll('[data-signin]'), function(a){ if (!a.hasAttribute('data-out')) a.setAttribute('data-out', a.textContent); a.textContent = on ? 'Your account' : a.getAttribute('data-out'); });
    all('[data-admin]').forEach(function(a){ a.hidden = !(on && get('leva_role') === 'admin'); });
  }
  who(); window.addEventListener('storage', who); window.siteNav = {who: who};
  // it closes when you pick something, tap somewhere else, tab past the end of it, or press Escape
  function shut(back){ if (!M.open) return; M.open = false; if (back) S.focus(); }
  document.addEventListener('click', function(e){ if (!M.contains(e.target) || e.target.closest('.sn-sheet a')) shut(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && M.open){ e.stopPropagation(); shut(true); } }, true);
  M.addEventListener('focusout', function(e){ if (e.relatedTarget && !M.contains(e.relatedTarget)) shut(); });
  // on a computer it opens when you point at it, so a click right after that doesn't shut it again
  var wide = window.matchMedia('(min-width: 1080px)'), t = 0, mouse = function(e){ return e.pointerType === 'mouse' && wide.matches; };
  M.addEventListener('pointerenter', function(e){ if (mouse(e)){ clearTimeout(t); M.open = true; M.at = Date.now(); } });
  M.addEventListener('pointerleave', function(e){ if (mouse(e)) t = setTimeout(shut, 240); });
  S.addEventListener('click', function(e){ if (M.open && wide.matches && Date.now() - (M.at || 0) < 700) e.preventDefault(); });
})();
