// The deck radio, in the park. The same real stations and the same saved station and volume as the pool page.
// It is off when you arrive. Tap it on, and it gets louder as you walk up to it and fades as you walk away.
export function createParkRadio(o){
  const STATIONS = [
    {id: 'wnic', label: '100.3 WNIC', url: 'https://stream.revma.ihrhls.com/zc1153'},
    {id: 'klove', label: '102.7 K-LOVE', url: 'https://maestro.emfcdn.com/stream_for/k-love/web/aac'},
    {id: 'air1', label: 'Air1', url: 'https://maestro.emfcdn.com/stream_for/air1/web/aac'},
    {id: 'moody', label: 'Moody Radio', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/WMBIFM.mp3'},
    {id: 'afr', label: 'American Family Radio', url: 'https://mediaserver3.afa.net:8443/talk.mp3'}
  ];
  const KEY = 'levagood-radio-v1'; let prefs = {station: 'wnic', vol: 0.7};
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') prefs = Object.assign(prefs, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} };
  let idx = Math.max(0, STATIONS.findIndex(s => s.id === prefs.station)), on = false, near = 1;
  prefs.vol = Math.max(0, Math.min(1, +prefs.vol || 0));
  const audio = new Audio(); audio.preload = 'none';

  const el = document.createElement('div'); el.id = 'pk-radio'; el.className = 'glass off'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Deck radio');
  el.innerHTML = '<button class="pw" aria-pressed="false" aria-label="Deck radio power"><svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 5L17 1.6"/><rect x="1" y="5" width="20" height="14" rx="3" fill="currentColor"/><circle cx="7" cy="12" r="3.6" fill="#0b2a3c"/><path stroke="#0b2a3c" stroke-width="1.8" stroke-linecap="round" d="M13.5 9.6h4.5M13.5 12.4h4.5M13.5 15.2h4.5"/></svg><span>Radio</span></button><button class="st" data-d="-1" aria-label="Station down">&lsaquo;</button><span class="lbl"></span><button class="st" data-d="1" aria-label="Station up">&rsaquo;</button><button class="vl" data-v="-0.1" aria-label="Volume down">&minus;</button><button class="vl" data-v="0.1" aria-label="Volume up">+</button>';
  const bar = document.querySelector('.bar'), clock = bar && bar.querySelector('.clock'); if (clock) bar.insertBefore(el, clock); else document.body.appendChild(el);
  const lbl = el.querySelector('.lbl'), pw = el.querySelector('.pw');
  const level = () => { audio.volume = Math.max(0, Math.min(1, prefs.vol * near)); };
  function paint(msg){ el.classList.toggle('off', !on); pw.classList.toggle('on', on); pw.setAttribute('aria-pressed', String(on)); lbl.textContent = msg || STATIONS[idx].label; }
  function play(){ audio.src = STATIONS[idx].url; level(); paint('Tuning…'); const p = audio.play(); if (p && p.catch) p.catch(() => { if (on) paint('No signal'); }); }
  function stop(){ audio.pause(); audio.removeAttribute('src'); audio.load(); }
  audio.addEventListener('playing', () => { if (on) paint(); });
  audio.addEventListener('error', () => { if (on) paint('No signal'); });
  pw.addEventListener('click', () => { on = !on; if (on) play(); else stop(); paint(); });
  el.querySelectorAll('.st').forEach(b => b.addEventListener('click', () => { idx = (idx + (+b.dataset.d) + STATIONS.length) % STATIONS.length; prefs.station = STATIONS[idx].id; save(); if (on) play(); else paint(); }));
  el.querySelectorAll('.vl').forEach(b => b.addEventListener('click', () => { prefs.vol = Math.round(Math.max(0, Math.min(1, prefs.vol + (+b.dataset.v))) * 10) / 10; save(); level(); }));
  for (const t of ['keydown', 'keyup', 'pointerdown']) el.addEventListener(t, e => e.stopPropagation());   // the radio's buttons are not the walking keys
  // walk away and it fades; it never goes fully silent on the deck, and it is quiet from across the park
  setInterval(() => { if (!on || !o.where) return; const w = o.where(), d = Math.hypot(w[0] - o.pos[0], w[1] - o.pos[1]); near = Math.max(0.12, Math.min(1, 1.15 - d / 45)); level(); }, 400);
  paint();
  let turns = 0; const cycle = () => { if (!on){ on = true; turns = 0; play(); } else { idx = (idx + 1) % STATIONS.length; prefs.station = STATIONS[idx].id; save(); if (++turns >= STATIONS.length){ on = false; stop(); paint(); return 'Radio off'; } play(); } return 'Radio: ' + STATIONS[idx].label; };
  return {get on(){ return on; }, el, stations: STATIONS, cycle};
}
