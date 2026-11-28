// Lullock — the session's quiet conductor: it starts the canvas, wires the
// title and good-night cards, the hint and chapter lines, the sound, the input
// and the frame loop, and lets the puzzle dim and quiet the room as it goes.
import { CONFIG } from './config.js';
import { makeStars } from './random.js';
import { LullockAudio } from './audio.js';
import { Puzzle, PHASE } from './puzzle.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { applyShot, markShotReady } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;

const canvas = document.getElementById('sky');
const titleCard = document.getElementById('title-card');
const breathCard = document.getElementById('breath-card');
const nightCard = document.getElementById('night-card');
const breathWord = document.getElementById('breath-word');
const breathCount = document.getElementById('breath-count');
const hint = document.getElementById('hint');
const chapterEl = document.getElementById('chapter');
const statusEl = document.getElementById('status');
const beginBtn = document.getElementById('begin-btn');
const againBtn = document.getElementById('again-btn');

let puzzle = new Puzzle(seed);
const stars = makeStars(seed, 260);
const renderer = new Renderer(canvas, stars);
const audio = new LullockAudio();
let input = new Input(canvas, puzzle, renderer);
let shot = applyShot(puzzle, params);
let shotReadyFired = false;
let lastVolume = null;

function show(el, visible) {
  el.classList.toggle('hidden', !visible);
}

function setStatus(text) {
  statusEl.textContent = text;
}

function beginSession() {
  audio.start();
  puzzle.begin();
  show(titleCard, false);
  show(hint, true);
  show(chapterEl, true);
  updateChapterLine();
  setStatus('Lullock has begun. Turn the glowing ring.');
}

function updateChapterLine() {
  const ring = puzzle.active;
  chapterEl.textContent = ring ? ring.chapter.label : '';
}

const BREATH_WORDS = ['one', 'two', 'three', 'four'];

function syncOverlays() {
  const phase = puzzle.phase;
  show(breathCard, phase === PHASE.BREATHING);
  if (phase === PHASE.BREATHING) {
    breathWord.textContent = puzzle.breathPhase === 'in' ? 'breathe in…' : 'breathe out…';
    breathCount.textContent = `breath ${BREATH_WORDS[puzzle.breathIndex] ?? 'four'} of four`;
    show(hint, false);
    show(chapterEl, false);
  }
  if (phase === PHASE.GOODNIGHT && puzzle.goodNightTimer > CONFIG.goodNightDelaySeconds) {
    show(nightCard, true);
    show(breathCard, false);
  }
}

function handleEvents() {
  for (const event of puzzle.drainEvents()) {
    if (event.type === 'settle') {
      audio.chime();
      audio.setVolume(puzzle.volume(), 5);
      updateChapterLine();
      setStatus(`The ${event.chapter} ring has settled. The night grows darker and quieter.`);
    } else if (event.type === 'breathing') {
      setStatus('The puzzle is settled. Breathe with the light, four slow breaths.');
    } else if (event.type === 'goodnight') {
      audio.lullabyClose();
      setStatus('Good night.');
    }
  }
}

beginBtn.addEventListener('click', beginSession);
againBtn.addEventListener('click', () => {
  puzzle = puzzle.beginAgain();
  input.puzzle = puzzle;
  show(nightCard, false);
  show(hint, true);
  show(chapterEl, true);
  updateChapterLine();
  audio.setVolume(puzzle.volume(), 3);
  setStatus('Lullock has begun again. Turn the glowing ring.');
});
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'Enter') {
    if (puzzle.phase === PHASE.TITLE) beginSession();
    else if (puzzle.phase === PHASE.GOODNIGHT && puzzle.goodNightTimer > CONFIG.goodNightDelaySeconds) {
      againBtn.click();
    }
  }
});
window.addEventListener('resize', () => renderer.resize());

// In screenshot mode the overlays match the moment: the title card for the
// start, the hint and chapter line for the dimmed middle, the breathing card
// for the closing cue.
if (shot === 'start') {
  show(titleCard, true);
} else if (shot === 'dim') {
  show(titleCard, false);
  show(hint, true);
  show(chapterEl, true);
  updateChapterLine();
} else if (shot === 'breath') {
  show(titleCard, false);
  show(breathCard, true);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const elapsed = now / 1000;
  input.update(dt);
  puzzle.update(dt, elapsed);
  handleEvents();
  syncOverlays();
  // The sound quiets with the light, even while nobody touches anything.
  if (audio.started) {
    const volume = puzzle.volume();
    if (lastVolume === null || Math.abs(volume - lastVolume) > 0.01) {
      audio.setVolume(volume, 5);
      lastVolume = volume;
    }
  }
  renderer.render(puzzle, elapsed);
  if (shot && !shotReadyFired) {
    shotReadyFired = true;
    markShotReady();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
