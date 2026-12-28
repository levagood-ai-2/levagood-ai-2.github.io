// The pool page's own moving parts: the five lanes up top, the menu board, your numbers out of the game, and the badges on the corkboard.
// The old map, the radio, the chat and the crew card run on their own scripts, the same as they always have.
(function(){
  'use strict';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, q = function(s, r){ return (r || document).querySelector(s); }, all = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------------- the same spot in five versions of the game, one to a lane ----------------
  var E = q('.eras');
  if (E) (function(){
    var pics = all('.era', E), ropes = all('.rope', E), tabs = all('.era-btns button', E), says = all('.era-say>span', E), film = q('video', E), stopBtn = q('.film-btn', E), on = 5, timers = [], want = 0, off = false, seen = true;
    function lay(){
      var W = E.clientWidth, slim = W < 760 ? Math.max(33, W * 0.088) : Math.max(74, Math.min(150, W * 0.088)), x = [0]; for (var i = 1; i <= 5; i++) x.push(i === 5 ? W : x[i - 1] + (i === on ? W - slim * 4 : slim));
      pics.forEach(function(p){ var k = +p.getAttribute('data-i'); p.style.setProperty('--a', x[k - 1] + 'px'); p.style.setProperty('--b', x[k] + 'px'); });
      E.style.setProperty('--s1', slim + 'px'); ropes.forEach(function(r, i){ r.style.setProperty('--x', x[i + 1] + 'px'); });
      tabs.forEach(function(b, i){ b.style.setProperty('--x', x[i] + 'px'); b.style.setProperty('--w', (x[i + 1] - x[i]) + 'px'); b.setAttribute('aria-pressed', i + 1 === on ? 'true' : 'false'); });
      says.forEach(function(s, i){ s.classList.toggle('on', i + 1 === on); });
    }
    function open(i){ if (i === on) return; on = i; lay(); roll(); }
    function hush(){ timers.forEach(clearTimeout); timers = []; }
    // the living one is a film. It only runs while you can see it
    function roll(){ if (!film) return; if (!off && !calm && on === 5 && seen && film.src){ var p = film.play(); if (p && p.catch) p.catch(function(){}); } else film.pause(); }
    function load(){ if (!film || film.src || calm || (navigator.connection && navigator.connection.saveData)) return; film.addEventListener('playing', function(){ film.classList.add('up'); if (stopBtn) stopBtn.hidden = false; }, {once: true}); film.src = film.getAttribute(E.clientWidth / E.clientHeight < 0.8 ? 'data-tall' : 'data-src'); roll(); }
    if (stopBtn) stopBtn.addEventListener('click', function(){ off = !off; stopBtn.textContent = off ? 'Play the film' : 'Pause'; roll(); });
    tabs.forEach(function(b, i){
      b.addEventListener('click', function(){ hush(); clearTimeout(want); open(i + 1); }); b.addEventListener('focus', function(){ if (b.matches(':focus-visible')){ hush(); open(i + 1); } });
      b.addEventListener('pointerenter', function(e){ if (e.pointerType !== 'mouse') return; clearTimeout(want); want = setTimeout(function(){ hush(); open(i + 1); }, 130); }); b.addEventListener('pointerleave', function(){ clearTimeout(want); });
      b.addEventListener('keydown', function(e){ var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); tabs[Math.max(0, Math.min(4, i + d))].focus(); hush(); open(Math.max(1, Math.min(5, i + 1 + d))); });
    });
    window.addEventListener('resize', lay); if (window.ResizeObserver) new ResizeObserver(lay).observe(E);
    if (window.IntersectionObserver) new IntersectionObserver(function(L){ seen = L[0].isIntersecting; roll(); }, {threshold: 0.15}).observe(E);
    // the first time you come by, it plays through: September, October, November, now
    var shown = false; try { shown = sessionStorage.getItem('pool_lanes') === '1'; } catch (e) {}
    if (!calm && !shown && window.scrollY < 40){
      E.classList.add('still'); on = 1; lay(); void E.offsetWidth; E.classList.remove('still');
      var imgs = pics.filter(function(p){ return p.tagName === 'IMG'; }), go = false, start = function(){ if (go) return; go = true; try { sessionStorage.setItem('pool_lanes', '1'); } catch (e) {} [2, 3, 4, 5].forEach(function(i, k){ timers.push(setTimeout(function(){ open(i); }, 1100 + k * 850)); }); };
      Promise.all(imgs.map(function(p){ return p.decode ? p.decode().catch(function(){}) : 0; })).then(start); setTimeout(start, 3500);
    } else lay();
    if (document.readyState === 'complete') setTimeout(load, 400); else window.addEventListener('load', function(){ setTimeout(load, 400); });
  })();

  // ---------------- the menu board: point at something and there's its picture ----------------
  var M = q('.menu'), lit = M && q('.lit', M);
  if (lit) (function(){
    var rows = all('.rows a', M), box = q('.lit-p', lit), say = q('figcaption span', lit), go = q('figcaption a', lit), made = {}, wide = window.matchMedia('(min-width: 901px)');
    function pic(a){ var k = a.getAttribute('data-pic'); if (!made[k]){ var im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = 'pool/game/' + k + '.webp'; if (a.getAttribute('data-at')) im.style.objectPosition = a.getAttribute('data-at'); box.appendChild(im); made[k] = im; } return made[k]; }
    function show(a){ if (!wide.matches || a.classList.contains('on')) return; rows.forEach(function(r){ r.classList.toggle('on', r === a); }); var im = pic(a), flip = function(){ if (!a.classList.contains('on')) return; for (var k in made) made[k].classList.toggle('on', made[k] === im); }; if (im.complete) flip(); else im.onload = flip; say.textContent = a.getAttribute('data-say'); go.href = a.href; go.setAttribute('aria-label', 'Play: ' + q('b', a).textContent); }
    rows.forEach(function(a){ a.addEventListener('pointerenter', function(){ show(a); }); a.addEventListener('focus', function(){ show(a); }); });
    if (window.IntersectionObserver){ var io = new IntersectionObserver(function(L){ if (!L[0].isIntersecting) return; io.disconnect(); if (!wide.matches) return; show(rows[0]); setTimeout(function(){ rows.forEach(pic); }, 500); }, {rootMargin: '500px'}); io.observe(M); } else show(rows[0]);
  })();

  // ---------------- how you've done out in the park. The game keeps this in your browser, and this just reads it ----------------
  var S = {}; try { S = JSON.parse(localStorage.getItem('leva_park_game') || '{}') || {}; } catch (e) {}
  var num = function(v){ return Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0; }, sum = function(o){ var n = 0; if (o && typeof o === 'object') for (var k in o) n += num(o[k]); return n; };
  var laps = 0; if (S.swim && typeof S.swim === 'object') for (var id in S.swim) laps += num(S.swim[id] && S.swim[id].laps);
  var N = {soccer: sum(S.soccer && S.soccer.wins), football: sum(S.flag && S.flag.wins), hockey: sum(S.hockey && S.hockey.wins), tennis: sum(S.tennis && S.tennis.wins), roof: num(S.n && S.n.roofWins), square: num(S.square && S.square.wins), laps: laps, rides: num(S.ranger && S.ranger.rides)}, any = 0;
  all('.tally b').forEach(function(b){ var v = N[b.getAttribute('data-n')] || 0; any += v; b.textContent = v > 9999 ? '9999' : String(v); b.classList.toggle('z', !v); b.classList.toggle('l', v > 99); });
  var line = q('.slate p'); if (line && any){ var w = N.soccer + N.football + N.hockey + N.tennis + N.roof + N.square; line.innerHTML = (w ? w + (w === 1 ? ' win' : ' wins') + ' so far. ' : 'You\'re on the board. ') + '<a href="park3d.html">Go get another one.</a>'; }
  var WHO = {leva: 'leva', em: 'Em', mel: 'Mel', hunt: 'Hunt'}, me = WHO[S.who] ? S.who : '', mug = q('.mug'); if (mug && me){ q('img', mug).src = 'pool/faces/' + me + '.webp'; q('b', mug).textContent = WHO[me]; q('span', mug).textContent = 'That\'s who you were last time'; }

  // ---------------- the corkboard: park badges first, then the ones off the old map ----------------
  var G = q('#crew-badges'), pins = q('.pins'), more = q('.see-all');
  function pinUp(){
    var n = all('.badge', G).length; if (!n || pins.classList.contains('up')) return; pins.classList.add('up');
    [['', 'You get these out in the park'], [' old', 'You get these on the old map']].forEach(function(h){ var li = document.createElement('li'); li.className = 'pin-h' + h[0]; li.textContent = h[1]; G.appendChild(li); });
    more.hidden = false; more.textContent = 'See all ' + n + ' badges'; pins.classList.add('short');
    more.addEventListener('click', function(){ var s = pins.classList.toggle('short'); more.textContent = s ? 'See all ' + n + ' badges' : 'Put them away'; more.setAttribute('aria-expanded', s ? 'false' : 'true'); if (s) pins.scrollIntoView({block: 'nearest'}); });
  }
  if (G && pins && more){ pinUp(); if (!pins.classList.contains('up') && window.MutationObserver){ var mo = new MutationObserver(function(){ clearTimeout(mo.t); mo.t = setTimeout(function(){ pinUp(); if (pins.classList.contains('up')) mo.disconnect(); }, 60); }); mo.observe(G, {childList: true}); } }

  // ---------------- the chat button waits until you're past the top, so it isn't sitting on the Play button ----------------
  if (E && window.IntersectionObserver) new IntersectionObserver(function(L){ document.body.classList.toggle('attop', L[0].intersectionRatio > 0.45); }, {threshold: [0, 0.45, 0.6]}).observe(E);
  var foot = q('.deep-cols'); if (foot && window.IntersectionObserver) new IntersectionObserver(function(L){ document.body.classList.toggle('atfoot', L[0].isIntersecting); }, {rootMargin: '0px 0px -90px 0px'}).observe(foot);      // and it gets out of the way of the footer
})();
