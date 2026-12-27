// "Where's the soccer field?" Anybody in the park can tell you: which way it is from where you're standing, how far, and what it's next to. It goes on your map, too.
// Each row: what you'd call it, the name of its spot on the park map, how somebody would say it, whether that's more than one thing, and what it's by.
const PLACES = [
  [/\bsoccer\b/, 'Soccer field', 'The soccer field', 0, 'right by the tennis courts'],
  [/\bfootball\b/, 'Flag football', 'The football field', 0, 'just down from the big playground'],
  [/\btennis\b(?! ball)/, 'Tennis courts', 'The tennis courts', 1, 'next to the roller rink'],
  [/\b(hockey|(roller ?)?rink|roller ?skat\w*|roller ?blad\w*|skating|skates)\b/, 'Roller rink', 'The roller rink', 0, 'next to the tennis courts'],
  [/\b(basketball|hoops?)\b/, 'Basketball', 'The basketball court', 0, 'right off the cart path'],
  [/\bvolleyball\b/, 'Volleyball', 'The volleyball court', 0, 'by the little playground at the south end'],
  [/\b(baseball|softball|ball ?fields?|(ball )?diamonds?)\b/, 'Diamond', 'The closest ball diamond', 0, 'inside the loop of the cart path'],
  [/\b(play ?grounds?|slides?|swings?|swing ?set|monkey ?bars|jungle gym)\b/, 'Playground', 'The closest playground', 0, 'right off the cart path'],
  [/\b(picnic|shelter|grills?|barbecue)\b/, 'Picnic shelter', 'The picnic shelter', 0, 'between two of the playgrounds'],
  [/\b(woods?|forest)\b/, 'The woods', 'The woods', 1, 'past the playgrounds'],
  [/\bhills?\b/, 'The little hills', 'The little hills', 1, 'up past the last playground'],
  [/\bfour ?square\b/, 'Four square', 'The four square court', 0, 'painted right on the pool deck'],
  [/\broof ?ball\b/, 'Roof ball', 'The roof ball wall', 0, 'on the side of the guard shack'],
  [/\b(diving ?boards?|high ?dive|low ?dive|boards)\b/, 'Diving boards', 'The diving boards', 1, 'over the deep water on the pool deck'],
  [/\b(kid'?s'? pool|kiddie pool|baby pool|zero ?depth|shallow (end|part)|mushroom)\b/, 'Zero depth', 'The kids\' pool', 0, 'the one with the mushroom'],
  [/\blap (pool|lanes?)\b|\blanes\b/, 'Lap pool', 'The lap pool', 0, 'the big one with the ropes'],
  [/\b(bath ?rooms?|rest ?rooms?|toilets?|potty|showers?|lockers?|bath ?house|changing rooms?)\b/, 'Suit rack', 'The bathhouse', 0, 'the big tan building on the pool deck. Girls on one end, boys on the other'],
  [/\b(suit rack|swim ?suits?|suits?)\b/, 'Suit rack', 'The suit rack', 0, 'by the bathhouse door'],
  [/\b(nutty( dip)?|ice ?cream|snack ?bar|snacks?|food|cones?|something to eat)\b/, 'Nutty Dip', 'The Nutty Dip window', 0, 'under the red and white awning'],
  [/\b(ranger mobile|(golf ?|ranger )?carts?|gator)\b/, 'Ranger Mobile', 'The Ranger Mobile', 0, 'just outside the north gate'],
  [/\b(parking( lot)?|(my|our|the) car|parked|(i|we|you) park)\b/, 'lot', 'The closest parking lot', 0, 'out by the street'],
  [/\b(front (door|desk|gate)|exit|entrance|way (out|in))\b/, 'Front door', 'The front door', 0, 'on the Denwood side'],
  [/\bpool\b/, 'The pool', 'The pool', 0, 'inside the big round deck']];
const ASKED = /\bwhere\b|\bwhich way\b|\bhow (do|can|would) (i|we|you) (get (to|in|into|out|over|there|back)|find)\b|\b(looking for|can'?t find|trying to find|point me)\b/, NOT = /\b(was|were|did|used to|old|invent\w*|born|come|comes|came|made|makes?|start(ed)?|lives?|from|your suit|get (that|your)|buy|bought)\b/;
const LEAD = {em: ['Easy.', 'Oh, I know that one.', 'Yep.'], mel: ['Oh! I know this.', 'Um. Okay, so.'], hunt: ['I know where that is!', 'I was just there!'], yen: ['Sure, hon.', 'Oh, that\'s easy.'], gma: ['Of course, sweetheart.', 'Let me think. Yes.'], guard: ['Sure.', 'No problem. Walk, please.'], nutty: ['Sure thing.', 'I send people there all day.'], leva: ['I keep the whole park in my head.', 'Yes. I measured it.'], glenn: ['I can help with that.', 'Sure thing, friend.'], gate: ['Sure.', 'No problem.']};
const one = a => a[(Math.random() * a.length) | 0], up = s => s[0].toUpperCase() + s.slice(1);
/** what somebody says when you ask where a place is, or nothing if that isn't what you asked. spots: the places on the map; at: [x, z] of whoever's asking; how: 'keys', 'pad' or 'touch' */
export function whereIs(id, text, spots, at, how = 'keys'){ const t = text.toLowerCase().replace(/[\u2018\u2019]/g, '\''); if (!ASKED.test(t) || NOT.test(t)) return null; const w = PLACES.find(q => q[0].test(t)); if (!w) return null; const L = spots.filter(s => w[1] === 'lot' ? /lot$/.test(s.name) : w[1] === 'Diamond' ? /^Diamond/.test(s.name) : s.name === w[1]); if (!L.length) return null;
  const far = s => Math.hypot(s.x - at[0], s.z - at[1]), s = L.sort((a, b) => far(a) - far(b))[0], d = far(s), dx = s.x - at[0], dz = s.z - at[1], ax = Math.abs(dx), az = Math.abs(dz), dir = ax > az * 2.4 ? (dx > 0 ? 'east' : 'west') : az > ax * 2.4 ? (dz > 0 ? 'south' : 'north') : (dz > 0 ? 'south' : 'north') + (dx > 0 ? 'east' : 'west'), is = w[3] ? 'are' : 'is', it = L.length > 1 || spots.filter(q => q.name === s.name).length > 1 ? 'it' : s.name;
  const lead = one(LEAD[id] || LEAD.guard), map = {keys: `Hit M for the map, pick ${it}, and you're there.`, pad: `Push up on the D-pad for the map, pick ${it}, and you're there.`, touch: `Tap the map, pick ${it}, and you're there.`}[how] || '';
  if (d < 13) return {text: `${lead} You're right next to ${w[3] ? 'them' : 'it'}. ${up(w[4])}.`, spot: s};
  const go = d < 42 ? `just ${dir} of here` : d < 105 ? `a short walk ${dir} of here` : `a good walk ${dir} of here`; return {text: `${lead} ${w[2]} ${is} ${go}, ${w[4]}. ${map}`, spot: s}; }

// "How do you play soccer?" The rules in a breath, then what your hands do: keys, controller or phone.
const GAMES = [
  [/\bsoccer\b/, 'Three on three, first to ten, no goalies. Pass it around. Three passes in a row and your whole team gets faster. Goals only count from their half.', {keys: 'Hold Space to shoot and let go. J passes, and K spins past somebody.', pad: 'Hold A to shoot and let go. X passes, and B spins past somebody.', touch: 'Hold Shoot and let go. Pass and Spin do what they say.'}],
  [/\bfootball\b/, 'Two on two, and one quarterback throws for both sides. Pick a play, run where the dots go, and look for the ball. When they have it, stay close and grab a flag. A touchdown is seven, and it\'s first to 21.', {keys: 'J calls for the ball. Space catches it, spins, or grabs a flag.', pad: 'X calls for the ball. A catches it, spins, or grabs a flag.', touch: 'Call asks for the ball. The big button catches it, spins, or grabs a flag.'}],
  [/\bhockey\b/, 'First to ten, and there aren\'t any goalies. Get past the red line before you shoot, and pass. Everybody forgets to pass.', {keys: 'Hold Space to shoot and let go. J passes.', pad: 'Hold A to shoot and let go. X passes.', touch: 'Hold Shoot and let go. Pass passes.'}],
  [/\btennis\b/, 'Get to where it\'s going to bounce, pull back, and let go when the ring closes. Push left or right as you swing to pick a side. First to ten.', {keys: 'Hold Space to pull back. J hits a lob.', pad: 'Hold A to pull back. X hits a lob.', touch: 'Hold Swing to pull back. Lob goes over their head.'}],
  [/\bfour ?square\b/, 'Let it bounce once in your square, then push it into somebody else\'s. Outside lines are in, inside lines are out. Hold square 1 for five rounds and you win.', {keys: 'Hold Space, and let go at the top of the bounce.', pad: 'Hold A, and let go at the top of the bounce.', touch: 'Hold the big button, and let go at the top of the bounce.'}],
  [/\broof ?ball\b/, 'Hit it or kick it up on the roof. It gets one bounce on the deck, then it\'s the other player\'s.', {keys: 'Hold Space, then let go. K kicks it.', pad: 'Hold A, then let go. B kicks it.', touch: 'Hold the big button, then let go.'}],
  [/\bswings?\b|\bswinging\b/, 'Pump every time you get to the top, right when it turns around. Every pump sends you higher. Jump off whenever you want. Get up to the yellow on the gauge and you come off with a flip.', {keys: 'Space pumps and E jumps off.', pad: 'A pumps and X jumps off.', touch: 'Tap Pump, then tap Jump off.'}],
  [/\b(spring|bouncy|springy|playground) fish\b|\brock(ing)? (the|that) fish\b|\bride (the|that) fish\b/, 'Give it a shove and keep shoving. It leans way over and comes right back.', {keys: 'Space rocks it.', pad: 'A rocks it.', touch: 'Tap Rock.'}]];
const HOW = /\bhow (do|can|to|does|should|would)\b.*\b(play|win|work|score|get (better|good)|shoot|pass|throw|catch|serve|rules|swing|pump|flip|go (really |so |that )?(high|higher)|jump off|rock|ride)\b|\b(any |got |some )?tips?\b|\brules?\b|\b(teach|show|help|tell) me\b.*\b(how|with)\b|\bexplain\b/, KNOW = {em: ['Okay, so.', 'Listen up.'], mel: ['I can tell you.', 'Oh! Okay.'], hunt: ['Ooh, I know this one.', 'I\'ll teach you!'], yen: ['Let me see, hon.', 'I\'ve watched enough of these.'], gma: ['Well, sweetheart, I only watch. But I\'ve watched a lot.'], guard: ['Sure.', 'Quick version.'], nutty: ['I can see every game from this window.'], leva: ['I read the rules. Twice.', 'I can explain it.'], glenn: ['Sure thing, friend.']};
/** how to play one of the games here, or nothing if that isn't what you asked */
export function howToPlay(id, text, how = 'keys'){ const t = text.toLowerCase().replace(/[\u2018\u2019]/g, '\''); if (!HOW.test(t)) return null; const g = GAMES.find(q => q[0].test(t)); if (!g || /\b(invent\w*|born|eagles|lions|nfl|super ?bowl|world cup|pro|history|years?)\b/.test(t)) return null; return `${one(KNOW[id] || KNOW.guard)} ${g[1]} ${g[2][how] || ''}`; }
