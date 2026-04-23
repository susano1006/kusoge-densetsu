const BOSS_MAX_HP = 3000;

const TRIGGERS = {
  GUARD_SEAL: { hp: 0.60, fired: false },
  BUG_FAKE:   { hp: 0.50, fired: false },
  FULL_HEAL:  { hp: 0.40, fired: false },
  HP_ABSORB:  { hp: 0.30, fired: false },
  PHASE2:     { hp: 0.20, fired: false },
  PHASE3:     { hp: 0.10, fired: false },
};

class Boss {
  constructor() {
    this.reset();
  }

  reset() {
    this.maxHp = BOSS_MAX_HP;
    this.hp    = BOSS_MAX_HP;
    this.atk   = 10;
    this.phase = 1;
    this.totalDamageReceived = 0;

    for (const t of Object.values(TRIGGERS)) t.fired = false;

    // Random trigger cooldowns
    this.flashbackCooldown    = 10;
    this.menuShuffleCooldown  = 15;
    this.atkSealCooldown      = 25;

    this.reversalTurnsLeft = 0;
  }

  takeDamage(amount, reversed = false) {
    if (reversed) {
      this.hp = Math.min(this.maxHp, this.hp + amount);
      return -amount;
    }
    const actual = Math.min(amount, this.hp);
    this.hp    -= actual;
    this.totalDamageReceived += actual;
    return actual;
  }

  heal(amount, reversed = false) {
    if (reversed) {
      const actual = Math.min(amount, this.hp);
      this.hp    -= actual;
      this.totalDamageReceived += actual;
      return -actual;
    }
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return amount;
  }

  hpPercent() { return this.hp / this.maxHp; }
  isAlive()   { return this.hp > 0; }

  // Pass total deaths so dialogue advances with player progress
  getIntroDialogue(deathCount = 0) {
    if (deathCount === 0) return i18n.t('bossIntro1');
    if (deathCount === 1) return i18n.t('bossIntro2');
    if (deathCount === 2) return i18n.t('bossIntro3');
    return i18n.t('bossIntroSurv');
  }

  checkHpTriggers() {
    const fired = [];
    // Check in HP-descending order (GUARD_SEAL fires first at 60%)
    const order = ['GUARD_SEAL', 'BUG_FAKE', 'FULL_HEAL', 'HP_ABSORB', 'PHASE2', 'PHASE3'];
    for (const key of order) {
      const t = TRIGGERS[key];
      if (!t.fired && this.hpPercent() <= t.hp) {
        t.fired = true;
        fired.push(key);
      }
    }
    return fired;
  }

  checkRandomTriggers(turn) {
    this.flashbackCooldown--;
    this.menuShuffleCooldown--;
    this.atkSealCooldown--;

    if (this.flashbackCooldown <= 0) {
      this.flashbackCooldown = 8 + Math.floor(Math.random() * 5);
      return 'FLASHBACK';
    }
    if (this.menuShuffleCooldown <= 0) {
      this.menuShuffleCooldown = 12 + Math.floor(Math.random() * 6);
      return 'MENU_SHUFFLE';
    }
    if (this.atkSealCooldown <= 0) {
      this.atkSealCooldown = 20 + Math.floor(Math.random() * 10);
      return 'ATK_SEAL';
    }
    return null;
  }

  fullHeal() {
    this.hp = this.maxHp;
    this.totalDamageReceived = 0;
  }

  absorbHp() {
    const absorbed = Math.floor(this.totalDamageReceived / 2);
    this.hp = Math.min(this.maxHp, this.hp + absorbed);
    this.totalDamageReceived = 0;
    return absorbed;
  }

  startReversal()   { this.reversalTurnsLeft = 3; }
  tickReversal()    { if (this.reversalTurnsLeft > 0) this.reversalTurnsLeft--; }
  isReversalActive(){ return this.reversalTurnsLeft > 0; }
}
