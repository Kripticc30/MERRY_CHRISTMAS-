/**
 * Intense, loud celebratory crowd-screaming + whistle + applause + holiday
 * chime fanfare burst for the Present Reveal stage using Web Audio API
 * layered with an energetic speechSynthesis "MERRY CHRISTMAS!" shout.
 */
export class CheerSynthEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: Set<AudioNode> = new Set();
  private timers: number[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  /**
   * Call synchronously inside the user's tap handler ("Open Present" / "Replay Present")
   * so mobile Safari/Chrome unlocks the AudioContext before the timed gift-pop cheer.
   */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private triggerSpeechShout(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const shout = new SpeechSynthesisUtterance('MERRY CHRISTMAS!');
      shout.lang = 'en-US';
      shout.rate = 1.06;
      shout.pitch = 1.24;
      shout.volume = 1;
      window.speechSynthesis.speak(shout);
    } catch {
      // Gracefully skip speech synthesis if unavailable or blocked
    }
  }

  public async playCheer(volume = 0.9): Promise<boolean> {
    this.stop();
    this.triggerSpeechShout();

    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    const now = ctx.currentTime;
    const safeVol = Math.max(0.1, Math.min(1, volume));

    const master = ctx.createGain();
    master.gain.setValueAtTime(safeVol * 0.95, now);
    master.connect(ctx.destination);
    this.activeNodes.add(master);

    // Reusable noise buffer for crowd roar, shouting voices & applause
    const bufferLen = Math.floor(ctx.sampleRate * 3.4);
    const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    // 1. Multi-voice formant-filtered crowd roar ("MERRY! ... CHRISTMAS!!")
    const formantConfigs = [
      { freq: 480, midFreq: 680, endFreq: 760, q: 1.5, gain: 0.28, delay: 0.0 },
      { freq: 920, midFreq: 1320, endFreq: 1520, q: 2.0, gain: 0.24, delay: 0.02 },
      { freq: 1580, midFreq: 2150, endFreq: 2420, q: 2.4, gain: 0.16, delay: 0.04 },
      { freq: 2480, midFreq: 3100, endFreq: 2900, q: 2.8, gain: 0.09, delay: 0.06 },
    ];

    formantConfigs.forEach((cfg) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(cfg.q, now + cfg.delay);
      filter.frequency.setValueAtTime(cfg.freq, now + cfg.delay);
      filter.frequency.exponentialRampToValueAtTime(cfg.midFreq, now + cfg.delay + 0.35);
      filter.frequency.exponentialRampToValueAtTime(cfg.endFreq, now + cfg.delay + 0.72);
      filter.frequency.exponentialRampToValueAtTime(cfg.freq * 1.12, now + cfg.delay + 2.1);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      // Shout swell 1 ("MERRY!")
      gain.gain.linearRampToValueAtTime(cfg.gain, now + cfg.delay + 0.12);
      gain.gain.linearRampToValueAtTime(cfg.gain * 0.65, now + cfg.delay + 0.36);
      // Shout swell 2 ("CHRISTMAS!!")
      gain.gain.linearRampToValueAtTime(cfg.gain * 1.38, now + cfg.delay + 0.56);
      gain.gain.exponentialRampToValueAtTime(cfg.gain * 0.55, now + cfg.delay + 1.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.delay + 3.05);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      src.start(now + cfg.delay);
      src.stop(now + cfg.delay + 3.15);
      this.activeNodes.add(src);
    });

    // 2. Enthusiastic celebratory party whistles rising through the crowd
    const whistles = [
      { startFreq: 1380, peakFreq: 2560, endFreq: 2120, delay: 0.14, dur: 0.52, gain: 0.085 },
      { startFreq: 1620, peakFreq: 2980, endFreq: 2450, delay: 0.44, dur: 0.62, gain: 0.075 },
    ];
    whistles.forEach((w) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(w.startFreq, now + w.delay);
      osc.frequency.exponentialRampToValueAtTime(w.peakFreq, now + w.delay + w.dur * 0.42);
      osc.frequency.exponentialRampToValueAtTime(w.endFreq, now + w.delay + w.dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + w.delay);
      env.gain.linearRampToValueAtTime(w.gain, now + w.delay + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + w.delay + w.dur);

      osc.connect(env);
      env.connect(master);

      osc.start(now + w.delay);
      osc.stop(now + w.delay + w.dur + 0.05);
      this.activeNodes.add(osc);
    });

    // 3. Dense hand-clap applause burst (~2.8s)
    const clapCount = 34;
    for (let i = 0; i < clapCount; i += 1) {
      const t = now + 0.06 + i * 0.076 + Math.sin(i * 9.1) * 0.016;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1350 + (i % 6) * 310, t);
      filter.Q.setValueAtTime(1.3, t);

      const amp = i < 18 ? 0.16 : 0.16 * (1 - (i - 18) / 18);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(amp, t + 0.007);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.078);

      src.connect(filter);
      filter.connect(env);
      env.connect(master);

      src.start(t, (i * 0.063) % 1.5, 0.09);
      this.activeNodes.add(src);
    }

    // 4. Hyped holiday bell & fanfare arpeggio burst (F major celebration)
    const fanfareNotes = [
      { freq: 349.23, time: 0.0, dur: 0.8, type: 'triangle' as OscillatorType, gain: 0.18 },
      { freq: 440.0, time: 0.06, dur: 0.8, type: 'triangle' as OscillatorType, gain: 0.18 },
      { freq: 523.25, time: 0.12, dur: 0.9, type: 'triangle' as OscillatorType, gain: 0.2 },
      { freq: 698.46, time: 0.22, dur: 1.4, type: 'sine' as OscillatorType, gain: 0.22 },
      { freq: 880.0, time: 0.34, dur: 1.35, type: 'sine' as OscillatorType, gain: 0.16 },
      { freq: 1046.5, time: 0.48, dur: 1.65, type: 'sine' as OscillatorType, gain: 0.18 },
      { freq: 1396.91, time: 0.64, dur: 1.45, type: 'sine' as OscillatorType, gain: 0.13 },
      { freq: 1760.0, time: 0.8, dur: 1.2, type: 'sine' as OscillatorType, gain: 0.08 },
    ];

    fanfareNotes.forEach((n) => {
      const osc = ctx.createOscillator();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.time);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + n.time);
      env.gain.linearRampToValueAtTime(n.gain, now + n.time + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

      osc.connect(env);
      env.connect(master);

      osc.start(now + n.time);
      osc.stop(now + n.time + n.dur + 0.05);
      this.activeNodes.add(osc);
    });

    const cleanupTimer = window.setTimeout(() => {
      this.activeNodes.clear();
    }, 3400);
    this.timers.push(cleanupTimer);

    return true;
  }

  public stop(): void {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Node may already have finished stopping
      }
    });
    this.activeNodes.clear();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }
}
