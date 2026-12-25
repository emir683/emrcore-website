/**
 * Yumuşak Romantik Piyano / Müzik Kutusu Ambiyansı (Web Audio API)
 * Dış ses dosyası gerektirmez; mobil Safari ve Chrome'da ilk dokunuşla açılır.
 */

export class RomanticAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.timerId = null;
    this.stepIndex = 0;

    // Fmaj7 -> Em7 -> Dm9 -> Cmaj7 (Sıcak, nostaljik vals arpeji — Hz)
    this.sequence = [
      // Fmaj7
      [174.61, 261.63, 329.63, 440.0],
      [329.63, 523.25],
      [392.0],
      [440.0, 659.25],
      // Em7
      [164.81, 246.94, 293.66, 392.0],
      [293.66, 493.88],
      [392.0],
      [493.88, 587.33],
      // Dm9
      [146.83, 220.0, 261.63, 329.63],
      [293.66, 440.0],
      [329.63],
      [523.25, 659.25],
      // Cmaj7
      [130.81, 196.0, 246.94, 329.63],
      [261.63, 392.0],
      [493.88],
      [523.25, 783.99],
    ];
  }

  _ensureContext() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    // Sıcak kadife filtre (sert tizleri yumuşatır)
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1850;
    lp.Q.value = 0.6;

    // Yumuşak oda yankısı (Delay + Feedback)
    this.delayNode = this.ctx.createDelay(1.2);
    this.delayNode.delayTime.value = 0.42;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.32;

    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.34;

    this.masterGain.connect(lp);
    lp.connect(this.ctx.destination);
    lp.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(wetGain);
    wetGain.connect(this.ctx.destination);

    return true;
  }

  async start() {
    if (!this._ensureContext()) return;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (_) {}
    }

    this.isPlaying = true;
    this.isMuted = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.22, now + 1.8);

    if (!this.timerId) {
      this._tick();
      this.timerId = window.setInterval(() => this._tick(), 1150);
    }
  }

  toggleMute() {
    if (!this.ctx) {
      this.start();
      return false;
    }
    this.isMuted = !this.isMuted;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(this.isMuted ? 0.0001 : 0.22, now + 0.45);
    return this.isMuted;
  }

  _tick() {
    if (!this.ctx || !this.isPlaying || this.isMuted) return;
    const chord = this.sequence[this.stepIndex % this.sequence.length];
    this.stepIndex++;

    const baseTime = this.ctx.currentTime + 0.03;
    chord.forEach((freq, idx) => {
      this._playFeltNote(freq, baseTime + idx * 0.14, 2.9, 0.14 / Math.sqrt(chord.length));
    });
  }

  _playFeltNote(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Keçe piyano + müzik kutusu tınısı (temel sinüs + çok hafif üçgen üst harmonik)
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.07;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.35, startTime + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  /** Bukete dokunulduğunda veya yaprak uçurulduğunda zarif arp ışıltısı */
  playSparkleChime() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((f, i) => {
      this._playFeltNote(f, now + i * 0.075, 1.8, 0.09);
    });
  }
}
