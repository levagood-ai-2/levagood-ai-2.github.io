# Trying out the deck games without the park

The rules and the ball physics for roof ball and four square live in `pool/park-ballrules.js`, with no drawing in them, so they can be played thousands of times from a terminal.

- `node human.mjs` plays roof ball matches between a pretend person and everybody on the ladder. The three passes are a sharp, a normal and a sloppy sense of timing.
- `node sq_human.mjs` does the same for four square.
- `node roof_sim.mjs play` and `node sq_sim.mjs` let the park's own players go at it.

If somebody on the ladder is too hard or too easy, change their numbers in `FOES` in `pool/park-ballrules.js` and run it again.
