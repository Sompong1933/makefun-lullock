// Lullock — everything the eye sees, drawn on one canvas: the night sky, the
// moon dial with its three rings, and the closing breath. The palette never
// leaves deep indigo and old gold, and the brightest thing on screen is always
// the shard you are turning toward home.
import { CONFIG } from './config.js';
import { PHASE } from './puzzle.js';

const TAU = Math.PI * 2;

export class Renderer {
  constructor(canvas, stars) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = stars;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.resize();
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));
    this.dpr = dpr;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  get dial() {
    const size = Math.min(this.width, this.height);
    return {
      x: this.width / 2,
      y: this.height * 0.52,
      radius: size * 0.42,
    };
  }

  render(puzzle, elapsed) {
    const { brightness, vignette } = puzzle.dimming();
    const ctx = this.ctx;
    const { width: w, height: h } = this;
    ctx.clearRect(0, 0, w, h);
    this.drawSky(ctx, w, h, brightness);
    this.drawStars(ctx, w, h, elapsed, brightness);
    // On the title screen the dial rests quietly behind the words, so the
    // title reads cleanly and the puzzle is a promise, not a distraction.
    const dialBrightness = puzzle.phase === PHASE.TITLE ? brightness * 0.32 : brightness;
    if (puzzle.phase !== PHASE.BREATHING && puzzle.phase !== PHASE.GOODNIGHT) {
      this.drawDial(ctx, puzzle, elapsed, dialBrightness);
    } else {
      this.drawDialFaded(ctx, puzzle, brightness);
    }
    if (puzzle.phase === PHASE.BREATHING) this.drawBreath(ctx, puzzle, elapsed);
    this.drawVignette(ctx, w, h, vignette);
  }

  drawSky(ctx, w, h, brightness) {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#0a0e26');
    gradient.addColorStop(0.55, '#070a18');
    gradient.addColorStop(1, '#04050f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = brightness;
  }

  drawStars(ctx, w, h, elapsed, brightness) {
    // The stars drift almost imperceptibly and twinkle slowly; as the night
    // deepens they fade with the rest of the scene.
    for (const star of this.stars) {
      const drift = ((elapsed * 0.0015 + star.x) % 1) * w;
      const twinkle = 0.75 + 0.25 * Math.sin(elapsed * star.twinkleSpeed + star.twinkle);
      ctx.globalAlpha = star.alpha * twinkle * (0.35 + 0.65 * brightness);
      ctx.fillStyle = '#e8e2d4';
      ctx.beginPath();
      ctx.arc(drift, star.y * h, star.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawDial(ctx, puzzle, elapsed, brightness) {
    const { x, y, radius } = this.dial;
    const sway = Math.sin(elapsed * (TAU / CONFIG.idleSwaySeconds)) * CONFIG.idleSwayDegrees * (Math.PI / 180);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway * 0.3);

    // The moon at the centre: a soft disc with a quiet glow.
    const moonRadius = radius * 0.13;
    const moonGlow = ctx.createRadialGradient(0, 0, moonRadius * 0.2, 0, 0, moonRadius * 3.2);
    moonGlow.addColorStop(0, `rgba(232, 226, 212, ${0.14 * brightness})`);
    moonGlow.addColorStop(1, 'rgba(232, 226, 212, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(0, 0, moonRadius * 3.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(232, 226, 212, ${0.9 * brightness})`;
    ctx.beginPath();
    ctx.arc(0, 0, moonRadius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(180, 172, 150, ${0.5 * brightness})`;
    for (const [cx, cy, cr] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.35, -0.35, 0.12]]) {
      ctx.beginPath();
      ctx.arc(cx * moonRadius, cy * moonRadius, cr * moonRadius, 0, TAU);
      ctx.fill();
    }

    // The three rings, outer to inner.
    for (const ring of puzzle.rings) this.drawRing(ctx, puzzle, ring, radius, brightness);

    // The crescent waiting at the top: home for every shard.
    this.drawCrescent(ctx, radius, brightness);
    ctx.restore();
  }

  drawRing(ctx, puzzle, ring, dialRadius, brightness) {
    const r = dialRadius * ring.chapter.radius;
    const isActive = puzzle.active === ring && puzzle.phase === 'playing';
    const settled = ring.settled;

    // The ring's track: a thin wooden circle.
    ctx.strokeStyle = `rgba(150, 128, 84, ${settled ? 0.75 : 0.45})`;
    ctx.lineWidth = isActive ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();

    // A faint halo on the ring you are turning, so it is easy to find.
    if (isActive) {
      ctx.strokeStyle = 'rgba(217, 185, 106, 0.18)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
    }

    // The shards: small glowing stars spaced around the ring. Shard 0 is the
    // one that matters — it burns gold; the rest are quiet companions.
    const angle = (ring.angle * Math.PI) / 180;
    for (let i = 0; i < ring.chapter.shards; i++) {
      const a = angle + (i * TAU) / ring.chapter.shards;
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;
      const isGlowing = i === 0;
      const glow = settled ? 0.9 : isGlowing ? 0.95 : 0.4;
      const size = isGlowing ? 7 : 4;
      if (isGlowing || settled) {
        const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, size * 4);
        halo.addColorStop(0, `rgba(217, 185, 106, ${0.5 * glow * brightness})`);
        halo.addColorStop(1, 'rgba(217, 185, 106, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, size * 4, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = isGlowing
        ? `rgba(217, 185, 106, ${glow * brightness})`
        : `rgba(200, 190, 165, ${glow * brightness})`;
      this.drawStar(ctx, sx, sy, size, isGlowing ? 5 : 4);
    }

    // A settling ring breathes out one soft pulse of light.
    if (ring.settlePulse > 0) {
      ctx.strokeStyle = `rgba(217, 185, 106, ${ring.settlePulse * 0.6})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r + (1 - ring.settlePulse) * 26, 0, TAU);
      ctx.stroke();
    }
  }

  drawStar(ctx, x, y, size, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? size : size * 0.45;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  drawCrescent(ctx, dialRadius, brightness) {
    // Home: a small crescent at twelve o'clock, just outside the outer ring,
    // drawn as one path so it never erases the sky behind it.
    const r = dialRadius * 0.40;
    const x = 0;
    const y = -r - 26;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(217, 185, 106, ${0.95 * brightness})`;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, TAU);
    ctx.arc(5, -3, 10, 0, TAU, true);
    ctx.fill('evenodd');
    ctx.restore();
  }

  drawDialFaded(ctx, puzzle, brightness) {
    // During the breathing cue the dial rests in the dark, barely visible.
    ctx.save();
    ctx.globalAlpha = 0.25 * brightness;
    const { x, y, radius } = this.dial;
    ctx.translate(x, y);
    ctx.strokeStyle = '#968054';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.4, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  drawBreath(ctx, puzzle, elapsed) {
    // The closing cue: one circle of soft light that grows as you breathe in
    // and shrinks as you breathe out. Nothing else moves.
    const { x, y } = { x: this.width / 2, y: this.height * 0.46 };
    const base = Math.min(this.width, this.height) * 0.16;
    const f = puzzle.breathFraction();
    const scale = puzzle.breathPhase === 'in' ? 0.55 + 0.45 * f : 1 - 0.45 * f;
    const radius = base * scale;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.4);
    glow.addColorStop(0, 'rgba(217, 185, 106, 0.28)');
    glow.addColorStop(0.5, 'rgba(217, 185, 106, 0.08)');
    glow.addColorStop(1, 'rgba(217, 185, 106, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 226, 212, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232, 226, 212, 0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
  }

  drawVignette(ctx, w, h, strength) {
    // The night closes in around the edges as the session deepens.
    const gradient = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.35,
      w / 2, h / 2, Math.max(w, h) * 0.75,
    );
    gradient.addColorStop(0, 'rgba(2, 3, 10, 0)');
    gradient.addColorStop(1, `rgba(2, 3, 10, ${strength})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }
}
