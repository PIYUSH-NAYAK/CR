// ============================================================
// SOUND MANAGER — Procedural Web Audio SFX (no assets needed)
// ============================================================

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.25;
    const init = () => {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      document.removeEventListener('click', init);
      document.removeEventListener('keydown', init);
    };
    document.addEventListener('click', init);
    document.addEventListener('keydown', init);
  }

  play(name) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'hit':       this._tone(800, 0.05, 'square', 0.15); break;
      case 'death':     this._noise(0.15, 0.1); this._tone(200, 0.2, 'sawtooth', 0.1); break;
      case 'spawn':     this._tone(600, 0.05, 'sine', 0.15); this._tone(900, 0.05, 'sine', 0.1, 0.05); break;
      case 'towerShoot':this._tone(1200, 0.03, 'square', 0.08); break;
      case 'towerDestroy': this._noise(0.3, 0.2); this._tone(150, 0.4, 'sawtooth', 0.15); break;
      case 'cardPlay':  this._tone(523, 0.08, 'sine', 0.12); this._tone(659, 0.08, 'sine', 0.1, 0.06); break;
      case 'noElixir':  this._tone(200, 0.1, 'square', 0.08); this._tone(150, 0.15, 'square', 0.06, 0.1); break;
      case 'matchStart':this._tone(523, 0.15, 'sine', 0.15); this._tone(659, 0.15, 'sine', 0.13, 0.15); this._tone(784, 0.2, 'sine', 0.15, 0.3); break;
      case 'matchEnd':  this._tone(784, 0.2, 'sine', 0.15); this._tone(523, 0.3, 'sine', 0.15, 0.4); break;
      case 'overtime':  this._tone(880, 0.1, 'square', 0.12); this._tone(1047, 0.2, 'square', 0.15, 0.3); break;
    }
  }

  _tone(freq, dur, type = 'sine', vol = 0.1, delay = 0) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.value = vol * this.volume;
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(this.ctx.currentTime + delay);
    o.stop(this.ctx.currentTime + delay + dur + 0.01);
  }

  _noise(dur, vol = 0.1) {
    const sz = this.ctx.sampleRate * dur;
    const buf = this.ctx.createBuffer(1, sz, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < sz; i++) d[i] = Math.random() * 2 - 1;
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = vol * this.volume;
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    s.connect(g); g.connect(this.ctx.destination); s.start();
  }

  toggle() { this.enabled = !this.enabled; return this.enabled; }
}
