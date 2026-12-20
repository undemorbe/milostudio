/**
 * Generative ambient score + UI sounds, synthesized with the Web Audio API.
 * No audio files, no licensing questions, ~0 KB download.
 * Always starts OFF; only an explicit user action calls enable().
 *
 * Score: slow lo-fi e-piano over Fmaj7 / Em7 / Dm7 / Cmaj7, a soft sine bass,
 * a sparse pentatonic melody, vinyl crackle and a low winter-street hush.
 */
export type Sfx = "tick" | "open" | "chime" | "deny" | "key" | "send";

const BPM = 68;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const CHORDS = [
  { notes: [53, 57, 60, 64], bass: 41 }, // Fmaj7
  { notes: [52, 55, 59, 62], bass: 40 }, // Em7
  { notes: [50, 53, 57, 60], bass: 38 }, // Dm7
  { notes: [48, 52, 55, 59], bass: 36 }, // Cmaj7
];
const MELODY = [72, 74, 76, 79, 81, 84]; // C major pentatonic, upper register
const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** Deterministic PRNG so the melody has shape rather than pure noise. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfxBus!: GainNode;
  private ambience: AudioBufferSourceNode[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextBarTime = 0;
  private barIndex = 0;
  private rand = mulberry32(19);
  enabled = false;

  private setup() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);

    // Warm, slightly dull "tape" tone for the music.
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2400;
    tone.Q.value = 0.4;
    this.music = ctx.createGain();
    this.music.gain.value = 0.55;
    this.music.connect(tone).connect(this.master);

    // Short room: a feedback delay reads as a small studio, cheaper than a convolver.
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.23;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const dampen = ctx.createBiquadFilter();
    dampen.type = "lowpass";
    dampen.frequency.value = 1600;
    tone.connect(delay);
    delay.connect(dampen).connect(fb).connect(delay);
    delay.connect(wet).connect(this.master);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.5;
    this.sfxBus.connect(this.master);
    return ctx;
  }

  private noiseBuffer(seconds: number, kind: "crackle" | "brown") {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      if (kind === "crackle") {
        const r = Math.random();
        d[i] = r > 0.9993 ? (Math.random() * 2 - 1) * 0.9 : r > 0.995 ? (Math.random() * 2 - 1) * 0.08 : 0;
      } else {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
    }
    return buf;
  }

  private startAmbience() {
    const ctx = this.ctx!;
    const crackle = ctx.createBufferSource();
    crackle.buffer = this.noiseBuffer(4, "crackle");
    crackle.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    const cg = ctx.createGain();
    cg.gain.value = 0.16;
    crackle.connect(hp).connect(cg).connect(this.master);

    const hush = ctx.createBufferSource();
    hush.buffer = this.noiseBuffer(6, "brown");
    hush.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    const hg = ctx.createGain();
    hg.gain.value = 0.11;
    // Slow swell, like distant traffic under snow.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.045;
    lfo.connect(lfoGain).connect(hg.gain);
    lfo.start();
    hush.connect(lp).connect(hg).connect(this.master);

    crackle.start();
    hush.start();
    this.ambience = [crackle, hush];
  }

  /** Soft electric-piano voice: sine + decaying bell partial, slight detune. */
  private epiano(midi: number, t: number, vel: number, dur: number) {
    const ctx = this.ctx!;
    const f = midiHz(midi);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(vel, t + 0.012);
    out.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.9);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(this.music);

    const body = ctx.createOscillator();
    body.type = "sine";
    body.frequency.value = f;
    body.detune.value = (this.rand() - 0.5) * 8;
    body.connect(out);

    const bell = ctx.createOscillator();
    bell.type = "sine";
    bell.frequency.value = f * 4.01;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.18, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    bell.connect(bg).connect(out);

    for (const o of [body, bell]) {
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  private bass(midi: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = midiHz(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.music);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private scheduleBar(t: number) {
    const chord = CHORDS[this.barIndex % CHORDS.length];
    // Lazy strum on beat 1, a softer push on the "and" of 2.
    chord.notes.forEach((n, i) => this.epiano(n, t + i * 0.025 + (this.rand() * 0.01), 0.07, BAR * 0.95));
    if (this.rand() > 0.35) chord.notes.slice(1).forEach((n, i) => this.epiano(n, t + BEAT * 1.5 + i * 0.02, 0.035, BEAT * 2));
    this.bass(chord.bass, t, BAR * 0.9);
    // Sparse melody: 0-2 notes per bar.
    const count = this.rand() > 0.5 ? (this.rand() > 0.6 ? 2 : 1) : 0;
    for (let i = 0; i < count; i++) {
      const n = MELODY[Math.floor(this.rand() * MELODY.length)];
      const beat = [0.5, 2, 2.5, 3][Math.floor(this.rand() * 4)];
      this.epiano(n, t + beat * BEAT, 0.045, BEAT * 2.5);
    }
    this.barIndex += 1;
  }

  private tickScheduler = () => {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextBarTime < ctx.currentTime + 1.2) {
      this.scheduleBar(this.nextBarTime);
      this.nextBarTime += BAR;
    }
  };

  async enable() {
    const ctx = this.setup();
    await ctx.resume();
    this.enabled = true;
    if (!this.ambience.length) this.startAmbience();
    this.nextBarTime = ctx.currentTime + 0.15;
    if (!this.timer) this.timer = setInterval(this.tickScheduler, 250);
    this.tickScheduler();
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.6);
  }

  disable() {
    this.enabled = false;
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    setTimeout(() => {
      if (!this.enabled) void ctx.suspend();
    }, 700);
  }

  play(name: Sfx) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime + 0.005;
    const blip = (freq: number, at: number, dur: number, vel: number, type: OscillatorType = "sine") => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vel, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g).connect(this.sfxBus);
      o.start(at);
      o.stop(at + dur + 0.02);
    };
    switch (name) {
      case "tick":
        blip(2100, t, 0.035, 0.05);
        break;
      case "key":
        blip(1400 + Math.random() * 300, t, 0.03, 0.04, "triangle");
        break;
      case "open":
        blip(midiHz(76), t, 0.25, 0.09);
        blip(midiHz(83), t + 0.07, 0.35, 0.07);
        break;
      case "send":
        [72, 76, 79].forEach((m, i) => blip(midiHz(m), t + i * 0.06, 0.4, 0.07));
        break;
      case "chime":
        [79, 83, 86, 91].forEach((m, i) => blip(midiHz(m), t + i * 0.05, 0.9, 0.06));
        break;
      case "deny":
        blip(110, t, 0.12, 0.12, "square");
        blip(98, t + 0.13, 0.18, 0.12, "square");
        break;
    }
  }
}

export const sound = typeof window === "undefined" ? null : new SoundEngine();
