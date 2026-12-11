/**
 * All sound is synthesised with WebAudio, chiptune-style: no audio files to download.
 * A short, original looping tune (triangle bass + square arpeggio), plus effects.
 * Off by default. The choice is stored in localStorage (wrapped in try/catch).
 */
const KEY = 'tt-sound';

export function readSoundPref(): boolean {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

function writeSoundPref(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* private mode or storage blocked: keep it in memory only */
  }
}

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

// An original 4-bar progression (C – Am – F – G), 8 sixteenths per bar shown as eighths.
const BASS = [36, 36, 48, 36, 33, 33, 45, 33, 29, 29, 41, 29, 31, 31, 43, 35];
const ARP = [
  [60, 64, 67, 72],
  [57, 60, 64, 69],
  [53, 57, 60, 65],
  [55, 59, 62, 67],
];

export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer = 0;
  private nextAt = 0;
  private beat = 0;
  on = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    this.music = ctx.createGain();
    this.music.gain.value = 0.32;
    this.music.connect(this.master);

    const buf = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noise = buf;
    return ctx;
  }

  /** Schedules the loop a little ahead of time (standard WebAudio look-ahead scheduler). */
  private schedule = () => {
    const ctx = this.ctx;
    if (!ctx || !this.music) return;
    const eighth = 60 / 150 / 2;
    while (this.nextAt < ctx.currentTime + 0.2) {
      const i = this.beat % 32;
      const bar = Math.floor(i / 8) % 4;
      const b = BASS[(Math.floor(i / 2) % 16)];
      if (i % 2 === 0) this.note('triangle', hz(b), this.nextAt, eighth * 1.8, 0.5, this.music);
      const arp = ARP[bar];
      this.note('square', hz(arp[i % 4] + 12), this.nextAt, eighth * 0.7, 0.05, this.music);
      if (i % 4 === 2) this.hat(this.nextAt);
      this.nextAt += eighth;
      this.beat++;
    }
  };

  private note(type: OscillatorType, f: number, t: number, dur: number, vol: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private hat(t: number, vol = 0.05) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    src.connect(hp).connect(g).connect(this.music!);
    src.start(t, 0, 0.06);
  }

  set(on: boolean) {
    this.on = on;
    writeSoundPref(on);
    const ctx = on ? this.ensure() : this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    if (on) {
      void ctx.resume();
      this.nextAt = t + 0.1;
      clearInterval(this.timer);
      this.timer = window.setInterval(this.schedule, 50);
    } else {
      clearInterval(this.timer);
    }
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(on ? 0.6 : 0, t, 0.08);
  }

  private fx(): [AudioContext, GainNode] | null {
    if (!this.on || !this.ctx || !this.master) return null;
    return [this.ctx, this.master];
  }

  /** A soft tick per footstep. */
  step() {
    const a = this.fx();
    if (!a) return;
    const [ctx, out] = a;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2200 + Math.random() * 600;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    src.connect(bp).connect(g).connect(out);
    src.start(t, Math.random() * 0.1, 0.05);
  }

  /** Picking up a ✓ token: a quick rising two-step. */
  blip() {
    const a = this.fx();
    if (!a) return;
    const [ctx, out] = a;
    const t = ctx.currentTime;
    this.note('square', hz(84), t, 0.06, 0.09, out);
    this.note('square', hz(91), t + 0.05, 0.14, 0.08, out);
  }

  /** Jump: a square-wave sweep upwards. */
  jump() {
    const a = this.fx();
    if (!a) return;
    const [ctx, out] = a;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(260, t);
    o.frequency.exponentialRampToValueAtTime(820, t + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.22);
  }

  /** PASS: a short victory jingle. */
  chime() {
    const a = this.fx();
    if (!a) return;
    const [ctx, out] = a;
    const t = ctx.currentTime;
    [72, 76, 79, 84].forEach((m, i) => this.note('square', hz(m), t + i * 0.09, 0.16, 0.09, out));
    this.note('square', hz(88), t + 0.38, 0.5, 0.1, out);
    this.note('triangle', hz(48), t + 0.38, 0.5, 0.3, out);
  }

  /** P1 tag: a low, buzzing "error". */
  thud() {
    const a = this.fx();
    if (!a) return;
    const [ctx, out] = a;
    const t = ctx.currentTime;
    for (const [m, d] of [
      [40, 0],
      [39, 0.14],
    ]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz(m);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.2, t + d + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.22);
      o.connect(g).connect(out);
      o.start(t + d);
      o.stop(t + d + 0.25);
    }
  }
}
