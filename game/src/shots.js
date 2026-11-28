// Lullock — screenshot mode for the maker's own screenshots. Open the app with
// ?shot=start, ?shot=dim or ?shot=breath and the session jumps straight to that
// moment, so each screenshot shows a real render of the app at a different point
// in the night. window.__shotReady fires once the frame is drawn.
import { PHASE } from './puzzle.js';

export function applyShot(puzzle, params) {
  const shot = params.get('shot');
  if (!shot) return null;
  if (shot === 'start') {
    puzzle.phase = PHASE.TITLE;
  } else if (shot === 'dim') {
    // Mid-session: two rings settled, the third half-turned, the night dimmed.
    puzzle.phase = PHASE.PLAYING;
    puzzle.rings[0].settled = true;
    puzzle.rings[0].angle = puzzle.rings[0].home;
    puzzle.rings[1].settled = true;
    puzzle.rings[1].angle = puzzle.rings[1].home;
    puzzle.rings[1].settlePulse = 0.6;
    puzzle.activeRing = 2;
    puzzle.rings[2].angle = puzzle.rings[2].home + 38;
    puzzle.progress = 2 / 3;
  } else if (shot === 'breath') {
    // The closing cue: all three rings settled, first breath, breathing in.
    puzzle.phase = PHASE.BREATHING;
    for (const ring of puzzle.rings) {
      ring.settled = true;
      ring.angle = ring.home;
    }
    puzzle.progress = 1;
    puzzle.breathIndex = 0;
    puzzle.breathPhase = 'in';
    puzzle.breathTime = 2.5;
  } else {
    return null;
  }
  return shot;
}

export function markShotReady() {
  window.__shotReady = true;
}
