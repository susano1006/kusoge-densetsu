// UI rendering — screens, HUD, sprite animations, effects

class UI {
  constructor(game) {
    this.game = game;

    this.screens = {
      title:    document.getElementById('screen-title'),
      tutorial: document.getElementById('screen-tutorial'),
      battle:   document.getElementById('screen-battle'),
      death:    document.getElementById('screen-death'),
      clear:    document.getElementById('screen-clear'),
    };

    this.hudTurn           = document.getElementById('hud-turn');
    this.hudDeaths         = document.getElementById('hud-deaths');
    this.instantDeathBar   = document.getElementById('instant-death-bar');
    this.instantDeathTimer = document.getElementById('instant-death-timer');

    this.bossHpBar  = document.getElementById('boss-hp-bar');
    this.bossHpText = document.getElementById('boss-hp-text');
    this.bossCanvas = document.getElementById('boss-canvas');
    this.bossFlash  = document.getElementById('boss-flash');

    this.heroCanvas = document.getElementById('hero-canvas');
    this.heroHpText = document.getElementById('hero-hp-text');

    this.messageText   = document.getElementById('message-text');
    this.battleLogText = document.getElementById('battle-log-text');
    this.statusEffects = document.getElementById('status-effects');

    this.overlayEffect   = document.getElementById('overlay-effect');
    this.modalHealTarget = document.getElementById('modal-heal-target');
    this.gameContainer   = document.getElementById('game-container');
    this.muteBtn         = document.getElementById('btn-mute');

    this.bossCtx = this.bossCanvas.getContext('2d');
    this.heroCtx = this.heroCanvas.getContext('2d');

    this._typewriterTimer = null;

    // Animation state
    this._bossHitAnim  = 0;   // frames remaining
    this._heroHitAnim  = 0;
    this._bossAtkAnim  = 0;   // boss attack lunge
    this._guardAnim    = 0;   // guard shield pulse
    this._clearAnim    = 0;   // win sparkle

    this._spriteLoop();
    this._bindMuteButton();
  }

  // ===== MUTE BUTTON =====

  _bindMuteButton() {
    if (!this.muteBtn) return;
    this.muteBtn.addEventListener('click', () => {
      const muted = this.game.bgm.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
      this.muteBtn.title = muted ? 'Unmute' : 'Mute';
    });
  }

  // ===== SCREENS =====

  showScreen(name) {
    for (const [key, el] of Object.entries(this.screens)) {
      el.classList.toggle('hidden', key !== name);
    }
  }

  // ===== LANGUAGE APPLY =====

  applyLang() {
    const isJp = i18n.lang === 'jp';

    document.getElementById('title-main').textContent     = i18n.t('title');
    document.getElementById('btn-start').textContent      = i18n.t('start');
    document.getElementById('tut-title').textContent      = i18n.t('tutTitle');
    document.getElementById('tut-body').innerHTML         = i18n.t('tutBody');
    document.getElementById('btn-ready').textContent      = i18n.t('tutReady');
    document.getElementById('boss-name').textContent      = i18n.t('bossName');
    document.getElementById('hero-name').textContent      = i18n.t('heroName');
    document.getElementById('special-hint').textContent   = i18n.t('specialHint');
    document.getElementById('heal-target-title').textContent = i18n.t('healTargetTitle');
    document.getElementById('btn-heal-self').textContent  = i18n.t('healSelf');
    document.getElementById('btn-heal-boss').textContent  = i18n.t('healBoss');
    document.getElementById('btn-retry').textContent      = i18n.t('retry');
    document.getElementById('btn-share-death').textContent = i18n.t('shareDeath');
    document.getElementById('btn-share-clear').textContent = i18n.t('shareClear');

    document.getElementById('btn-attack').innerHTML =
      `<span class="btn-icon">⚔</span><span>${isJp ? '攻撃' : 'Attack'}</span><span class="btn-key">[1]</span>`;
    document.getElementById('btn-guard').innerHTML =
      `<span class="btn-icon">🛡</span><span>${isJp ? '無効' : 'Block'}</span><span class="btn-key">[2]</span>`;
    document.getElementById('btn-heal').innerHTML =
      `<span class="btn-icon">💚</span><span>${isJp ? '回復' : 'Heal'}</span><span class="btn-key">[3]</span>`;
    document.getElementById('btn-special').innerHTML =
      `<span class="btn-icon">⚡</span><span>${isJp ? '奥義' : 'Special'}</span><span class="btn-key">[4]</span>`;
  }

  // ===== BATTLE HUD =====

  updateHud(turn, deaths) {
    this.hudTurn.textContent   = i18n.t('turnLabel')   + ' ' + turn;
    this.hudDeaths.textContent = i18n.t('deathsLabel') + ' ' + deaths;
  }

  updateBossHp(hp, maxHp) {
    const pct = Math.max(0, hp / maxHp * 100);
    this.bossHpBar.style.width = pct + '%';
    this.bossHpBar.style.background =
      pct > 50 ? 'var(--hp-green)' : pct > 25 ? 'var(--hp-yellow)' : 'var(--hp-red)';
    this.bossHpText.textContent = `${hp.toLocaleString()} / ${maxHp.toLocaleString()}`;
  }

  updateHeroHp(hp) {
    this.heroHpText.textContent = `HP: ${hp.toLocaleString()}`;
    this.heroHpText.style.color = hp < 50000 ? 'var(--hp-yellow)' : 'var(--hp-green)';
  }

  setTimerVisible(visible) {
    const container = document.getElementById('instant-death-bar-container');
    if (!container) return;
    if (visible) {
      container.style.opacity  = '';
      container.style.display  = '';
    } else {
      container.style.opacity  = '0';
      container.style.display  = 'none';
    }
  }

  hideTimerWithAnimation() {
    return new Promise((resolve) => {
      const container = document.getElementById('instant-death-bar-container');
      if (!container) { resolve(); return; }
      container.style.transition = 'opacity 0.9s ease';
      container.style.opacity    = '0';
      setTimeout(() => {
        container.style.display    = 'none';
        container.style.transition = '';
        resolve();
      }, 900);
    });
  }

  updateInstantDeathBar(progress, remainingMs) {
    const fill = (1 - progress) * 100;
    this.instantDeathBar.style.width = fill + '%';
    this.instantDeathTimer.textContent = (remainingMs / 1000).toFixed(1) + 's';

    this.instantDeathBar.classList.remove('warning', 'critical');
    if (fill <= 15) {
      this.instantDeathBar.classList.add('critical');
      this.instantDeathTimer.style.color = 'var(--accent)';
    } else if (fill <= 35) {
      this.instantDeathBar.classList.add('warning');
      this.instantDeathTimer.style.color = 'var(--accent2)';
    } else {
      this.instantDeathTimer.style.color = 'var(--text-dim)';
    }
  }

  // ===== MESSAGE / LOG =====

  setMessage(text) { this.messageText.textContent = text; }
  setBattleLog(text) { this.battleLogText.textContent = text; }
  setStatusEffects(text) { this.statusEffects.textContent = text; }

  typewriterMessage(text, speed = 34) {
    return new Promise((resolve) => {
      if (this._typewriterTimer) {
        clearInterval(this._typewriterTimer);
        this._typewriterTimer = null;
      }
      let i = 0;
      this.messageText.textContent = '';
      this._typewriterTimer = setInterval(() => {
        if (i < text.length) {
          this.messageText.textContent += text[i++];
        } else {
          clearInterval(this._typewriterTimer);
          this._typewriterTimer = null;
          resolve();
        }
      }, speed);
    });
  }

  // ===== BUTTON STATE =====

  setGuardActive(active) {
    document.getElementById('btn-guard').classList.toggle('active', active);
    if (active) this._guardAnim = 40;
  }

  setActionsEnabled(enabled) {
    document.querySelectorAll('.btn-action').forEach(b => b.disabled = !enabled);
  }

  setGuardEnabled(enabled) {
    document.getElementById('btn-guard').disabled = !enabled;
  }

  shuffleActionButtons() {
    const c = document.getElementById('action-buttons');
    const btns = Array.from(c.children);
    for (let i = btns.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      c.appendChild(btns[j]);
      btns.splice(j, 1);
    }
    return Promise.resolve();
  }

  resetActionButtons() {
    const c = document.getElementById('action-buttons');
    ['btn-attack', 'btn-guard', 'btn-heal', 'btn-special']
      .forEach(id => c.appendChild(document.getElementById(id)));
  }

  // ===== DAMAGE FLOATS =====

  _showFloat(x, y, text, cls) {
    const el = document.createElement('div');
    el.className = `damage-number ${cls}`;
    el.textContent = text;
    const rect = this.gameContainer.getBoundingClientRect();
    el.style.left = (x - rect.left) + 'px';
    el.style.top  = (y - rect.top)  + 'px';
    this.gameContainer.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  showBossDamageFloat(value, type) {
    const r = document.getElementById('boss-sprite-container').getBoundingClientRect();
    const prefix = type === 'heal' ? '+' : '-';
    const display = (type === 'heal' || typeof value === 'string') ? String(value) : String(prefix) + String(value);
    this._showFloat(r.left + r.width / 2, r.top + 8, display, type);
    if (type === 'boss-damage') this._bossHitAnim = 8;
    if (type === 'boss-damage' && value >= 1000) this._bossHitAnim = 18;
  }

  showHeroDamageFloat(value, type) {
    const r = document.getElementById('hero-side').getBoundingClientRect();
    const display = type === 'heal' ? '+' + value : '-' + value;
    this._showFloat(r.left + r.width / 2, r.top, display, type);
    if (type === 'hero-damage') this._heroHitAnim = 8;
  }

  triggerBossAttackAnim() {
    this._bossAtkAnim = 10;
  }

  // ===== EFFECTS =====

  flashBoss() {
    this.bossFlash.classList.add('active');
    setTimeout(() => this.bossFlash.classList.remove('active'), 70);
  }

  flashInstantDeath() {
    this.overlayEffect.className = 'instant-death-flash';
    this.overlayEffect.innerHTML = `<div class="death-flash-text pixel-text">💀</div>`;
    setTimeout(() => {
      this.overlayEffect.className = 'hidden';
      this.overlayEffect.innerHTML = '';
    }, 420);
  }

  screenShake() {
    this.gameContainer.classList.remove('shake');
    void this.gameContainer.offsetWidth; // reflow to restart anim
    this.gameContainer.classList.add('shake');
    setTimeout(() => this.gameContainer.classList.remove('shake'), 520);
  }

  showPhaseTransition(phase, message) {
    return new Promise((resolve) => {
      const color = phase === 3 ? 'rgba(233,69,96,0.55)' : 'rgba(245,166,35,0.45)';
      this.overlayEffect.className = 'phase-overlay';
      this.overlayEffect.style.background = color;
      this.overlayEffect.innerHTML = `<div class="phase-text pixel-text">${message}</div>`;
      this.setMessage(message);

      let op = 1;
      const fade = setInterval(() => {
        op -= 0.04;
        this.overlayEffect.style.opacity = Math.max(0, op);
        if (op <= 0) {
          clearInterval(fade);
          this.overlayEffect.className = 'hidden';
          this.overlayEffect.style.opacity = '';
          this.overlayEffect.style.background = '';
          this.overlayEffect.innerHTML = '';
          resolve();
        }
      }, 35);
    });
  }

  showNoiseEffect(durationMs = 3000) {
    return new Promise((resolve) => {
      this.overlayEffect.className = 'noise-overlay';
      this.overlayEffect.style.pointerEvents = 'none';

      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      this.overlayEffect.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      let start = null;
      let fId;

      const draw = (ts) => {
        if (!start) start = ts;
        canvas.width  = this.overlayEffect.clientWidth  || 480;
        canvas.height = this.overlayEffect.clientHeight || 800;
        const img = ctx.createImageData(canvas.width, canvas.height);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.random() > 0.48 ? 200 + Math.random() * 55 : 10 + Math.random() * 20;
          img.data[i]   = v * (Math.random() > 0.95 ? 3 : 1); // occasional color noise
          img.data[i+1] = v;
          img.data[i+2] = v;
          img.data[i+3] = 170;
        }
        ctx.putImageData(img, 0, 0);

        if (ts - start < durationMs) {
          fId = requestAnimationFrame(draw);
        } else {
          cancelAnimationFrame(fId);
          this.overlayEffect.className = 'hidden';
          this.overlayEffect.style.pointerEvents = '';
          this.overlayEffect.innerHTML = '';
          resolve();
        }
      };
      fId = requestAnimationFrame(draw);
    });
  }

  showLevelUp() {
    return new Promise((resolve) => {
      this.overlayEffect.className = 'modal-overlay';
      this.overlayEffect.style.pointerEvents = 'none';
      this.overlayEffect.innerHTML = `
        <div class="level-up-box">
          <div class="level-up-sparkle">★ ★ ★</div>
          <p class="pixel-text level-up-title">${i18n.t('levelUpTitle')}</p>
          <p class="pixel-text level-up-atk">${i18n.t('levelUpAtk')}</p>
          <p class="pixel-text level-up-note">${i18n.lang === 'jp' ? 'でも+1ダメージ…' : '...+1 damage though'}</p>
        </div>`;
      setTimeout(() => {
        this.overlayEffect.className = 'hidden';
        this.overlayEffect.style.pointerEvents = '';
        this.overlayEffect.innerHTML = '';
        resolve();
      }, 3000);
    });
  }

  showHealModal() {
    return new Promise((resolve) => {
      this.modalHealTarget.classList.remove('hidden');
      const cleanup = (val) => {
        this.modalHealTarget.classList.add('hidden');
        document.getElementById('btn-heal-self').removeEventListener('click', onSelf);
        document.getElementById('btn-heal-boss').removeEventListener('click', onBoss);
        resolve(val);
      };
      const onSelf = () => cleanup('self');
      const onBoss = () => cleanup('boss');
      document.getElementById('btn-heal-self').addEventListener('click', onSelf);
      document.getElementById('btn-heal-boss').addEventListener('click', onBoss);
    });
  }

  // Flashback — only covers top area, action buttons remain usable (timer runs!)
  showFlashback() {
    return new Promise((resolve) => {
      this.overlayEffect.className = 'flashback-overlay';
      this.overlayEffect.innerHTML = `
        <div class="flashback-box">
          <p class="pixel-text flashback-header">～ 回想シーン ～</p>
          <div class="flashback-scene">
            <span class="pixel-text flashback-scene-text">[ 魔王の若い頃… ]</span>
          </div>
          <p class="pixel-text flashback-quote">${i18n.t('flashbackMsg')}</p>
          <button class="btn-pixel flashback-skip-btn" id="fb-skip">${i18n.t('flashbackSkip')}</button>
        </div>`;

      document.getElementById('fb-skip').addEventListener('click', () => {
        const box = this.overlayEffect.querySelector('.flashback-box');
        box.innerHTML = `
          <p class="pixel-text" style="margin-bottom:14px;font-size:9px">${i18n.t('flashbackConfirm')}</p>
          <div style="display:flex;gap:12px;justify-content:center">
            <button class="btn-pixel" id="fb-yes" style="color:var(--accent);border-color:var(--accent);font-size:11px;padding:10px 20px">${i18n.t('flashbackConfirmY')}</button>
            <button class="btn-pixel" id="fb-no" style="font-size:11px;padding:10px 20px">${i18n.t('flashbackConfirmN')}</button>
          </div>`;
        const close = () => {
          this.overlayEffect.className = 'hidden';
          this.overlayEffect.innerHTML = '';
          resolve();
        };
        document.getElementById('fb-yes').addEventListener('click', close);
        document.getElementById('fb-no').addEventListener('click', close);
      });
    });
  }

  // ===== DEATH / CLEAR =====

  showDeathScreen(displayDeaths, reason, priorDeaths) {
    document.getElementById('death-count').textContent = i18n.t('deathCount', { count: displayDeaths });

    let quoteKey;
    if (reason === 'special')      quoteKey = 'deathQuoteSpecial';
    else if (priorDeaths === 0)    quoteKey = 'deathQuote0';
    else if (priorDeaths < 10)     quoteKey = 'deathQuote1';
    else if (priorDeaths < 50)     quoteKey = 'deathQuote10';
    else if (priorDeaths < 100)    quoteKey = 'deathQuote50';
    else if (priorDeaths < 200)    quoteKey = 'deathQuote100';
    else                           quoteKey = 'deathQuote200';

    document.getElementById('death-quote').textContent = i18n.t(quoteKey);
    this.showScreen('death');
  }

  showClearScreen(deaths, timeStr, clearRate) {
    document.getElementById('clear-title').textContent      = i18n.t('clearTitle');
    document.getElementById('clear-boss-line1').textContent = i18n.t('clearBoss1');
    document.getElementById('clear-boss-line2').textContent = i18n.t('clearBoss2');
    document.getElementById('clear-stats').innerHTML =
      i18n.t('clearTime',   { time:  timeStr   }) + '<br>' +
      i18n.t('clearDeaths', { count: deaths    }) + '<br>' +
      i18n.t('clearRate',   { rate:  clearRate });
    this._clearAnim = 1;
    this.showScreen('clear');
    setTimeout(() => {
      document.getElementById('clear-boss-line2').textContent = i18n.t('clearBossSecret');
    }, 2200);
  }

  // ===== SPRITE RENDER LOOP =====

  _spriteLoop() {
    const draw = () => {
      this._drawBoss();
      this._drawHero();
      if (this._bossHitAnim  > 0) this._bossHitAnim--;
      if (this._heroHitAnim  > 0) this._heroHitAnim--;
      if (this._bossAtkAnim  > 0) this._bossAtkAnim--;
      if (this._guardAnim    > 0) this._guardAnim--;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  _drawBoss() {
    const ctx = this.bossCtx;
    const W = this.bossCanvas.width, H = this.bossCanvas.height;
    ctx.clearRect(0, 0, W, H);

    const t      = Date.now() / 1000;
    const bob    = Math.sin(t * 1.7) * 3;
    const phase  = this.game?.boss?.phase ?? 1;
    const hitFlash = this._bossHitAnim > 0;

    // Lunge toward player on attack anim
    const lunge = this._bossAtkAnim > 0
      ? Math.sin((10 - this._bossAtkAnim) / 10 * Math.PI) * 10
      : 0;
    const ox = lunge; // horizontal offset

    ctx.save();
    ctx.translate(ox, 0);

    // Shadow
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(64, 122 + bob * 0.3, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Cape
    ctx.fillStyle = hitFlash ? '#aa00aa' : (phase >= 3 ? '#5a0000' : '#2a002a');
    ctx.fillRect(32, 42 + bob, 64, 50);
    // Cape taper
    ctx.fillStyle = hitFlash ? '#aa00aa' : (phase >= 3 ? '#4a0000' : '#1a001a');
    ctx.beginPath();
    ctx.moveTo(32, 90 + bob);
    ctx.lineTo(96, 90 + bob);
    ctx.lineTo(80, 118 + bob);
    ctx.lineTo(48, 118 + bob);
    ctx.closePath();
    ctx.fill();

    // Body
    const bodyCol = hitFlash ? '#ff8888' : (phase >= 3 ? '#aa0000' : '#8b0000');
    ctx.fillStyle = bodyCol;
    ctx.fillRect(44, 24 + bob, 40, 44);

    // Head
    const headCol = hitFlash ? '#ffaaaa' : (phase >= 3 ? '#880000' : '#6a0000');
    ctx.fillStyle = headCol;
    ctx.fillRect(36, 6 + bob, 56, 30);

    // Horns
    ctx.fillStyle = hitFlash ? '#ffcccc' : '#4a0000';
    ctx.fillRect(34, -2 + bob, 12, 20);
    ctx.fillRect(82, -2 + bob, 12, 20);
    // Horn tip glow
    ctx.fillStyle = phase >= 3 ? '#ff2200' : '#ff6600';
    ctx.fillRect(37, -2 + bob, 6, 6);
    ctx.fillRect(85, -2 + bob, 6, 6);

    // Aura on horn tips
    ctx.globalAlpha = 0.5 + 0.3 * Math.abs(Math.sin(t * 4));
    ctx.fillStyle = phase >= 3 ? '#ff4444' : '#ffaa00';
    ctx.fillRect(36, -4 + bob, 8, 4);
    ctx.fillRect(84, -4 + bob, 8, 4);
    ctx.globalAlpha = 1;

    // Eyes — glow stronger in higher phases
    const eyeBase = hitFlash ? '#ffcccc' : '#ff2020';
    ctx.fillStyle = eyeBase;
    ctx.fillRect(46, 14 + bob, 12, 12);
    ctx.fillRect(70, 14 + bob, 12, 12);
    const eyeGlow = phase >= 3 ? '#ffff00' : '#ff8888';
    ctx.fillStyle = eyeGlow;
    ctx.fillRect(50, 17 + bob, 5, 6);
    ctx.fillRect(74, 17 + bob, 5, 6);

    // Mouth
    ctx.fillStyle = '#220000';
    ctx.fillRect(50, 28 + bob, 28, 4);
    // Teeth
    ctx.fillStyle = '#f0f0f0';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(52 + i * 7, 28 + bob, 4, 3);
    }

    // Arms
    const armCol = hitFlash ? '#ff8888' : (phase >= 3 ? '#aa0000' : '#6a0000');
    ctx.fillStyle = armCol;
    ctx.fillRect(22, 28 + bob, 22, 30);
    ctx.fillRect(84, 28 + bob, 22, 30);
    // Claws
    ctx.fillStyle = '#333';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(22 + i * 5, 58 + bob, 4, 8);
      ctx.fillRect(88 + i * 5, 58 + bob, 4, 8);
    }

    // Phase aura glow
    if (phase >= 2) {
      ctx.globalAlpha = 0.18 + 0.12 * Math.abs(Math.sin(t * 3.5));
      ctx.fillStyle   = phase === 3 ? '#ff2020' : '#ff8800';
      ctx.fillRect(30, 2 + bob, 68, 76);
      ctx.globalAlpha = 1;
    }

    // Particle sparks in phase 3
    if (phase === 3) {
      ctx.globalAlpha = 0.8;
      for (let i = 0; i < 3; i++) {
        if (Math.random() < 0.3) {
          ctx.fillStyle = Math.random() < 0.5 ? '#ff4444' : '#ffff00';
          const px = 36 + Math.random() * 56;
          const py = 8  + Math.random() * 80 + bob;
          ctx.fillRect(px, py, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  _drawHero() {
    const ctx = this.heroCtx;
    const W = this.heroCanvas.width, H = this.heroCanvas.height;
    ctx.clearRect(0, 0, W, H);

    const t       = Date.now() / 1000;
    const bob     = Math.sin(t * 1.3) * 2;
    const hp      = this.game?.player?.hp ?? 100000;
    const hurt    = hp < 50000;
    const guarding = this.game?.player?.isBlocking ?? false;
    const hitFlash = this._heroHitAnim > 0;
    const guardPulse = this._guardAnim > 0;

    // Guard shield aura
    if (guarding || guardPulse) {
      const alpha = guarding
        ? 0.25 + 0.15 * Math.abs(Math.sin(t * 4))
        : (this._guardAnim / 40) * 0.4;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#2980b9';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    // Shadow
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(48, 92 + bob * 0.3, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Boots
    ctx.fillStyle = hitFlash ? '#ffaaaa' : '#1a0a00';
    ctx.fillRect(26, 82 + bob, 18, 10);
    ctx.fillRect(50, 82 + bob, 18, 10);

    // Legs
    ctx.fillStyle = hitFlash ? '#ffbbbb' : '#2c3e50';
    ctx.fillRect(28, 66 + bob, 16, 18);
    ctx.fillRect(52, 66 + bob, 16, 18);

    // Body / armor
    const bodyCol = hitFlash ? '#ff9999' : (hurt ? '#3a3060' : '#1a5fa8');
    ctx.fillStyle = bodyCol;
    ctx.fillRect(28, 32 + bob, 40, 36);
    // Armor highlight
    ctx.fillStyle = hitFlash ? '#ffbbbb' : (hurt ? '#4a4080' : '#2a80c8');
    ctx.fillRect(34, 36 + bob, 12, 20);
    ctx.fillRect(50, 36 + bob, 10, 20);

    // Arms
    ctx.fillStyle = bodyCol;
    ctx.fillRect(12, 34 + bob, 16, 24);
    ctx.fillRect(68, 34 + bob, 16, 24);

    // Sword (right hand) — thrusts forward during boss hit
    const swordX = 82;
    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(swordX, 12 + bob, 6, 46);
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(swordX + 1, 12 + bob, 2, 22);
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(swordX - 5, 32 + bob, 18, 6);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(swordX + 1, 32 + bob, 4, 6);

    // Shield (left hand)
    ctx.fillStyle = hitFlash ? '#ffcccc' : (guarding ? '#5dade2' : '#8b6914');
    ctx.fillRect(4, 28 + bob, 16, 24);
    ctx.fillStyle = hitFlash ? '#ffdddd' : (guarding ? '#85c1e9' : '#a0522d');
    ctx.fillRect(6, 30 + bob, 12, 20);
    ctx.fillStyle = guarding ? '#ffffff' : '#c0392b';
    ctx.fillRect(10, 36 + bob, 4, 8);

    // Head
    const skinCol = hitFlash ? '#ffccaa' : '#f0c070';
    ctx.fillStyle = skinCol;
    ctx.fillRect(30, 10 + bob, 36, 28);

    // Hair
    ctx.fillStyle = hitFlash ? '#aa6633' : '#7a3810';
    ctx.fillRect(28, 6 + bob, 40, 14);
    ctx.fillRect(28, 14 + bob, 6, 10); // sideburn

    // Eyes — hurt expression if low HP
    ctx.fillStyle = '#111';
    if (hurt && !hitFlash) {
      // Worried eyes (tilted)
      ctx.fillRect(38, 22 + bob, 7, 5);
      ctx.fillRect(51, 22 + bob, 7, 5);
      ctx.fillStyle = '#f0c070';
      ctx.fillRect(38, 22 + bob, 3, 2); // tilted highlights
      ctx.fillRect(55, 22 + bob, 3, 2);
    } else {
      ctx.fillRect(38, 20 + bob, 7, 7);
      ctx.fillRect(51, 20 + bob, 7, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(40, 22 + bob, 3, 3);
      ctx.fillRect(53, 22 + bob, 3, 3);
    }
  }
}
