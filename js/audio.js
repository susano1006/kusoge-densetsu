// 8-bit style sound engine using Web Audio API (no external files)

class AudioEngine {
  constructor() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.enabled = true;
    } catch (e) {
      this.enabled = false;
    }
    this.masterVolume = 0.4;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  _tone(freq, startTime, duration, type = 'square', vol = 0.2) {
    if (!this.enabled) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    const v = vol * this.masterVolume;
    gain.gain.setValueAtTime(v, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  _noise(startTime, duration, vol = 0.1) {
    if (!this.enabled) return;
    const bufSize = this.ctx.sampleRate * duration;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    src.connect(gain);
    gain.connect(this.ctx.destination);
    gain.gain.setValueAtTime(vol * this.masterVolume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.start(startTime);
  }

  playAttack() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    this._tone(440, t, 0.06, 'square', 0.25);
    this._tone(220, t + 0.04, 0.08, 'square', 0.18);
    this._noise(t, 0.05, 0.08);
  }

  playBossHit() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    this._tone(120, t, 0.15, 'sawtooth', 0.3);
    this._noise(t, 0.08, 0.15);
  }

  playGuard() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    this._tone(660, t, 0.08, 'square', 0.2);
    this._tone(880, t + 0.06, 0.1, 'square', 0.18);
  }

  playBlockSuccess() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    [880, 1100, 1320].forEach((f, i) => this._tone(f, t + i * 0.05, 0.12, 'square', 0.2));
  }

  playHeal() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    [523, 659, 784].forEach((f, i) => this._tone(f, t + i * 0.07, 0.12, 'sine', 0.2));
  }

  playHeroHit() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    this._tone(200, t, 0.08, 'square', 0.15);
    this._noise(t, 0.05, 0.05);
  }

  playSpecialSuccess() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    [220, 330, 440, 660, 880, 1100].forEach((f, i) =>
      this._tone(f, t + i * 0.035, 0.15, 'square', 0.22)
    );
  }

  playSpecialFail() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    this._tone(220, t, 0.15, 'sawtooth', 0.2);
    this._tone(165, t + 0.1, 0.2, 'sawtooth', 0.15);
  }

  playInstantDeath() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    // Dramatic descending arpeggio
    [440, 330, 220, 165, 110].forEach((f, i) =>
      this._tone(f, t + i * 0.07, 0.18, 'sawtooth', 0.3)
    );
    this._noise(t, 0.4, 0.2);
  }

  playPhaseChange() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    [55, 110, 220, 110, 55].forEach((f, i) =>
      this._tone(f, t + i * 0.1, 0.25, 'sawtooth', 0.28)
    );
  }

  playLevelUp() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    [330, 415, 523, 659, 784, 1047].forEach((f, i) =>
      this._tone(f, t + i * 0.08, 0.15, 'square', 0.2)
    );
  }

  playFullHeal() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    // Reverse arpeggio (boss getting stronger)
    [880, 660, 440, 330, 220].forEach((f, i) =>
      this._tone(f, t + i * 0.09, 0.15, 'square', 0.22)
    );
  }

  playAbsorb() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.6);
    gain.gain.setValueAtTime(0.3 * this.masterVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.start(t);
    osc.stop(t + 0.65);
  }

  playClear() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    // Victory fanfare
    const melody = [
      [523, 0], [659, 0.12], [784, 0.24],
      [1047, 0.4], [784, 0.56], [880, 0.68], [1047, 0.84],
      [1047, 1.1], [1047, 1.2], [1047, 1.3],
    ];
    melody.forEach(([f, d]) => this._tone(f, t + d, 0.18, 'square', 0.22));
    // Bass
    [130, 165, 196, 261].forEach((f, i) =>
      this._tone(f, t + i * 0.3 + 0.4, 0.25, 'square', 0.15)
    );
  }

  playBlocked() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    this._tone(110, t, 0.15, 'square', 0.12);
  }

  playMenuShuffle() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    [440, 330, 220, 440].forEach((f, i) =>
      this._tone(f, t + i * 0.06, 0.08, 'square', 0.15)
    );
  }
}
