// ============================================================
// SOUND MANAGER — Web Audio API sound effects
// Phase 6: Polish & Game Feel
// ============================================================

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.3;
    this._initOnInteraction();
  }

  _initOnInteraction() {
    const handler = () => {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      document.removeEventListener('click', handler);
      document.removeEventListener('keydown', handler);
    };
    document.addEventListener('click', handler);
    document.addEventListener('keydown', handler);
  }

  play(name) {
    if (!this.ctx || !this.enabled) return;

    switch (name) {
      case 'hit':
        this._playTone(800, 0.05, 'square', 0.15);
        break;
      case 'death':
        this._playNoise(0.15, 0.1);
        this._playTone(200, 0.2, 'sawtooth', 0.1);
        break;
      case 'spawn':
        this._playTone(600, 0.05, 'sine', 0.15);
        this._playTone(900, 0.05, 'sine', 0.1, 0.05);
        break;
      case 'towerShoot':
        this._playTone(1200, 0.03, 'square', 0.08);
        break;
      case 'towerDestroy':
        this._playNoise(0.3, 0.2);
        this._playTone(150, 0.4, 'sawtooth', 0.15);
        this._playTone(100, 0.5, 'sawtooth', 0.1, 0.2);
        break;
      case 'cardPlay':
        this._playTone(523, 0.08, 'sine', 0.12);
        this._playTone(659, 0.08, 'sine', 0.1, 0.06);
        break;
      case 'noElixir':
        this._playTone(200, 0.1, 'square', 0.08);
        this._playTone(150, 0.15, 'square', 0.06, 0.1);
        break;
      case 'matchStart':
        this._playTone(523, 0.15, 'sine', 0.15);
        this._playTone(659, 0.15, 'sine', 0.13, 0.15);
        this._playTone(784, 0.2, 'sine', 0.15, 0.3);
        break;
      case 'matchEnd':
        this._playTone(784, 0.2, 'sine', 0.15);
        this._playTone(659, 0.2, 'sine', 0.13, 0.2);
        this._playTone(523, 0.3, 'sine', 0.15, 0.4);
        break;
      case 'overtime':
        this._playTone(880, 0.1, 'square', 0.12);
        this._playTone(880, 0.1, 'square', 0.12, 0.15);
        this._playTone(1047, 0.2, 'square', 0.15, 0.3);
        break;
      case 'tick':
        this._playTone(1000, 0.02, 'sine', 0.05);
        break;
    }
  }

  _playTone(freq, duration, type = 'sine', vol = 0.1, delay = 0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol * this.volume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration + 0.01);
  }

  _playNoise(duration, vol = 0.1) {
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.value = vol * this.volume;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    source.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}
