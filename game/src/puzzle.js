// Lullock — the puzzle itself: three concentric rings on a moon dial, one
// glowing shard per ring, and a crescent waiting at the top. Turn a ring until
// its shard rests beneath the crescent. There is no timer, no score, and no way
// to fail: a ring that is close is gently pulled home, and a ring that is not
// close simply waits.
import { CONFIG } from './config.js';
import { shuffledStarts } from './random.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  BREATHING: 'breathing',
  GOODNIGHT: 'goodnight',
};

function wrapDegrees(degrees) {
  let d = degrees % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export class Puzzle {
  constructor(seed) {
    this.seed = seed;
    this.phase = PHASE.TITLE;
    this.rings = CONFIG.chapters.map((chapter, index) => {
      const starts = shuffledStarts(seed + index * 7, chapter.shards);
      // The glowing shard is shard 0; the others are quiet companions.
      const home = -starts[0];
      return {
        chapter,
        index,
        angle: starts[0],
        home,
        settled: false,
        settlePulse: 0,
        velocity: 0,
        targetAngle: null,
      };
    });
    this.activeRing = 0;
    this.progress = 0; // 0 at the first shard, 1 when the last ring settles.
    this.breathIndex = 0;
    this.breathPhase = 'in';
    this.breathTime = 0;
    this.goodNightTimer = 0;
    this.events = [];
  }

  get active() {
    return this.rings[this.activeRing] ?? null;
  }

  get settledCount() {
    return this.rings.filter((ring) => ring.settled).length;
  }

  begin() {
    if (this.phase !== PHASE.TITLE) return;
    this.phase = PHASE.PLAYING;
    this.events.push({ type: 'begin' });
  }

  beginAgain() {
    const fresh = new Puzzle(this.seed + 1);
    fresh.phase = PHASE.PLAYING;
    return fresh;
  }

  // Turn the active ring by a number of degrees, capped so the puzzle can
  // never be spun fast. Returns true when the ring settled on this turn.
  turnActive(degrees, dt) {
    const ring = this.active;
    if (!ring || ring.settled || this.phase !== PHASE.PLAYING) return false;
    const maxStep = CONFIG.maxTurnDegreesPerSecond * dt;
    const clamped = Math.max(-maxStep, Math.min(maxStep, degrees));
    ring.angle = wrapDegrees(ring.angle + clamped);
    ring.velocity = clamped / Math.max(dt, 0.001);
    return this.maybeSettle(ring);
  }

  // Dragging reports an absolute pointer angle; the ring follows it, still
  // capped, so a wild flick cannot spin the dial.
  dragActiveTo(pointerDegrees, dt) {
    const ring = this.active;
    if (!ring || ring.settled || this.phase !== PHASE.PLAYING) return false;
    const delta = wrapDegrees(pointerDegrees - ring.angle);
    return this.turnActive(delta, dt);
  }

  // A ring within a few degrees of home is eased in the rest of the way.
  maybeSettle(ring) {
    const distance = Math.abs(wrapDegrees(ring.home - ring.angle));
    if (distance <= CONFIG.snapDegrees) {
      ring.angle = ring.home;
      ring.settled = true;
      ring.settlePulse = 1;
      this.progress = this.settledCount / this.rings.length;
      this.events.push({ type: 'settle', ring: ring.index, chapter: ring.chapter.name });
      if (this.settledCount === this.rings.length) {
        this.phase = PHASE.BREATHING;
        this.breathIndex = 0;
        this.breathPhase = 'in';
        this.breathTime = 0;
        this.events.push({ type: 'breathing' });
      } else {
        this.activeRing = this.rings.findIndex((r) => !r.settled);
      }
      return true;
    }
    return false;
  }

  // Advance the session: ease the sway, fade settle pulses, run the breathing
  // cue. dt is seconds since the last frame.
  update(dt, elapsed) {
    for (const ring of this.rings) {
      if (ring.settlePulse > 0) ring.settlePulse = Math.max(0, ring.settlePulse - dt * 0.35);
    }
    if (this.phase === PHASE.BREATHING) {
      this.breathTime += dt;
      const phaseLength = this.breathPhase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
      if (this.breathTime >= phaseLength) {
        this.breathTime = 0;
        if (this.breathPhase === 'in') {
          this.breathPhase = 'out';
        } else {
          this.breathPhase = 'in';
          this.breathIndex += 1;
          if (this.breathIndex >= CONFIG.breaths) {
            this.phase = PHASE.GOODNIGHT;
            this.goodNightTimer = 0;
            this.events.push({ type: 'goodnight' });
          }
        }
      }
    }
    if (this.phase === PHASE.GOODNIGHT) this.goodNightTimer += dt;
  }

  // How far through the breathing cue this breath is (0..1), for the circle.
  breathFraction() {
    const phaseLength = this.breathPhase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    return Math.min(1, this.breathTime / phaseLength);
  }

  // The night's dimming follows progress, with a little extra depth during the
  // breathing cue, when the room is at its darkest.
  dimming() {
    let p = this.progress;
    if (this.phase === PHASE.BREATHING || this.phase === PHASE.GOODNIGHT) p = 1;
    const brightness = CONFIG.brightnessStart + (CONFIG.brightnessEnd - CONFIG.brightnessStart) * p;
    const vignette = CONFIG.vignetteStart + (CONFIG.vignetteEnd - CONFIG.vignetteStart) * p;
    return { brightness, vignette, progress: p };
  }

  // The sound follows the same curve as the light.
  volume() {
    return CONFIG.volumeStart + (CONFIG.volumeEnd - CONFIG.volumeStart) * this.dimming().progress;
  }

  drainEvents() {
    const drained = this.events;
    this.events = [];
    return drained;
  }
}
