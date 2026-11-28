// Lullock — tuning for one slow session. Every number here is chosen so nothing
// ever hurries: the rings turn gently, the night deepens in small steps, and the
// breathing at the end is slower than a resting breath.
export const CONFIG = {
  // Three quiet chapters, one ring each. A chapter ends when its glowing shard
  // settles beneath the crescent at the top of the dial.
  chapters: [
    { name: 'dusk', label: 'dusk — turn the outer ring', shards: 8, radius: 0.40 },
    { name: 'deep night', label: 'deep night — turn the middle ring', shards: 6, radius: 0.29 },
    { name: 'sleep', label: 'sleep — turn the inner ring', shards: 4, radius: 0.18 },
  ],
  // How far a shard may sit from home and still be gently pulled in (degrees).
  snapDegrees: 6,
  // The fastest a ring is ever allowed to turn (degrees per second). Dragging
  // harder does not make it go faster: the puzzle refuses to hurry.
  maxTurnDegreesPerSecond: 42,
  // How quickly a dragged ring settles into its motion (lower = softer).
  dragSmoothing: 0.12,
  // The whole dial breathes almost imperceptibly while you play.
  idleSwayDegrees: 0.6,
  idleSwaySeconds: 26,
  // Dimming: the scene's brightness from the first shard to the last, and the
  // vignette that closes in around the edges as the night deepens.
  brightnessStart: 1.0,
  brightnessEnd: 0.52,
  vignetteStart: 0.25,
  vignetteEnd: 0.78,
  // Sound: the ambient hum's volume from start to finish (it never stops, it
  // only quiets). The settle chime is soft by design.
  volumeStart: 0.5,
  volumeEnd: 0.14,
  chimeVolume: 0.22,
  // The closing breath: four slow breaths, six seconds in, six seconds out.
  breaths: 4,
  breathInSeconds: 6,
  breathOutSeconds: 6,
  // How long the good-night card waits after the last breath (seconds).
  goodNightDelaySeconds: 2.5,
};
