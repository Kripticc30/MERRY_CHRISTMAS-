import {
  BAR_DURATION_SECONDS,
  CHRISTMAS_BELL_MELODY,
  CHRISTMAS_CHORD_PROGRESSION,
  SYNTH_BPM,
  clampVolume,
  midiToFrequency,
} from './musicData';

/**
 * Built-in Web Audio API synthesizer playing a gentle, lo-fi chill
 * Christmas pop chord progression with a warm celesta/bell melody.
 * Used out of the box when no local MP3/WAV file is loaded.
 */
export class HolidaySynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private schedulerId: number | null = null;
  private nextBarTime = 0;
  private barIndex = 0;
  private volume = 0.55;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.6;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.volume * 0.42;

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.filter = filter;
      this.masterGain = masterGain;
    }
    return this.ctx;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public setVolume(nextVolume: number): void {
    this.volume = clampVolume(nextVolume);
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, now, 0.04);
    }
  }

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.playing) return true;
    this.playing = true;
    this.barIndex = 0;
    this.nextBarTime = ctx.currentTime + 0.08;

    this.scheduleAhead();
    this.schedulerId = window.setInterval(() => {
      this.scheduleAhead();
    }, 350);

    return true;
  }

  public stop(): void {
    this.playing = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {
        // Ignore close errors during unmount
      });
      this.ctx = null;
      this.masterGain = null;
      this.filter = null;
    }
  }

  private scheduleAhead(): void {
    if (!this.playing || !this.ctx || !this.filter) return;
    const lookahead = 1.6;
    while (this.nextBarTime < this.ctx.currentTime + lookahead) {
      this.scheduleBar(this.barIndex, this.nextBarTime);
      this.nextBarTime += BAR_DURATION_SECONDS;
      this.barIndex = (this.barIndex + 1) % CHRISTMAS_CHORD_PROGRESSION.length;
    }
  }

  private scheduleBar(barIndex: number, startTime: number): void {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;

    const chord = CHRISTMAS_CHORD_PROGRESSION[barIndex];
    const beatSeconds = 60 / SYNTH_BPM;

    // Warm electric-piano style chord pad
    chord.padMidis.forEach((midi, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(midiToFrequency(midi), startTime);
      // Slight gentle warmth detune across chord voices
      osc.detune.setValueAtTime((idx - 2) * 3.5, startTime);

      const peak = 0.075 / Math.sqrt(chord.padMidis.length);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.22);
      gain.gain.exponentialRampToValueAtTime(peak * 0.58, startTime + BAR_DURATION_SECONDS * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + BAR_DURATION_SECONDS + 0.35);

      osc.connect(gain);
      gain.connect(target);
      osc.start(startTime);
      osc.stop(startTime + BAR_DURATION_SECONDS + 0.4);
    });

    // Soft rounded sub-bass root note
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(midiToFrequency(chord.bassMidi), startTime);
    bassGain.gain.setValueAtTime(0.0001, startTime);
    bassGain.gain.linearRampToValueAtTime(0.11, startTime + 0.14);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, startTime + BAR_DURATION_SECONDS * 0.96);
    bassOsc.connect(bassGain);
    bassGain.connect(target);
    bassOsc.start(startTime);
    bassOsc.stop(startTime + BAR_DURATION_SECONDS + 0.05);

    // Subtle soft holiday celesta / bell melody
    const barNotes = CHRISTMAS_BELL_MELODY.filter((note) => note.bar === barIndex);
    for (const note of barNotes) {
      const noteTime = startTime + note.beat * beatSeconds;
      const dur = note.durationBeats * beatSeconds;
      this.triggerBellNote(note.midi, noteTime, dur, note.velocity);
    }
  }

  private triggerBellNote(
    midi: number,
    startTime: number,
    durationSec: number,
    velocity: number
  ): void {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;

    const freq = midiToFrequency(midi);
    const fundamental = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, startTime);

    // Soft bell harmonic shimmer (2x octave + slight decay)
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.16, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(0.6, durationSec));

    const peak = 0.095 * velocity;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.8, durationSec * 1.45));

    fundamental.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(target);

    fundamental.start(startTime);
    overtone.start(startTime);
    const endTime = startTime + Math.max(0.9, durationSec * 1.5);
    fundamental.stop(endTime);
    overtone.stop(endTime);
  }
}
