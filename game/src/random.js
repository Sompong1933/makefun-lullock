// Lullock — a small seeded random generator, so the night sky is the same sky
// every time a given seed is opened, and screenshots stay reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A star field for the sky: a few hundred quiet stars with a position, a size
// and a slow twinkle phase. Nothing twinkles fast.
export function makeStars(seed, count) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rand(),
      y: rand() * 0.92,
      size: 0.5 + rand() * 1.6,
      alpha: 0.25 + rand() * 0.6,
      twinkle: rand() * Math.PI * 2,
      twinkleSpeed: 0.15 + rand() * 0.35,
    });
  }
  return stars;
}

// A soft, uneven glow: where each shard sits around its ring at the start, so
// no two sessions begin in quite the same place.
export function shuffledStarts(seed, shards) {
  const rand = mulberry32(seed + 101);
  const starts = [];
  for (let i = 0; i < shards; i++) starts.push(rand() * 360);
  return starts;
}
