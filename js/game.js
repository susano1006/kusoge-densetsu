// Main game controller — state machine + turn engine

const STATE = {
  TITLE:    'title',
  TUTORIAL: 'tutorial',
  BATTLE:   'battle',
  DEATH:    'death',
  CLEAR:    'clear',
};

class Game {
  constructor() {
    this.state  = STATE.TITLE;
    this.player = new Player();
    this.boss   = new Boss();
    this.battle = new BattleSystem(this);
    this.share  = new ShareManager();
    this.audio  = new AudioEngine();
    this.ui     = new UI(this);
    this.bgm    = new BGMPlayer(this.audio.ctx);

    this.turn             = 0;
    this.deaths           = this.share.getDeathCount();
    this.dying            = false;
    this.actionsLocked    = false;
    this.battleStartTime  = null;
    this.timerHidden      = localStorage.getItem('idb_timer_hidden') === 'true';

    this.menuShuffleActive    = false;
    this.menuShuffleTurnsLeft = 0;

    this.instantDeath = new InstantDeathTimer((e) => this._onInstantDeath(e));

    this._bindEvents();
    this._syncLangButtons();
    this.ui.applyLang();
    this.ui.showScreen(STATE.TITLE);
    this._hudLoop();
  }

  // ===== EVENTS =====

  _bindEvents() {
    document.getElementById('btn-lang-jp').addEventListener('click', () => {
      this._initAudio();
      i18n.setLang('jp');
      this._syncLangButtons();
      this.ui.applyLang();
    });
    document.getElementById('btn-lang-en').addEventListener('click', () => {
      this._initAudio();
      i18n.setLang('en');
      this._syncLangButtons();
      this.ui.applyLang();
    });

    document.getElementById('btn-start').addEventListener('click', () => {
      this._initAudio();
      this._startTutorial();
    });
    document.getElementById('btn-ready').addEventListener('click', () => this._startBattle());

    document.getElementById('btn-attack').addEventListener('click',  () => this._onAction('attack'));
    document.getElementById('btn-guard').addEventListener('click',   () => this._onAction('guard'));
    document.getElementById('btn-heal').addEventListener('click',    () => this._onAction('heal'));
    document.getElementById('btn-special').addEventListener('click', () => this._onAction('special'));

    document.getElementById('btn-retry').addEventListener('click', () => this._retry());

    document.getElementById('btn-share-death').addEventListener('click', () => {
      this.share.shareOnDeath(this.deaths);
    });
    document.getElementById('btn-share-clear').addEventListener('click', () => {
      const timeStr = this.share.formatTime(Date.now() - this.battleStartTime);
      this.share.shareOnClear(this.deaths, timeStr, this.share.getClearRate());
    });

    // Keyboard shortcuts (battle)
    document.addEventListener('keydown', (e) => {
      if (this.state !== STATE.BATTLE) return;
      const map = { '1': 'attack', '2': 'guard', '3': 'heal', '4': 'special' };
      if (map[e.key]) this._onAction(map[e.key]);
    });

    // Swipe-up = guard (mobile quick-action)
    let touchStartY = 0;
    document.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (this.state !== STATE.BATTLE) return;
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (dy > 50) this._onAction('guard'); // swipe up = guard
    }, { passive: true });
  }

  _syncLangButtons() {
    document.getElementById('btn-lang-jp').classList.toggle('active', i18n.lang === 'jp');
    document.getElementById('btn-lang-en').classList.toggle('active', i18n.lang === 'en');
  }

  _initAudio() {
    this.audio.resume();
  }

  // ===== SCREENS =====

  _startTutorial() {
    this.bgm.play('title');
    this.ui.applyLang();
    this.ui.showScreen(STATE.TUTORIAL);
  }

  _startBattle() {
    this.player.reset();
    this.boss.reset();
    this.turn             = 0;
    this.dying            = false;
    this.actionsLocked    = false;
    this.menuShuffleActive    = false;
    this.menuShuffleTurnsLeft = 0;
    this.battleStartTime  = Date.now();

    this.share.recordPlay();

    this.bgm.play('battle');

    this.ui.resetActionButtons();
    this.ui.applyLang();
    this.ui.showScreen(STATE.BATTLE);
    this.ui.updateBossHp(this.boss.hp, this.boss.maxHp);
    this.ui.updateHeroHp(this.player.hp);
    this.ui.updateHud(this.turn, this.deaths);
    this.ui.setGuardActive(false);
    this.ui.setGuardEnabled(true);
    this.ui.setActionsEnabled(false);
    this.ui.setStatusEffects('');
    this.ui.setBattleLog('');

    this.ui.setTimerVisible(!this.timerHidden);

    this.state = STATE.BATTLE;
    this.instantDeath.start();
    this._showBossIntro();
  }

  async _showBossIntro() {
    const dialogue = this.boss.getIntroDialogue(this.deaths);
    await this.ui.typewriterMessage(dialogue, 30);
    if (this.dying || this.state !== STATE.BATTLE) return;

    if (this.deaths === 20 && !this.timerHidden) {
      await this._triggerTimerHide();
      if (this.dying || this.state !== STATE.BATTLE) return;
    }

    this.ui.setActionsEnabled(true);
  }

  async _triggerTimerHide() {
    await this.ui.typewriterMessage(i18n.t('timerHideMsg'), 32);
    await this._sleep(700);
    await this.ui.hideTimerWithAnimation();
    this.timerHidden = true;
    localStorage.setItem('idb_timer_hidden', 'true');
  }

  _retry() {
    this.deaths++;
    this.share.setDeathCount(this.deaths);
    this._startBattle();
  }

  // ===== INSTANT DEATH =====

  _onInstantDeath({ survived }) {
    if (this.state !== STATE.BATTLE || this.dying) return;
    if (survived) {
      this.audio.playBlockSuccess();
      this.ui.flashBoss();
      this.ui.setBattleLog(i18n.t('guardBlocked'));
      this.player.deactivateBlock();
      this.ui.setGuardActive(false);
    } else {
      this._die('instant');
    }
  }

  _die(reason) {
    if (this.dying) return;
    this.dying = true;
    this.state = STATE.DEATH;

    this.instantDeath.stop();
    this.bgm.stop();
    this.ui.setActionsEnabled(false);
    this.audio.playInstantDeath();
    this.ui.flashInstantDeath();
    this.ui.screenShake();

    setTimeout(() => {
      this.ui.showDeathScreen(this.deaths + 1, reason, this.deaths);
    }, 500);
  }

  // ===== ACTION HANDLER =====

  async _onAction(action) {
    if (this.state !== STATE.BATTLE || this.dying || this.actionsLocked) return;

    this.actionsLocked = true;
    this.ui.setActionsEnabled(false);

    // Status check
    const actCheck = this.player.canAct();
    if (!actCheck.can) {
      this.ui.setBattleLog(actCheck.reason === 'sleep' ? i18n.t('sleepMsg') : i18n.t('paralysisMsg'));
      this.audio.playBlocked();
      await this._endTurn();
      return;
    }

    // Heal target selection (timer keeps running)
    let healTarget = null;
    if (action === 'heal') {
      healTarget = await this.ui.showHealModal();
    }
    if (this.dying || this.state !== STATE.BATTLE) return;

    const result = this.battle.executePlayerAction(action, healTarget);
    this.ui.setBattleLog(result.log);

    if (result.floatBoss) {
      this.ui.showBossDamageFloat(result.floatBoss.value, result.floatBoss.type);
      this.ui.flashBoss();
    }
    if (result.floatHero) {
      this.ui.showHeroDamageFloat(result.floatHero.value, result.floatHero.type);
    }

    // Sound
    switch (action) {
      case 'attack':  this.audio.playAttack();  if (result.floatBoss) this.audio.playBossHit(); break;
      case 'guard':   this.audio.playGuard();   break;
      case 'heal':    this.audio.playHeal();    break;
      case 'special':
        if      (result.special === 'success') this.audio.playSpecialSuccess();
        else if (result.special === 'fail')    this.audio.playSpecialFail();
        break;
    }

    if (action === 'guard') this.ui.setGuardActive(this.player.isBlocking);

    if (result.special === 'self-death') {
      await this._sleep(300);
      this._die('special');
      return;
    }

    // 奥義カウンター⑨ — 0.5秒後に即死タイマー短縮
    if (result.special === 'success') {
      this.instantDeath.triggerCounter();
      await this._sleep(80);
      this.ui.setBattleLog(result.log + '\n' + i18n.t('specialCounterMsg'));
    }

    this.ui.updateBossHp(this.boss.hp, this.boss.maxHp);
    this.ui.updateHeroHp(this.player.hp);

    if (!this.boss.isAlive()) {
      await this._sleep(400);
      if (!this.dying) this._win();
      return;
    }

    await this._sleep(160);
    if (!this.dying && this.state === STATE.BATTLE) await this._endTurn();
  }

  // ===== END OF TURN =====

  async _endTurn() {
    if (this.dying || this.state !== STATE.BATTLE) return;
    this.turn++;

    // ⑤ レベルアップ（ターン20）— タイマー止まらない！
    if (this.turn === 20 && !this.player.leveledUp) {
      this.player.levelUp();
      this.audio.playLevelUp();
      this.ui.setActionsEnabled(false);
      await this.ui.showLevelUp();
      if (this.dying || this.state !== STATE.BATTLE) return;
      this.ui.setBattleLog(i18n.t('levelUpMsg'));
    }

    // HP-based triggers (each fires once)
    const hpTriggers = this.boss.checkHpTriggers();
    for (const trigger of hpTriggers) {
      if (this.dying || this.state !== STATE.BATTLE) return;
      await this._handleHpTrigger(trigger);
    }
    if (this.dying || this.state !== STATE.BATTLE) return;

    // Phase 2: random status every 3 turns
    if (this.boss.phase >= 2 && this.turn % 3 === 0) {
      const effect = this.battle.applyPhase2Effect(this.player);
      this.ui.setBattleLog(effect === 'sleep' ? i18n.t('statusSleep') : i18n.t('statusParalysis'));
      await this._sleep(350);
    }

    // Damage reversal tick
    if (this.boss.isReversalActive()) {
      this.boss.tickReversal();
      if (!this.boss.isReversalActive()) {
        this.ui.setBattleLog(i18n.t('reversalEndMsg'));
        await this._sleep(350);
      }
    }

    // Random triggers (grace period: first 5 turns)
    if (this.turn > 5) {
      const rand = this.boss.checkRandomTriggers(this.turn);
      if (rand) {
        if (this.dying || this.state !== STATE.BATTLE) return;
        await this._handleRandomTrigger(rand);
      }
    }
    if (this.dying || this.state !== STATE.BATTLE) return;

    // Menu shuffle expiry
    if (this.menuShuffleActive) {
      this.menuShuffleTurnsLeft--;
      if (this.menuShuffleTurnsLeft <= 0) {
        this.menuShuffleActive = false;
        this.ui.resetActionButtons();
      }
    }

    // Player status tick
    this.player.tickEffects();

    // Guard seal unseal (2 turns)
    if (this.player.blockSealed && this.player.guardSealTurns > 0) {
      this.player.guardSealTurns--;
      if (this.player.guardSealTurns <= 0) {
        this.player.blockSealed = false;
        this.instantDeath.unseal();
        this.ui.setGuardEnabled(true);
        this.ui.setBattleLog(i18n.t('guardUnsealed'));
      }
    }

    // Boss normal attack + lunge animation
    if (!this.dying && this.state === STATE.BATTLE) {
      this.ui.triggerBossAttackAnim();
      const bossAtk = this.battle.executeBossAttack();
      this.ui.showHeroDamageFloat(bossAtk.damage, 'hero-damage');
      this.audio.playHeroHit();
      this.ui.updateHeroHp(this.player.hp);
    }

    // HUD + status refresh
    this.ui.updateHud(this.turn, this.deaths);
    this.ui.updateBossHp(this.boss.hp, this.boss.maxHp);

    let statusText = this.player.getStatusText();
    if (this.boss.isReversalActive()) {
      statusText = (statusText ? statusText + '  ' : '') + i18n.t('statusReversal');
    }
    this.ui.setStatusEffects(statusText);
    this._refreshBossMessage();

    // Phase-based BGM switch
    if (this.boss.phase >= 2) this.bgm.play('intense');

    await this._sleep(80);
    if (!this.dying && this.state === STATE.BATTLE) {
      this.actionsLocked = false;
      this.ui.setActionsEnabled(true);
    }
  }

  _refreshBossMessage() {
    if (this.boss.isReversalActive()) {
      this.ui.setMessage(i18n.t('phase3Msg'));
      return;
    }
    if (this.boss.phase >= 2) {
      const p2 = ['phase2TauntA', 'phase2TauntB', 'phase2TauntC'];
      this.ui.setMessage(i18n.t(p2[this.turn % p2.length]));
      return;
    }
    if (this.deaths >= 3 && this.turn >= 5 && this.turn % 6 === 0) {
      this.ui.setMessage(i18n.t('bossIntroSurv'));
      return;
    }
    const taunts = ['bossTaunt1', 'bossTaunt2', 'bossTaunt3', 'bossTaunt4', 'bossTaunt5'];
    this.ui.setMessage(i18n.t(taunts[this.turn % taunts.length]));
  }

  // ===== HP TRIGGERS =====

  async _handleHpTrigger(trigger) {
    switch (trigger) {

      case 'GUARD_SEAL': {  // ⑧
        this.player.blockSealed = true;
        this.player.guardSealTurns = 2;
        this.player.isBlocking = false;
        this.instantDeath.seal();
        this.ui.setGuardActive(false);
        this.ui.setGuardEnabled(false);
        this.ui.setMessage(i18n.t('guardSealMsg'));
        this.ui.setBattleLog(i18n.t('guardSealMsg'));
        await this._sleep(1200);
        break;
      }

      case 'BUG_FAKE': {  // ③ タイマー止まらない！ボタンも動く！
        this.actionsLocked = false;
        this.ui.setActionsEnabled(true);
        await this.ui.showNoiseEffect(3000);
        if (this.dying || this.state !== STATE.BATTLE) return;
        this.actionsLocked = true;
        this.ui.setActionsEnabled(false);
        this.ui.setMessage(i18n.t('bugFakeMsg'));
        await this._sleep(600);
        break;
      }

      case 'FULL_HEAL': {  // ④
        this.boss.fullHeal();
        this.ui.updateBossHp(this.boss.hp, this.boss.maxHp);
        this.ui.setMessage(i18n.t('fullHealMsg'));
        this.ui.showBossDamageFloat('RESET', 'heal');
        this.audio.playFullHeal();
        await this._sleep(1800);
        break;
      }

      case 'HP_ABSORB': {  // ⑥
        const absorbed = this.boss.absorbHp();
        this.ui.updateBossHp(this.boss.hp, this.boss.maxHp);
        this.ui.setMessage(i18n.t('hpAbsorbMsg'));
        this.ui.showBossDamageFloat(`+${absorbed}`, 'heal');
        this.audio.playAbsorb();
        await this._sleep(1800);
        break;
      }

      case 'PHASE2': {
        this.boss.phase = 2;
        this.audio.playPhaseChange();
        await this.ui.showPhaseTransition(2, i18n.t('phase2Msg'));
        this.bgm.play('intense');
        break;
      }

      case 'PHASE3': {
        this.boss.phase = 3;
        this.boss.startReversal();
        this.audio.playPhaseChange();
        await this.ui.showPhaseTransition(3, i18n.t('phase3Msg'));
        this.ui.setBattleLog(i18n.t('reversalMsg'));
        await this._sleep(400);
        break;
      }
    }
  }

  // ===== RANDOM TRIGGERS =====

  async _handleRandomTrigger(trigger) {
    switch (trigger) {

      case 'FLASHBACK': {  // ① タイマー止まらない！ボタンも動く！
        this.ui.setMessage(i18n.t('flashbackMsg'));
        this.actionsLocked = false;
        this.ui.setActionsEnabled(true);
        await this.ui.showFlashback();
        if (this.dying || this.state !== STATE.BATTLE) return;
        this.actionsLocked = true;
        this.ui.setActionsEnabled(false);
        break;
      }

      case 'MENU_SHUFFLE': {  // ②
        this.menuShuffleActive = true;
        this.menuShuffleTurnsLeft = 2;
        this.audio.playMenuShuffle();
        this.ui.setMessage(i18n.t('menuShuffleMsg'));
        this.ui.setBattleLog(i18n.t('menuShuffleMsg'));
        await this.ui.shuffleActionButtons();
        break;
      }

      case 'ATK_SEAL': {  // ⑦
        this.player.atkDownTurns = 3;
        this.player.atk = 3;
        this.ui.setMessage(i18n.t('atkSealMsg'));
        this.ui.setBattleLog(i18n.t('atkSealMsg'));
        await this._sleep(900);
        break;
      }
    }
  }

  // ===== WIN =====

  _win() {
    if (this.state !== STATE.BATTLE || this.dying) return;
    this.state = STATE.CLEAR;
    this.instantDeath.stop();
    this.bgm.stop();
    this.share.recordClear();
    this.audio.playClear();

    const timeStr = this.share.formatTime(Date.now() - this.battleStartTime);
    const rate    = this.share.getClearRate();
    this.ui.showClearScreen(this.deaths, timeStr, rate);
  }

  // ===== HUD LOOP =====

  _hudLoop() {
    const tick = () => {
      if (this.state === STATE.BATTLE && !this.dying && this.instantDeath.running) {
        this.ui.updateInstantDeathBar(
          this.instantDeath.getProgress(),
          this.instantDeath.getRemainingMs()
        );
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  _sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }
}

window.addEventListener('DOMContentLoaded', () => { window.game = new Game(); });
