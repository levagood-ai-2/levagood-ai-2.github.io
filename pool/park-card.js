// Your crew card, in the park. The same points, swim levels and badges as the pool page.
// The park keeps a ledger of what you earn here, in its own save. The pool page adds that to the card the next time it opens.
// The park never writes the card itself; it only reads it, so the number you see here is the number you'll see there.
export function createCard(o){
  const LC = window.LevaCard, {save, store} = o, W = LC.PARK;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; };
  const sfx = n => { if (o.sfx) o.sfx(n); };
  save.pts = Math.max(0, +save.pts || 0); save.badges = save.badges || {};
  save.n = Object.assign({met: {}, fives: 0, jumps: {}, roof: 0, roofWins: 0, fetch: 0, pets: 0, lists: 0, talks: 0, hugs: {}, orders: 0, days: 0}, save.n || {});
  (save.jumpsDone || []).forEach(s => { save.n.jumps[s] = 1; });   // jumps you'd already done before there was a card
  let DK = LC.deck(), ready = false, open = false;
  const BADGE = {}, SHOWN = LC.PARK_BADGES.concat(LC.SHARED_BADGES); SHOWN.forEach(b => { BADGE[b.id] = b; });
  const has = id => !!(save.badges[id] || DK.badges[id]);
  const total = () => DK.pts + Math.max(0, save.pts - DK.seen);   // the card, plus whatever the park has that the card hasn't picked up yet
  const level = () => LC.levelOf(total());
  function day(){ if (!save.daily || save.daily.day !== LC.today()) save.daily = {day: LC.today(), social: 0, play: 0, jump: 0, met: {}}; if (!save.daily.met) save.daily.met = {}; return save.daily; }
  function capped(kind, pts){ const d = day(), had = +d[kind] || 0, give = Math.max(0, Math.min(pts, W.cap[kind] - had)); d[kind] = had + give; return give; }

  // ---- what you see: little notes at the top when something happens ----
  // (how it looks is in park-ui.css)
  const notes = el('div', 'notes'); notes.setAttribute('role', 'status'); notes.setAttribute('aria-live', 'polite'); document.body.appendChild(notes);
  // a note: {kind, title, pts, icon, tone, secs}. tone: plain, find, hint, gold, big.
  const held = [], inGame = () => ['rb', 'wdr', 'job', 'racking'].some(c => document.body.classList.contains(c)); setInterval(() => { if (held.length && !inGame()) note(held.shift()); }, 900);      // small talk waits until the game is over
  function note(n){ if (inGame() && !n.pts && n.tone !== 'gold' && n.tone !== 'big'){ if (held.length < 4) held.push(n); return; } const secs = n.secs || 3.4, d = el('div', 'note' + (n.tone ? ' ' + n.tone : (n.icon || n.kind ? '' : ' plain'))); if (n.icon) d.appendChild(LC.icon(n.icon));
    const t = el('span', 'nt'); if (n.kind) t.appendChild(el('i', null, n.kind)); t.appendChild(el('b', null, n.title)); d.appendChild(t); if (n.pts) d.appendChild(el('em', null, '+' + n.pts));
    if (n.tone === 'hint'){ [...notes.querySelectorAll('.note.hint')].forEach(x => x.remove()); } notes.appendChild(d); while (notes.children.length > 4) notes.firstChild.remove();
    setTimeout(() => d.classList.add('out'), secs * 1000); setTimeout(() => d.remove(), secs * 1000 + 400); return d; }

  // ---- points, levels, badges ----
  function award(pts){ if (!pts) return; const was = level(); save.pts += pts; store(); const now = level(); refresh(true); if (now > was) levelUp(now); }
  function levelUp(now){ const n = now + 1; note({kind: 'Level ' + n, title: LC.LEVELS[now][0], icon: 'cap' + n, tone: 'big', secs: 5}); sfx('level'); if (o.onLevel) o.onLevel(n, LC.LEVELS[now][0]); }
  function badge(id){ const b = BADGE[id]; if (!b || has(id)) return false; save.badges[id] = Date.now(); save.fresh = id; note({kind: 'Badge', title: b.name, pts: b.pts, icon: b.icon, tone: 'gold', secs: 4.6}); sfx('badge'); award(b.pts); return true; }

  // ---- today at the park: three things to do, the same three for everybody that day ----
  const JOBS = {
    jump3: {g: 'a', text: 'Jump in the pool 3 times.', need: 3},
    high: {g: 'a', text: 'Go off a high dive.', need: 1},
    star: {g: 'a', text: 'Find a star.', need: 1, ok: () => !o.starsLeft || o.starsLeft() > 0},
    hello: {g: 'b', text: 'Say hi to 3 of the crew.', need: 3},
    five: {g: 'b', get text(){ const me = o.who ? o.who() : '', L = [['em', 'Em'], ['mel', 'Mel'], ['hunt', 'Hunt']].filter(q => q[0] !== me).map(q => q[1]), z = L.pop(); return `Get a high five from ${L.join(', ')} or ${z}.`; }, need: 1},      // not from yourself
    talk: {g: 'b', text: 'Ask somebody a question.', need: 1},
    inside: {g: 'b', text: 'Look inside how somebody thinks.', need: 1},
    roofball: {g: 'c', text: 'Play a game of roof ball.', need: 1},
    foursquare: {g: 'c', text: 'Play a game of four square.', need: 1},
    walk: {g: 'c', text: 'Get an ice cream home without running.', need: 1},
    fetch: {g: 'c', text: 'Throw a toy for Ari or Luke.', need: 1},
    pet: {g: 'c', text: 'Pet a dog.', need: 1},
    guard: {g: 'c', text: 'Wave at a lifeguard.', need: 1},
    tube: {g: 'a', text: 'Climb on the tube in the pool.', need: 1},
    laps: {g: 'a', text: 'Swim 2 laps, wall to wall and back.', need: 2},
    rings: {g: 'a', text: 'Go under and get a ring off the bottom.', need: 1},
    glenn: {g: 'b', text: 'Ask Ranger Glenn about Dearborn.', need: 1, quiet: 1},
    tour: {g: 'c', text: 'Ride around the park with Ranger Glenn.', need: 1, quiet: 1},      // they still count if you do them, but nobody gets sent
    litter: {g: 'c', text: 'Pick up 3 pieces of trash.', need: 3},
    hug: {g: 'b', text: 'Give somebody a hug.', need: 1},
    order: {g: 'b', text: 'Ask somebody to do something for you.', need: 1},
    ranger: {g: 'c', text: 'Be the park ranger for a day.', need: 1},
    gride: {g: 'c', text: 'Take Grandma Sweetheart for a ride.', need: 1},
    suit: {g: 'c', text: 'Pick out a suit at the suit rack.', need: 1},
    hockey: {g: 'c', text: 'Play a game of roller hockey.', need: 1},
    tennis: {g: 'c', text: 'Play a game of tennis.', need: 1},
    soccer: {g: 'c', text: 'Play a game of soccer.', need: 1},
    football: {g: 'c', text: 'Play a game of flag football.', need: 1},
    recess: {g: 'c', text: 'Play on 3 things at a playground.', need: 3},
    bars: {g: 'c', text: 'Make it all the way across the monkey bars.', need: 1},
    swing: {g: 'a', text: 'Jump off a swing.', need: 1},
    flipoff: {g: 'b', text: 'Do a flip off a swing.', need: 1}
  };
  function newList(){ const rnd = LC.seeded('park list ' + LC.today());
    const ids = ['a', 'b', 'c'].map(g => { const all = Object.keys(JOBS).filter(id => JOBS[id].g === g && !JOBS[id].quiet), pickFrom = all.filter(id => !JOBS[id].ok || JOBS[id].ok()), first = all[Math.floor(rnd() * all.length)]; return pickFrom.includes(first) ? first : pickFrom[0]; });
    save.list = {day: LC.today(), jobs: ids.map(id => ({id, n: 0})), done: false}; store(); }
  function listNow(){ if (!save.list || save.list.day !== LC.today() || !save.list.jobs.every(j => JOBS[j.id])) newList(); return save.list; }
  function job(id, n = 1){ if (!ready) return; const L = listNow(); let changed = false;
    L.jobs.forEach(j => { const need = JOBS[j.id].need; if (j.id !== id || j.n >= need) return; j.n = Math.min(need, j.n + n); changed = true;
      if (j.n >= need){ note({kind: 'Park list', title: JOBS[j.id].text.replace(/\.$/, ''), pts: W.job, icon: 'clip'}); sfx('good'); award(W.job); } });
    if (!L.done && L.jobs.every(j => j.n >= JOBS[j.id].need)){ L.done = true; save.n.lists++; note({kind: 'Park list done', title: "That's the whole list", pts: W.list, icon: 'tree', tone: 'gold', secs: 4.6}); award(W.list); badge('parklist'); }
    if (changed){ store(); refresh(); } }

  // ---- the park tells the card what happened; what it's worth is decided here ----
  function credit(kind, v){ const d = day();
    if (kind === 'hello'){ if (!d.met[v]){ d.met[v] = 1; award(capped('social', W.hello)); job('hello'); } if (!save.n.met[v]){ save.n.met[v] = 1; if (o.crewIds && o.crewIds().every(id => save.n.met[id])) badge('crew'); } }
    else if (kind === 'five'){ save.n.fives++; award(capped('social', W.five)); badge('highfive'); job('five'); }
    else if (kind === 'guard') job('guard');
    else if (kind === 'talk'){ save.n.talks++; award(capped('social', W.talk)); job('talk'); }
    else if (kind === 'inside') job('inside');
    else if (kind === 'pet'){ save.n.pets++; award(capped('social', W.pet)); job('pet'); }
    else if (kind === 'fetch'){ save.n.fetch++; award(capped('social', W.fetch)); badge('fetch'); job('fetch'); }
    else if (kind === 'star'){ sfx('star'); note({kind: 'Star', title: v.have + ' of ' + v.total, pts: W.star, icon: 'star'}); award(W.star); job('star'); if (v.left === 0) badge('stars'); }
    else if (kind === 'found'){ award(v.pts); if (v.left === 0) badge('mind'); }
    else if (kind === 'jump'){ job('jump3'); if (v.high) job('high'); award(capped('jump', W.jump)); const all = o.jumpStyles ? o.jumpStyles() : [];
      if (v.style && all.includes(v.style) && !save.n.jumps[v.style]){ save.n.jumps[v.style] = 1; note({kind: 'New jump', title: v.label || v.style, pts: W.newJump, icon: 'splash'}); award(W.newJump); if (all.every(s => save.n.jumps[s])) badge('jumps'); } }
    else if (kind === 'roofball' && v){
      if (v.kind === 'rally'){ if (+v.rally >= 10) badge('rally'); }
      else if (v.kind === 'game'){ const full = +v.to >= 15, won = !!v.won; save.n.roof++; if (won) save.n.roofWins++; d.roof = (+d.roof || 0) + 1; job('roofball');
        const p = capped('play', won ? (full ? W.roofWon : W.roofQuickWon) : (full ? W.roofPlayed : W.roofQuickPlayed));
        if (p){ note({kind: 'Roof ball', title: won ? `You won, ${v.you} to ${v.them}` : `Good game, ${v.you} to ${v.them}`, pts: p, icon: 'roof'}); award(p); } if (won) badge('roofball'); if (v.king) badge('roofking'); }
      else if (v.kind === 'world'){ job('roofball'); const p = capped('play', v.won ? W.roofQuickWon : W.roofQuickPlayed); if (p){ note({kind: 'Around the World', title: v.won ? 'Last one standing' : 'Good game', pts: p, icon: 'roof'}); award(p); } } }
    else if (kind === 'foursquare' && v){ if (v.kind === 'rally' || v.kind === 'start'){} else if (v.kind === 'game'){ job('foursquare'); const p = capped('play', v.won ? W.roofQuickWon : W.roofQuickPlayed); if (p){ note({kind: 'Four square', title: v.won ? 'King of the court' : 'Good game', pts: p, icon: 'court'}); award(p); } if (v.won) badge('square'); } }
    else if (kind === 'hug'){ save.n.hugs[v] = 1; award(capped('social', W.five)); job('hug'); const all = o.hugIds ? o.hugIds() : []; if (all.length && all.every(id => save.n.hugs[id])) badge('hugs'); }
    else if (kind === 'order'){ if (v !== 'asked'){ save.n.orders++; award(capped('social', W.talk)); if (save.n.orders >= 5) badge('boss'); } job('order'); }
    else if (kind === 'tube'){ job('tube'); if (v && v.far) badge('captain'); }
    else if (kind === 'suit') job('suit');
    else if (kind === 'play'){ d.toys = d.toys || {}; if (!d.toys[v]){ d.toys[v] = 1; award(capped('play', W.play)); job('recess'); } if (v === 'bars') job('bars'); if (v === 'jumpoff') job('swing'); if (v === 'flip') job('flipoff'); }
    else if (kind === 'recess') badge('recess');
    else if (kind === 'hockey' && v){ if (v.kind === 'game'){ job('hockey'); const p = capped('play', v.won ? W.roofWon : W.roofPlayed); if (p){ note({kind: 'Roller hockey', title: v.won ? `You won, ${v.you} to ${v.them}` : `Good game, ${v.you} to ${v.them}`, pts: p, icon: 'puck'}); award(p); } if (v.won){ badge('hockey'); if (v.group === 'really') badge('travel'); } if (v.goals >= 3) badge('hattrick'); } }
    else if (kind === 'soccer' && v){ if (v.kind === 'game'){ job('soccer'); const p = capped('play', v.won ? W.roofWon : W.roofPlayed); if (p){ note({kind: 'Soccer', title: v.won ? `You won, ${v.you} to ${v.them}` : `Good game, ${v.you} to ${v.them}`, pts: p, icon: 'sball'}); award(p); } if (v.won){ badge('soccer'); if (v.group === 'really') badge('academy'); } if (v.goals >= 3) badge('hattrick'); if (v.helps >= 3) badge('assist'); } }
    else if (kind === 'flag' && v){ if (v.kind === 'game'){ job('football'); const p = capped('play', v.won ? W.roofWon : W.roofPlayed); if (p){ note({kind: 'Flag football', title: v.role === 'qb' ? `Passer rating ${v.rating}` : v.won ? `You won, ${v.you} to ${v.them}` : `Good game, ${v.you} to ${v.them}`, pts: p, icon: 'football'}); award(p); } if (v.won && v.role !== 'qb'){ badge('football'); if (v.group === 'really') badge('varsity'); } if (v.role === 'qb' && v.rating >= 110) badge('qb'); if (v.picks) badge('pick'); } }
    else if (kind === 'tennis' && v){ if (v.kind === 'game'){ job('tennis'); const p = capped('play', v.won ? W.roofWon : W.roofPlayed); if (p){ note({kind: 'Tennis', title: v.won ? `You won, ${v.you} to ${v.them}` : `Good game, ${v.you} to ${v.them}`, pts: p, icon: 'tball'}); award(p); } if (v.won){ badge('tennis'); if (v.foe === 'really') badge('center'); } if (v.best >= 20) badge('rally20'); } if (v.kind === 'ace') badge('ace'); }
    else if (kind === 'lap' && v){ save.n.laps = (+save.n.laps || 0) + 1; award(capped('play', W.lap)); job('laps'); if (v.band >= 3) badge('laps'); if (v.band >= 5) badge('allday'); }
    else if (kind === 'ring'){ award(capped('play', W.ring)); job('rings'); if (v && v.left === 0) badge('rings'); }
    else if (kind === 'glenn' || kind === 'history'){ save.n.stories = (+save.n.stories || 0) + 1; award(capped('social', W.story)); if (kind === 'glenn') job('glenn'); if (save.n.stories >= 20) badge('historian'); }
    else if (kind === 'quiz'){ save.n.quiz = (+save.n.quiz || 0) + 1; award(capped('social', W.talk)); if (save.n.quiz >= 5) badge('townquiz'); }
    else if (kind === 'tour'){ job('tour'); if (v === 'done'){ const p = capped('play', W.tour); if (p){ note({kind: 'Ranger Glenn', title: 'You rode all the way around', pts: p, icon: 'shades'}); award(p); } } }
    else if (kind === 'litter'){ save.n.litter = (+save.n.litter || 0) + 1; award(capped('play', W.litter)); job('litter'); if (save.n.litter >= 10) badge('keeper'); }
    else if (kind === 'ride'){ if (v === 'gma') job('gride'); }
    else if (kind === 'ranger' && v){ save.n.days++; job('ranger'); const p = capped('play', v.rides + v.trash + v.tickets ? Math.min(40, 10 + Math.floor(v.pts / 80)) : 0); if (p){ note({kind: 'Ranger for a Day', title: v.best ? `New best, ${v.pts}` : `${v.pts} points`, pts: p, icon: 'shield'}); award(p); } if (v.rides + v.trash + v.tickets >= 5) badge('ranger'); }
    else if (kind === 'walk' && v){ if (v.kind === 'three') badge('walk'); else if (v.kind === 'game' && v.home > 0){ job('walk'); const p = capped('play', Math.min(20, 5 * v.home)); if (p){ note({kind: "Walk, Don't Run", title: v.home + (v.home === 1 ? ' ice cream home' : ' ice creams home'), pts: p, icon: 'icecone'}); award(p); } } }
    store(); refresh(); }

  // ---- the chip in the bar, and the card behind it ----
  // your name, top left: the level and the rope to the next one. Tap it for the whole card
  const chip = document.getElementById('you'), youL = document.getElementById('you-l'), youP = document.getElementById('you-p'), youR = document.getElementById('you-r');
  const panel = el('aside', 'inside'); panel.id = 'card'; panel.setAttribute('aria-label', 'Your crew card'); panel.innerHTML = '<header><b>Crew card</b><button type="button" id="card-x" aria-label="Close">Close</button></header><div class="scroll" id="card-body"></div>'; document.body.appendChild(panel);
  const body = panel.querySelector('#card-body'); let aboutId = null;
  function refresh(bump){ const t = total(), li = LC.levelOf(t), L = LC.LEVELS[li], nx = LC.LEVELS[li + 1];
    youL.textContent = `Level ${li + 1}, ${L[0]}`; youP.textContent = t + (t === 1 ? ' pt' : ' pts'); youR.style.setProperty('--v', (nx ? Math.max(3, Math.round((t - L[1]) / (nx[1] - L[1]) * 100)) : 100) + '%'); if (o.onList && ready) o.onList(listNow(), JOBS);
    chip.setAttribute('aria-label', `Your crew card. Level ${li + 1}, ${L[0]}, ${t} points.`);
    chip.classList.toggle('todo', ready && !listNow().done && !open);
    if (bump){ chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }
    if (open) render(); }
  function render(){ const t = total(), li = LC.levelOf(t), L = LC.LEVELS[li], nx = LC.LEVELS[li + 1], list = listNow(), st = o.stats ? o.stats() : {};
    body.innerHTML = ''; const lv = el('div', 'cc-level'); lv.appendChild(LC.icon('cap' + (li + 1))); const lt = el('div'); lt.appendChild(el('b', null, `Level ${li + 1}: ${L[0]}`)); lt.appendChild(el('span', null, t + (t === 1 ? ' point' : ' points') + (DK.team ? ' · Swim Team' : ''))); lv.appendChild(lt); body.appendChild(lv);
    const m = el('div', 'cc-meter'), mi = el('i'); mi.style.width = (nx ? Math.round((t - L[1]) / (nx[1] - L[1]) * 100) : 100) + '%'; m.appendChild(mi); body.appendChild(m);
    body.appendChild(el('p', 'small', nx ? `${nx[1] - t} more to Level ${li + 2}: ${nx[0]}.` : 'Top level. The Swim Team tryout is on the pool page.'));
    const h1 = el('h4', null, 'Today at the park'); h1.appendChild(el('span', null, list.jobs.filter(j => j.n >= JOBS[j.id].need).length + ' of 3')); body.appendChild(h1);
    const ul = el('ul', 'cc-jobs'); list.jobs.forEach(j => { const J = JOBS[j.id], fin = j.n >= J.need, li2 = el('li', fin ? 'done' : ''); li2.appendChild(el('u')); const s = el('span', null, J.text); if (J.need > 1 && !fin) s.appendChild(el('em', null, ` ${j.n} of ${J.need}`)); li2.appendChild(s); li2.appendChild(el('em', null, '+' + W.job)); ul.appendChild(li2); }); body.appendChild(ul);
    body.appendChild(el('p', 'small', list.done ? 'All three done. A new list comes tomorrow.' : `Finish all three for ${W.list} more.`));
    body.appendChild(el('h4', null, 'Around the park')); const sg = el('div', 'cc-stats');
    [[`${st.stars || 0} / ${st.starTotal || 0}`, 'stars'], [`${st.found || 0} / ${st.foundTotal || 0}`, 'discoveries'], [`${Object.keys(save.n.jumps || {}).length} / ${(o.jumpStyles ? o.jumpStyles() : []).length}`, 'jumps tried'], [String(save.n.laps || 0), save.n.laps === 1 ? 'lap swum' : 'laps swum'], [String(save.n.roofWins || 0), save.n.roofWins === 1 ? 'roof ball win' : 'roof ball wins'], [String((save.roof && save.roof.best) || 0), 'longest rally'], [String((save.square && save.square.reign) || 0), 'rounds as king'], [String((save.walk && save.walk.best) || 0), 'ice creams home'], ...[['hockey', 'goals', 'hockey goal'], ['tennis', '', 'tennis win'], ['soccer', 'goals', 'soccer goal'], ['flag', 'tds', 'touchdown']].map(([k, f, w]) => { const s = save[k] || {}, v = f ? s[f] || 0 : Object.values(s.wins || {}).reduce((a, b) => a + (+b || 0), 0); return [String(v), v === 1 ? w : w + 's']; }), [String((save.ranger && save.ranger.best) || 0), 'best ranger day'], [String((save.ranger && save.ranger.rides) || 0), 'rides given'], [String(save.n.orders || 0), save.n.orders === 1 ? 'job for leva' : 'jobs for leva']].forEach(([b, s]) => { const d = el('div'); d.appendChild(el('b', null, b)); d.appendChild(el('span', null, s)); sg.appendChild(d); }); body.appendChild(sg);
    const h2 = el('h4', null, 'Park badges'); h2.appendChild(el('span', null, SHOWN.filter(b => has(b.id)).length + ' of ' + SHOWN.length)); body.appendChild(h2);
    const bg = el('div', 'cc-badges'), about = el('p', 'cc-about', 'Tap a badge to see how to earn it.');
    SHOWN.forEach(b => { const got = has(b.id), tile = el('button', 'cc-badge' + (got ? '' : ' locked') + (save.fresh === b.id ? ' new' : '') + (aboutId === b.id ? ' sel' : '')); tile.type = 'button'; tile.appendChild(LC.icon(b.icon)); tile.appendChild(el('span', null, b.name)); tile.setAttribute('aria-label', `${b.name}. ${got ? 'Earned.' : 'Not yet.'} ${b.desc}`);
      tile.onclick = () => { aboutId = b.id; bg.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); tile.classList.add('sel'); about.textContent = `${b.name}: ${b.desc} ${got ? 'You have it.' : 'Worth ' + b.pts + '.'}`; }; if (aboutId === b.id) about.textContent = `${b.name}: ${b.desc} ${got ? 'You have it.' : 'Worth ' + b.pts + '.'}`; bg.appendChild(tile); });
    body.appendChild(bg); body.appendChild(about);
    const foot = el('p', 'small cc-foot'); foot.textContent = 'These are the same points, swim levels and badges as on your card at levagood.com.'; body.appendChild(foot); }
  function show(on){ if (on === open) return; open = on; panel.classList.toggle('on', on); chip.setAttribute('aria-expanded', on); if (on){ if (o.onOpen) o.onOpen(); DK = LC.deck(); render(); chip.classList.remove('todo'); panel.querySelector('#card-x').focus({preventScroll: true}); } else { save.fresh = null; if (o.onClose) o.onClose(); refresh(); } }
  chip.addEventListener('click', () => show(!open)); panel.querySelector('#card-x').addEventListener('click', () => show(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) show(false); });
  // the pool page changed the card in another tab, or you came back to this one
  addEventListener('storage', e => { if (e.key === LC.DECK_KEY){ DK = LC.deck(); refresh(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden){ DK = LC.deck(); refresh(); } });
  refresh();

  /** a game is starting: clear the small talk off the glass */
  const hush = () => document.querySelectorAll('.notes .note:not(.gold):not(.big)').forEach(d => d.remove());
  return {note, hush, award, badge, credit, job, refresh, total, level, has, JOBS, get open(){ return open; }, show, close: () => show(false),
    // you just pressed Play: once a day, a word that there's a list
    hello(){ if (!ready) return; const L = listNow(); if (L.told || L.done) return; L.told = true; store(); note({kind: 'Today at the park', title: 'Three things to do. They are under your name.', icon: 'clip', secs: 5.5}); },
    // the park is built: write up today's list, and hand out anything you'd already earned before badges existed
    ready(){ ready = true; listNow(); const st = o.stats ? o.stats() : {}; if (st.starTotal && st.stars >= st.starTotal) badge('stars'); if (st.foundTotal && st.found >= st.foundTotal) badge('mind'); const all = o.jumpStyles ? o.jumpStyles() : []; if (all.length && all.every(s => save.n.jumps[s])) badge('jumps'); store(); refresh(); },
    list: () => listNow()};
}
