class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.maxHp = 100000;
    this.hp = 100000;
    this.baseAtk = 30;
    this.atk = 30;
    this.healPower = 50;

    // Status effects
    this.isBlocking = false;   // ダメージ無効が有効か
    this.sleepTurns = 0;
    this.paralysisTurns = 0;
    this.atkDownTurns = 0;     // 理不尽攻撃⑦
    this.blockSealed = false;  // 理不尽攻撃⑧
    this.guardSealTurns = 0;

    this.level = 1;
    this.leveledUp = false;
  }

  // Tick status effects at end of player turn
  tickEffects() {
    if (this.sleepTurns > 0) this.sleepTurns--;
    if (this.paralysisTurns > 0) this.paralysisTurns--;
    if (this.atkDownTurns > 0) {
      this.atkDownTurns--;
      if (this.atkDownTurns === 0) {
        this.atk = this.baseAtk + (this.level - 1);
      }
    }
  }

  canAct() {
    if (this.sleepTurns > 0) return { can: false, reason: 'sleep' };
    if (this.paralysisTurns > 0 && Math.random() < 0.5) return { can: false, reason: 'paralysis' };
    return { can: true };
  }

  activateBlock() {
    if (this.blockSealed) return false;
    this.isBlocking = true;
    return true;
  }

  deactivateBlock() {
    this.isBlocking = false;
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return amount;
  }

  levelUp() {
    this.level++;
    this.baseAtk = 30 + (this.level - 1);
    if (this.atkDownTurns === 0) {
      this.atk = this.baseAtk;
    }
    this.leveledUp = true;
  }

  getEffectiveAtk() {
    return this.atkDownTurns > 0 ? 3 : this.atk;
  }

  getStatusText() {
    const statuses = [];
    if (this.sleepTurns > 0) statuses.push(i18n.t('statusSleep'));
    if (this.paralysisTurns > 0) statuses.push(i18n.t('statusParalysis'));
    if (this.blockSealed) statuses.push(i18n.t('statusNoGuard'));
    if (this.atkDownTurns > 0) statuses.push(i18n.t('statusAtkDown'));
    return statuses.join('  ');
  }

  isAlive() {
    return this.hp > 0;
  }
}
