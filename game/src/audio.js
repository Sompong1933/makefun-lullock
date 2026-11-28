// Lullock — sound made from nothing but oscillators, so the app needs no audio
// files and no network. A low hum, a breath of filtered noise, and a soft chime
// each time a ring settles. The hum only ever gets quieter as the night deepens.
export class LullockAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.droneGain = null;
    this.noiseGain = null;
    this.started = false;
    this.volume = 0;
  }

  // Browsers only let sound begin after a gesture, so this runs from the
  // "begin, slowly" button (or a first key press), never on page load.
  start() {
    if (this.started) return;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    this.context = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // The hum: two low sines a few cents apart, beating almost imperceptibly,
    // through a low-pass filter so nothing in it is sharp.
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.55;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    this.droneGain.connect(filter);
    filter.connect(this.master);
    for (const [freq, detune] of [[110, -4], [110, 5], [165, 0]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(this.droneGain);
      osc.start();
    }

    // The night air: looped noise, filtered down to a whisper, fading in and out
    // on a slow cycle like wind through a half-open window.
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 420;
    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.05;
    noise.connect(noiseFilter);
    noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.master);
    noise.start();

    this.started = true;
    this.setVolume(0.5, 3);
  }

  // Ease the whole soundscape toward a new volume. Called as the session
  // progresses, so the sound quiets in step with the dimming.
  setVolume(target, seconds = 4) {
    if (!this.context || !this.master) return;
    this.volume = target;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(target, now + seconds);
  }

  // One soft chime when a ring settles: a low fifth that fades over four
  // seconds, quiet enough never to startle.
  chime() {
    if (!this.context || !this.master) return;
    const ctx = this.context;
    const now = ctx.currentTime;
    for (const [freq, delay] of [[523.25, 0], [783.99, 0.25]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.22, now + delay + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 4);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + delay);
      osc.stop(now + delay + 4.2);
    }
  }

  // The last sound of the session: a single low note that fades to nothing
  // as the good-night card appears.
  lullabyClose() {
    if (!this.context || !this.master) return;
    const ctx = this.context;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 220;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 6);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 6.2);
    this.setVolume(0.02, 6);
  }
}
