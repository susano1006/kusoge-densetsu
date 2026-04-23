// Battle logic — processes player actions and boss responses

const SPECIAL_DMG       = 1000;
const SPECIAL_HIT_RATE  = 0.50;
const SPECIAL_FAIL_RATE = 0.30;
// remaining 20% = self-death

class BattleSystem {
  constructor(game) {
    this.game = game;
  }

  executePlayerAction(action, healTarget = null) {
    const { player, boss } = this.game;
    const reversed = boss.isReversalActive();
    const result = { action, log: '', floatBoss: null, floatHero: null, special: null };

    switch (action) {

      case 'attack': {
        const dmg    = player.getEffectiveAtk();
        const actual = boss.takeDamage(dmg, reversed);
        if (actual < 0) {
          // Reversed: attack heals boss
          result.log       = i18n.t('healBossMsg', { heal: Math.abs(actual) });
          result.floatBoss = { value: `+${Math.abs(actual)}`, type: 'heal' };
        } else {
          result.log       = i18n.t('attackMsg', { damage: actual });
          result.floatBoss = { value: actual, type: 'boss-damage' };
        }
        break;
      }

      case 'guard': {
        if (player.blockSealed) {
          result.log = i18n.t('guardSealedMsg');
        } else if (player.isBlocking) {
          result.log = i18n.t('guardAlready');
        } else {
          player.activateBlock();
          this.game.instantDeath.activateBlock();
          result.log = i18n.t('guardMsg');
        }
        break;
      }

      case 'heal': {
        if (healTarget === 'self') {
          if (reversed) {
            // Self-heal reversed: deals damage to self
            player.takeDamage(player.healPower);
            result.log       = i18n.t('healSelfMsg', { heal: -player.healPower });
            result.floatHero = { value: player.healPower, type: 'hero-damage' };
          } else {
            const healed     = player.heal(player.healPower);
            result.log       = i18n.t('healSelfMsg', { heal: healed });
            result.floatHero = { value: `+${healed}`, type: 'heal' };
          }
        } else {
          // Heal boss
          const actual = boss.heal(player.healPower, reversed);
          if (actual < 0) {
            // Reversed: heals boss = damages boss
            result.log       = i18n.t('healBossDmgMsg', { heal: Math.abs(actual) });
            result.floatBoss = { value: Math.abs(actual), type: 'boss-damage' };
          } else {
            result.log       = i18n.t('healBossMsg', { heal: actual });
            result.floatBoss = { value: `+${actual}`, type: 'heal' };
          }
        }
        break;
      }

      case 'special': {
        const roll = Math.random();
        if (roll < SPECIAL_HIT_RATE) {
          const actual = boss.takeDamage(SPECIAL_DMG, reversed);
          if (actual < 0) {
            result.log       = i18n.t('specialSuccess', { damage: `+${Math.abs(actual)}` });
            result.floatBoss = { value: `+${Math.abs(actual)}`, type: 'heal' };
          } else {
            result.log       = i18n.t('specialSuccess', { damage: actual });
            result.floatBoss = { value: actual, type: 'boss-damage' };
          }
          result.special = 'success';
        } else if (roll < SPECIAL_HIT_RATE + SPECIAL_FAIL_RATE) {
          result.log     = i18n.t('specialFail');
          result.special = 'fail';
        } else {
          result.log     = i18n.t('specialSelfDeath');
          result.special = 'self-death';
          player.hp      = 0;
        }
        break;
      }
    }

    return result;
  }

  executeBossAttack() {
    const { player, boss } = this.game;
    player.takeDamage(boss.atk);
    return { damage: boss.atk, log: i18n.t('bossAttack', { damage: boss.atk }) };
  }

  // Returns 'sleep' or 'paralysis'
  applyPhase2Effect(player) {
    if (Math.random() < 0.5) {
      player.sleepTurns = 1;
      return 'sleep';
    } else {
      player.paralysisTurns = 2;
      return 'paralysis';
    }
  }
}
