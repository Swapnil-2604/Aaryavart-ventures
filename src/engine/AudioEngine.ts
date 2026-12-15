class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private isMuted = true;
  private isInitialized = false;
  private oscillators: OscillatorNode[] = [];

  public init(withAudio: boolean): void {
    if (this.isInitialized) {
      this.setMuted(!withAudio);
      return;
    }

    if (!withAudio) {
      this.isMuted = true;
      return;
    }

    this.createContext();
    this.setMuted(false);
  }

  private createContext(): void {
    if (this.isInitialized) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 32;
    this.analyser.smoothingTimeConstant = 0.78;
    this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Warm cinematic ambient pad (deep root + fifth + octave)
    const freqs = [65.41, 98.0, 130.81, 196.0];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.2;
    filter.connect(this.masterGain);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.oscillators.push(lfo);

    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;
      g.gain.value = idx === 0 ? 0.16 : 0.07;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      this.oscillators.push(osc);
    });

    this.isInitialized = true;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!muted && !this.isInitialized) {
      this.createContext();
    }
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended' && !muted) {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.22, now, 0.35);
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getFrequencyLevels(): number[] {
    if (this.isMuted || !this.analyser || !this.freqData) {
      return [0.22, 0.22, 0.22, 0.22, 0.22];
    }
    this.analyser.getByteFrequencyData(this.freqData);
    // Sample 5 low-to-mid bins where ambient pad energy lives
    const bins = [0, 1, 2, 3, 5];
    return bins.map((b) => {
      const v = this.freqData ? this.freqData[b] ?? 0 : 0;
      return Math.max(0.22, Math.min(1, v / 190));
    });
  }

  public playClick(): void {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playHover(): void {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.04);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public dispose(): void {
    this.oscillators.forEach((o) => {
      try {
        o.stop();
      } catch {
        // ignore
      }
    });
    this.oscillators = [];
    this.analyser = null;
    this.freqData = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.isInitialized = false;
  }
}

export const audioEngine = new AudioEngine();
