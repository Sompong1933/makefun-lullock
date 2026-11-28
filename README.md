# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Sompong1933/makefun-lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Sompong1933/makefun-lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Built for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) — a slow bedtime puzzle that dims you to sleep.

A complete, original, playable web app for desktop Chrome. No install, no
network, no build step: serve `game/` with any static server (or just open
`game/index.html`) and play.

## How a session goes

1. **Begin, slowly.** A moon dial hangs under a night sky: three concentric
   rings, each carrying a glowing shard, and a crescent waiting at the top.
2. **Turn the rings.** Drag a ring to turn it, or use ← →. The rings refuse
   to hurry — dragging harder never spins them faster. Settle each glowing
   shard beneath the crescent and it rests with a soft chime.
3. **The night deepens.** Each settled ring dims the scene a step and quiets
   the soft ambient hum a step. Stars fade, the vignette closes in.
4. **Breathe.** When the third ring settles, the dial rests and one circle
   of light grows and shrinks with you: four slow breaths, six seconds in,
   six seconds out.
5. **Good night.** The day is done. Begin again, slowly, if you like.

There is no score, no timer, no fail state and no fast action.

## Files

- `game/index.html` — the page; `game/style.css` — the quiet room around it.
- `game/src/config.js` — tuning (turn speed, dimming, breath lengths).
- `game/src/random.js` — seeded stars and starting angles.
- `game/src/audio.js` — the hum, the night air and the settle chime,
  synthesized live with WebAudio; no audio files.
- `game/src/puzzle.js` — the rings, the settling, the breathing cue.
- `game/src/render.js` — the sky, the dial, the breath circle, the vignette.
- `game/src/input.js` — pointer drag and arrow keys.
- `game/src/shots.js` — `?shot=start|dim|breath` jumps to a moment for
  screenshots; `?seed=` picks the sky.
- `main.ts` — hands the app in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — `node serve.ts` serves `game/` on http://localhost:8080.

## Screenshots

`screenshots/` holds three real renders of the app: the title, the session
dimmed with two rings settled, and the closing breathing cue.

## License

MIT — see `LICENSE`.
