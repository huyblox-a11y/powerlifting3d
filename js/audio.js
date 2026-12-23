class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  _canPlay() {
    if (this.muted) return false;
    this.ensureContext();
    return Boolean(this.ctx);
  }

  playBeep(freq = 880, duration = 0.09, volume = 0.14, type = 'sine') {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCommand(kind = 'squat') {
    if (kind === 'squat') {
      this.playBeep(660, 0.12, 0.16, 'triangle');
    } else if (kind === 'rack') {
      this.playBeep(980, 0.14, 0.16, 'triangle');
    } else if (kind === 'lockout') {
      this.playBeep(784, 0.09, 0.14, 'sine');
      setTimeout(() => this.playBeep(1046, 0.16, 0.15, 'sine'), 85);
    }
  }

  playTimingHit(quality) {
    if (quality === 'perfect') {
      this.playBeep(880, 0.09, 0.16, 'triangle');
      setTimeout(() => this.playBeep(1318, 0.16, 0.16, 'triangle'), 70);
    } else if (quality === 'good') {
      this.playBeep(660, 0.11, 0.14, 'triangle');
      setTimeout(() => this.playBeep(880, 0.12, 0.12, 'triangle'), 65);
    } else {
      this.playBeep(210, 0.22, 0.18, 'sawtooth');
    }
  }

  playPushPulse(progress = 0.5) {
    const freq = 150 + progress * 140;
    this.playBeep(freq, 0.05, 0.07, 'triangle');
  }

  playMetalClank(intensity = 1) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.32, 0.14 * intensity);

    // Metallic ring partials
    const freqs = [310, 685, 1140];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f * (0.96 + Math.random() * 0.08), now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 0.22);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol / (idx + 1.2), now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18 + idx * 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    });

    // Short filtered noise burst for impact click
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.08);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 2.0;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(vol * 0.9, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);
  }

  playFootstep() {
    this.playBeep(95, 0.07, 0.12, 'sine');
  }

  playLightBeep(isWhite) {
    if (isWhite) {
      this.playBeep(920, 0.09, 0.12, 'sine');
    } else {
      this.playBeep(240, 0.16, 0.14, 'sawtooth');
    }
  }

  playWhistle(isGood = true) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;

    if (isGood) {
      this._whistleBurst(now, 0.42, 2450, 0.14);
    } else {
      this._whistleBurst(now, 0.18, 1750, 0.14);
      this._whistleBurst(now + 0.24, 0.28, 1450, 0.14);
    }
  }

  _whistleBurst(startTime, duration, baseFreq, volume) {
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, startTime);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(28, startTime);
    lfoGain.gain.setValueAtTime(48, startTime);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.setValueAtTime(volume * 0.9, startTime + duration - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.02);
    lfo.stop(startTime + duration + 0.02);
  }
}

export const audio = new SoundEngine();
