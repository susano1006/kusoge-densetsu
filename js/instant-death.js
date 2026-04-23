// Instant death timer — first fire 1s, then loops 5→7→9→5→7→9…
// Runs independently from turn-based logic using requestAnimationFrame.

const INSTANT_DEATH_FIRST = 1000;
const INSTANT_DEATH_LOOP  = [5000, 7000, 9000];

class InstantDeathTimer {
  constructor(onInstantDeath) {
    this.onInstantDeath  = onInstantDeath;
    this.cycleIndex      = 0;
    this.elapsed         = 0;
    this.currentInterval = INSTANT_DEATH_FIRST;
    this._firstFired     = false;
    this.running         = false;
    this.lastTimestamp   = null;
    this.frameId         = null;
    this.blocked         = false;
    this.sealed          = false;
    this.forcedShort     = false;
  }

  start() {
    this.running         = true;
    this.elapsed         = 0;
    this.cycleIndex      = 0;
    this._firstFired     = false;
    this.currentInterval = INSTANT_DEATH_FIRST;
    this.blocked         = false;
    this.lastTimestamp   = null;
    this._tick(performance.now());
  }

  stop() {
    this.running = false;
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  pause() {
    this.running = false;
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  resume() {
    if (!this.running) {
      this.running       = true;
      this.lastTimestamp = null;
      this._tick(performance.now());
    }
  }

  activateBlock() {
    this.blocked = true;
  }

  deactivateBlock() {
    this.blocked = false;
  }

  seal() {
    this.sealed  = true;
    this.blocked = false;
  }

  unseal() {
    this.sealed = false;
  }

  // 奥義カウンター: 次の即死を0.5秒に強制短縮
  triggerCounter() {
    this.elapsed         = 0;
    this.currentInterval = 500;
    this.forcedShort     = true;
  }

  // Progress ratio for the gauge (0 = just fired, 1 = about to fire)
  getProgress() {
    return Math.min(this.elapsed / this.currentInterval, 1);
  }

  getRemainingMs() {
    return Math.max(0, this.currentInterval - this.elapsed);
  }

  _advance() {
    if (this.forcedShort) {
      this.forcedShort = false;
    }
    if (!this._firstFired) {
      // First fire just completed — switch to loop starting at index 0
      this._firstFired     = true;
      this.cycleIndex      = 0;
      this.currentInterval = INSTANT_DEATH_LOOP[0];
    } else {
      this.cycleIndex      = (this.cycleIndex + 1) % INSTANT_DEATH_LOOP.length;
      this.currentInterval = INSTANT_DEATH_LOOP[this.cycleIndex];
    }
    this.elapsed = 0;
    this.blocked = false;
  }

  _tick(timestamp) {
    if (!this.running) return;

    if (this.lastTimestamp !== null) {
      const delta = Math.min(timestamp - this.lastTimestamp, 200);
      this.elapsed += delta;
    }
    this.lastTimestamp = timestamp;

    if (this.elapsed >= this.currentInterval) {
      const survived = this.blocked;
      this._advance();

      if (survived) {
        this.onInstantDeath({ survived: true });
      } else {
        this.onInstantDeath({ survived: false });
        return;
      }
    }

    this.frameId = requestAnimationFrame((ts) => this._tick(ts));
  }
}
