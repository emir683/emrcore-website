/**
 * Fon Müziği Yöneticisi — YouTube IFrame API (aHZAb9bby-Q) + Zarif Arp Efekti
 * - iOS Safari & Android Chrome uyumlu (playsinline: 1, senkron kullanıcı dokunuşu)
 * - Yumuşak ses yükseltme (fade-in) ve kesintisiz döngü (loop)
 * - YouTube erişilemezse otomatik keçe piyano yedeğine geçer
 */

const YOUTUBE_VIDEO_ID = 'aHZAb9bby-Q';
const TARGET_YT_VOLUME = 68;

export class RomanticAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.delayFeedback = null;

    this.ytPlayer = null;
    this.ytReady = false;
    this.ytFailed = false;
    this.ytFadeTimer = null;

    this.isPlaying = false;
    this.isMuted = false;
    this.pendingPlay = false;
    this.fallbackTimerId = null;
    this.stepIndex = 0;

    // Yedek yumuşak piyano akorları (YouTube yüklenemezse devreye girer)
    this.sequence = [
      [174.61, 261.63, 329.63, 440.0],
      [329.63, 523.25],
      [392.0],
      [440.0, 659.25],
      [164.81, 246.94, 293.66, 392.0],
      [293.66, 493.88],
      [392.0],
      [493.88, 587.33],
      [146.83, 220.0, 261.63, 329.63],
      [293.66, 440.0],
      [329.63],
      [523.25, 659.25],
      [130.81, 196.0, 246.94, 329.63],
      [261.63, 392.0],
      [493.88],
      [523.25, 783.99],
    ];

    this._initYouTube();
  }

  _initYouTube() {
    const mountPlayer = () => {
      const hostEl = document.getElementById('yt-bg-player');
      if (!hostEl || !window.YT || !window.YT.Player || this.ytPlayer) return;

      const playerVars = {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        loop: 1,
        playlist: YOUTUBE_VIDEO_ID,
        enablejsapi: 1,
      };
      if (window.location.origin && window.location.origin.startsWith('http')) {
        playerVars.origin = window.location.origin;
      }

      try {
        this.ytPlayer = new window.YT.Player('yt-bg-player', {
          width: '200',
          height: '200',
          videoId: YOUTUBE_VIDEO_ID,
          playerVars,
          events: {
            onReady: () => {
              this.ytReady = true;
              if (this.pendingPlay && !this.isMuted) {
                this._playYouTubeWithFade();
              }
            },
            onStateChange: (event) => {
              // Şarkı bittiğinde kesintisiz başa sar
              if (event.data === window.YT.PlayerState.ENDED && !this.isMuted) {
                try {
                  this.ytPlayer.seekTo(0);
                  this.ytPlayer.playVideo();
                } catch (_) {}
              }
            },
            onError: () => {
              this.ytFailed = true;
              if (this.isPlaying && !this.isMuted) {
                this._startFallbackPiano();
              }
            },
          },
        });
      } catch (_) {
        this.ytFailed = true;
      }
    };

    if (window.YT && window.YT.Player) {
      mountPlayer();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') prev();
        mountPlayer();
      };
    }
  }

  _playYouTubeWithFade() {
    if (!this.ytPlayer || !this.ytReady || this.ytFailed) return;
    try {
      this.ytPlayer.unMute();
      this.ytPlayer.setVolume(8);
      this.ytPlayer.playVideo();

      if (this.ytFadeTimer) window.clearInterval(this.ytFadeTimer);
      let vol = 8;
      this.ytFadeTimer = window.setInterval(() => {
        if (this.isMuted || !this.ytPlayer) {
          window.clearInterval(this.ytFadeTimer);
          this.ytFadeTimer = null;
          return;
        }
        vol = Math.min(TARGET_YT_VOLUME, vol + 5);
        try {
          this.ytPlayer.setVolume(vol);
        } catch (_) {}
        if (vol >= TARGET_YT_VOLUME) {
          window.clearInterval(this.ytFadeTimer);
          this.ytFadeTimer = null;
        }
      }, 120);
    } catch (_) {
      this.ytFailed = true;
      this._startFallbackPiano();
    }
  }

  /** Kullanıcı ilk kez "Dokun & Başla" dediğinde senkron çağrılır (iOS ses izni için) */
  start() {
    this.isPlaying = true;
    this.isMuted = false;
    this.pendingPlay = true;

    // Web Audio bağlamını (buket arp ışıltısı için) senkron uyandır
    this._ensureContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.ytReady && !this.ytFailed) {
      this._playYouTubeWithFade();
    } else if (this.ytFailed) {
      this._startFallbackPiano();
    }
  }

  /** iOS'ta YouTube ilk dokunuşta henüz hazır değilse, sonraki ilk dokunuşta otomatik başlat */
  ensurePlaybackOnGesture() {
    if (!this.isPlaying || this.isMuted || this.ytFailed) return;
    if (!this.ytPlayer || !this.ytReady) return;
    try {
      const st = this.ytPlayer.getPlayerState ? this.ytPlayer.getPlayerState() : -1;
      if (st !== 1 && st !== 3) {
        // 1: PLAYING, 3: BUFFERING
        this._playYouTubeWithFade();
      }
    } catch (_) {}
  }

  toggleMute() {
    if (!this.isPlaying) {
      this.start();
      return false;
    }

    this.isMuted = !this.isMuted;

    if (this.ytPlayer && this.ytReady && !this.ytFailed) {
      try {
        if (this.isMuted) {
          this.ytPlayer.mute();
          this.ytPlayer.pauseVideo();
        } else {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(TARGET_YT_VOLUME);
          this.ytPlayer.playVideo();
        }
      } catch (_) {}
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(this.isMuted ? 0.0001 : 0.22, now + 0.35);
    }

    return this.isMuted;
  }

  // ── WEB AUDIO (BUKET ARP IŞILTISI & YEDEK PİYANO) ──
  _ensureContext() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.22;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1850;
    lp.Q.value = 0.6;

    this.delayNode = this.ctx.createDelay(1.2);
    this.delayNode.delayTime.value = 0.42;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.3;

    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.32;

    this.masterGain.connect(lp);
    lp.connect(this.ctx.destination);
    lp.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(wetGain);
    wetGain.connect(this.ctx.destination);

    return true;
  }

  _startFallbackPiano() {
    if (!this._ensureContext() || this.fallbackTimerId) return;
    this._tickFallback();
    this.fallbackTimerId = window.setInterval(() => this._tickFallback(), 1150);
  }

  _tickFallback() {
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

  /** Bukete dokunulduğunda veya yaprak uçurulduğunda çok hafif arp ışıltısı */
  playSparkleChime() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((f, i) => {
      this._playFeltNote(f, now + i * 0.075, 1.5, 0.055);
    });
  }
}
