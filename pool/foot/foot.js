// The deep end at the bottom of every page. It goes by your clock, the same as the pool does: a film of the daytime, or a picture of the pool at sundown. The film only loads if you get down here, and it stops when you leave.
(function(){
  'use strict';
  var F = document.querySelector('footer.deep'), P = F && F.querySelector('.deep-pic'), H = new Date().getHours(), want = new URLSearchParams(location.search), t = want.get('time') || (H >= 7 && H < 20 ? 'day' : 'night');
  // the page you're on
  var page = function(p){ return p.split('/').pop().replace(/\.html$/, '') || 'index'; }, on = page(location.pathname);
  if (F) [].forEach.call(F.querySelectorAll('.deep-cols li a'), function(a){ var h = a.getAttribute('href'); if (!/[#?:]/.test(h) && page(h) === on) a.setAttribute('aria-current', 'page'); });
  // the arcade in the guard shack still runs: index.html?play=1 starts it
  if (window.siStart && want.get('play') === '1' && !window.matchMedia('(pointer:coarse)').matches) setTimeout(window.siStart, 900);
  if (!P) return; var img = P.querySelector('img'), src = P.querySelector('source'), v = P.querySelector('video'), b = F.querySelector('.deep-stop'), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, off = false, here = false, name = t === 'night' ? 'eve' : 'day', D = P.getAttribute('data-dir');
  if (name === 'eve'){ if (src) src.srcset = D + 'eve-m.webp'; img.src = D + 'eve.webp'; }
  function roll(){ if (!v || !v.src) return; if (here && !off){ var p = v.play(); if (p && p.catch) p.catch(function(){}); } else v.pause(); }
  if (b) b.addEventListener('click', function(){ off = !off; b.textContent = off ? 'Play the film' : 'Pause'; roll(); });
  if (!window.IntersectionObserver || !v || name === 'eve' || calm || (navigator.connection && navigator.connection.saveData)) return;
  new IntersectionObserver(function(L){ here = L[0].isIntersecting; if (here && !v.src){ v.addEventListener('playing', function(){ v.classList.add('up'); if (b) b.hidden = false; }, {once: true}); v.src = D + name + (window.innerWidth < 680 ? '-m' : '') + '.mp4'; } roll(); }, {rootMargin: '120px 0px'}).observe(P);
})();
