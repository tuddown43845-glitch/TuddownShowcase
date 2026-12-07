class SoundFxEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playStep() {
    this.playTone(150 + Math.random() * 25, 0.045, 'sine', 0.028);
  }

  public playOpenBooth() {
    this.playTone(523.25, 0.12, 'triangle', 0.075, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.075, 0.07);
    this.playTone(783.99, 0.18, 'triangle', 0.065, 0.14);
  }

  public playCloseModal() {
    this.playTone(587.33, 0.09, 'triangle', 0.055, 0);
    this.playTone(440, 0.12, 'triangle', 0.05, 0.06);
  }

  public playLikeHeart() {
    this.playTone(587.33, 0.11, 'sine', 0.085, 0);
    this.playTone(880, 0.15, 'triangle', 0.085, 0.06);
    this.playTone(1174.66, 0.22, 'sine', 0.07, 0.12);
  }

  public playAllExplored() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.08, idx * 0.09);
    });
  }

  public playWarp() {
    const notes = [392.0, 523.25, 659.25, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.16, 'sine', 0.055, idx * 0.05);
    });
  }
}

export const soundFx = new SoundFxEngine();
