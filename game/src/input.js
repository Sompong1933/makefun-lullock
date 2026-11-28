// Lullock — input: drag a ring with the pointer, or nudge it with the arrow
// keys. The pointer angle is measured from the dial's centre, so turning feels
// like turning a real dial. A click on a ring makes it the active one.
export class Input {
  constructor(canvas, puzzle, renderer) {
    this.canvas = canvas;
    this.puzzle = puzzle;
    this.renderer = renderer;
    this.dragging = false;
    this.lastPointerAngle = 0;
    this.lastTime = 0;
    this.keys = new Set();

    canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    window.addEventListener('pointermove', (event) => this.onPointerMove(event));
    window.addEventListener('pointerup', () => this.onPointerUp());
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
  }

  pointerAngle(event) {
    const rect = this.canvas.getBoundingClientRect();
    const { x, y } = this.renderer.dial;
    const px = event.clientX - rect.left - x;
    const py = event.clientY - rect.top - y;
    return (Math.atan2(py, px) * 180) / Math.PI;
  }

  pointerRadius(event) {
    const rect = this.canvas.getBoundingClientRect();
    const { x, y } = this.renderer.dial;
    const px = event.clientX - rect.left - x;
    const py = event.clientY - rect.top - y;
    return Math.hypot(px, py);
  }

  // Pick the ring nearest the pointer, so a drag always grabs the ring under
  // the hand — except a settled ring, which is done and rests.
  ringAtRadius(radius) {
    const { radius: dialRadius } = this.renderer.dial;
    let best = null;
    let bestDistance = Infinity;
    for (const ring of this.puzzle.rings) {
      if (ring.settled) continue;
      const distance = Math.abs(radius - dialRadius * ring.chapter.radius);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = ring;
      }
    }
    return bestDistance < 60 ? best : this.puzzle.active;
  }

  onPointerDown(event) {
    if (this.puzzle.phase !== 'playing') return;
    const ring = this.ringAtRadius(this.pointerRadius(event));
    if (ring) this.puzzle.activeRing = ring.index;
    this.dragging = true;
    this.lastPointerAngle = this.pointerAngle(event);
    this.lastTime = performance.now();
    this.canvas.classList.add('dragging');
    this.canvas.setPointerCapture?.(event.pointerId);
  }

  onPointerMove(event) {
    if (!this.dragging || this.puzzle.phase !== 'playing') return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    const angle = this.pointerAngle(event);
    let delta = angle - this.lastPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    // A gentle hand: the raw delta is softened so the ring never jumps.
    this.puzzle.dragActiveTo(this.puzzle.active.angle + delta, dt);
    this.lastPointerAngle = angle;
    this.lastTime = now;
  }

  onPointerUp() {
    this.dragging = false;
    this.canvas.classList.remove('dragging');
  }

  onKeyDown(event) {
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
      this.keys.add(event.code);
    }
  }

  // Called every frame: held arrow keys turn the active ring slowly.
  update(dt) {
    if (this.puzzle.phase !== 'playing' || this.dragging) return;
    const direction = (this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('ArrowLeft') ? 1 : 0);
    if (direction !== 0) this.puzzle.turnActive(direction * 42 * dt, dt);
  }
}
