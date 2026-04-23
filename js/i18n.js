const I18N = {
  jp: {
    title: '即死ラスボスRPG',
    subtitle: 'Instant Death Boss RPG',
    start: 'はじめる',

    tutTitle: '操作説明',
    tutBody: `<span class="highlight">【攻撃】</span> 魔王に30ダメージ<br>
<span class="highlight">【ダメージ無効】</span> 次の即死攻撃を1回防ぐ<br>
<span class="highlight">【回復】</span> 対象に50回復（自分 or 魔王）<br>
<span class="highlight">【奥義】</span> ランダムな効果<br><br>
<span class="warn">⚠ 即死攻撃は時間で飛んでくる</span><br>
<span class="warn">⚠ ダメージ無効で防げる</span><br>
<span class="warn">⚠ ゲージが0になると即死</span>`,
    tutReady: '準備OK！',

    bossName: '大魔王',
    heroName: '勇者',
    turnLabel: 'ターン:',
    deathsLabel: '死亡:',
    specialHint: '奥義: ランダム',
    healTargetTitle: '誰を回復する？',
    healSelf: '自分',
    healBoss: '魔王',

    // Battle messages
    attackMsg: '勇者の攻撃！ {damage} ダメージ！',
    guardMsg: '防御態勢！次の即死を無効化する！',
    guardAlready: 'すでにダメージ無効状態だ！',
    healSelfMsg: '勇者は {heal} HP 回復した！',
    healBossMsg: '魔王を {heal} 回復した！',
    healBossDmgMsg: '魔王に {heal} ダメージ！（反転効果）',
    specialSuccess: '奥義大成功！ {damage} の大ダメージ！',
    specialFail: 'しかし何も起こらなかった…',
    specialSelfDeath: '勇者は自分の力に耐えられなかった…',
    bossAttack: '魔王の攻撃！ {damage} ダメージ！',
    instantDeath: '💀 即死攻撃！',
    guardBlocked: '🛡 ダメージ無効！助かった！',
    guardUnsealed: '盾が返ってきた！ダメージ無効が使えるぞ！',

    // Status effects
    statusSleep: '😴 眠り',
    statusParalysis: '⚡ 麻痺',
    statusNoGuard: '🚫 盾封印',
    statusReversal: '🔄 ダメージ反転！',
    statusAtkDown: '📉 攻撃力低下',

    sleepMsg: '眠っているため行動できない！',
    paralysisMsg: '麻痺で動けなかった！',
    guardSealedMsg: 'ダメージ無効は封印されている！',

    // Phase transitions
    phase2Msg: 'ほう…ここまで来るとは。だが、体が動かなくなったらどうする？',
    phase3Msg: 'フフフ…殴れば殴るほどワシは元気になるぞ',
    reversalMsg: '⚠ ダメージ反転！「回復（魔王対象）」が攻撃になる！',
    reversalEndMsg: 'ダメージ反転が解除された',

    // Boss intro dialogue (cycles with death count)
    bossIntro1: 'ふむ、勇者か。まずは基本を教えてやろう。この攻撃はダメージ無効で──',
    bossIntro2: 'おや、戻ってきたか。次はもう少し丁寧に説明しよう──',
    bossIntro3: '感心だな。今度こそちゃんと聞いてくれ。えーと──',
    bossIntroSurv: '…おまえ、もう説明聞いてないだろ',

    // Unreasonable attack messages
    flashbackMsg: '「ワシの若い頃の話をしてやろう…」',
    flashbackSkip: 'スキップ',
    flashbackConfirm: '本当にスキップしますか？',
    flashbackConfirmY: 'Y',
    flashbackConfirmN: 'N',
    menuShuffleMsg: 'あっ、すまん手が滑った',
    bugFakeMsg: '「…騙されたな」',
    fullHealMsg: '時を戻すぞ。…今のはノーカンだ',
    levelUpTitle: '勇者はレベルアップした！',
    levelUpAtk: '攻撃力 30 → 31',
    levelUpMsg: '「成長を祝ってやろう…その隙にな」',
    hpAbsorbMsg: 'お前の努力、美味かったぞ',
    atkSealMsg: 'ルールはワシが決める',
    atkReturnMsg: 'やっぱり返す',
    guardSealMsg: 'その盾、少し借りるぞ',
    specialCounterMsg: '痛かった。お返しだ',

    // Death screen quotes (change by milestone)
    deathQuote0:      '「…最後まで聞いてくれれば避けられたのに」',
    deathQuote1:      '「また来たか。奇特なやつだ」',
    deathQuote10:     '「10回…まだ諦めないのか」',
    deathQuote50:     '「50回…正直すごいと思ってる」',
    deathQuote100:    '「100回…ワシより根性あるかもしれん」',
    deathQuote200:    '「…強くなった。本当に」',
    deathQuoteSpecial:'「自分の奥義で死ぬやつ、初めて見た」',

    // Timer hide event (death 20)
    timerHideMsg: 'タイマーが見えると簡単すぎるな…消してやろう',

    // Turn-start boss taunts (phase 1)
    bossTaunt1: '避けられるか？',
    bossTaunt2: '次こそ死ぬぞ',
    bossTaunt3: 'フフフ…',
    bossTaunt4: '諦めるな、楽しいぞ',
    bossTaunt5: '今のはノーカンだ',

    // Turn-start boss taunts (phase 2)
    phase2TauntA: 'まだ動けるか？',
    phase2TauntB: '体が重いだろう',
    phase2TauntC: 'ここからが本番だ',

    // Clear screen
    deathCount: '死亡回数: {count}回',
    retry: '🔄 もう一度挑戦',
    shareDeath: '🐦 Xでシェア',
    clearTitle: 'CONGRATULATIONS',
    clearBoss1: 'ば…バカな…ヒントなしで…',
    clearBoss2: 'しかもこの理不尽を超えて…だと…？',
    clearBossSecret: '…正直すまんかった',
    clearTime: 'クリアタイム: {time}',
    clearDeaths: '死亡回数: {count}回',
    clearRate: 'クリア率: {rate}%',
    shareClear: '🐦 Xでシェア',
  },

  en: {
    title: 'Instant Death Boss RPG',
    subtitle: '即死ラスボスRPG',
    start: 'Start',

    tutTitle: 'How to Play',
    tutBody: `<span class="highlight">[Attack]</span> Deal 30 damage to boss<br>
<span class="highlight">[Block]</span> Negate the next instant kill<br>
<span class="highlight">[Heal]</span> Restore 50 HP (self or boss)<br>
<span class="highlight">[Special]</span> Random effect<br><br>
<span class="warn">⚠ Instant kill attacks come on a timer</span><br>
<span class="warn">⚠ Use Block to survive</span><br>
<span class="warn">⚠ When the gauge hits 0, you die</span>`,
    tutReady: "I'm Ready!",

    bossName: 'Dark Lord',
    heroName: 'Hero',
    turnLabel: 'Turn:',
    deathsLabel: 'Deaths:',
    specialHint: 'Special: Random',
    healTargetTitle: 'Heal who?',
    healSelf: 'Self',
    healBoss: 'Boss',

    attackMsg: 'Hero attacks! {damage} damage!',
    guardMsg: 'Braced! Next instant kill negated!',
    guardAlready: 'Already blocking!',
    healSelfMsg: 'Hero recovered {heal} HP!',
    healBossMsg: 'Boss recovered {heal} HP!',
    healBossDmgMsg: '{heal} damage to boss! (Reversal)',
    specialSuccess: 'Special hit! {damage} massive damage!',
    specialFail: 'But nothing happened...',
    specialSelfDeath: "The hero couldn't handle their own power...",
    bossAttack: 'Boss attacks! {damage} damage!',
    instantDeath: '💀 INSTANT KILL!',
    guardBlocked: '🛡 Blocked! Phew!',
    guardUnsealed: 'Shield returned! Block is available again!',

    statusSleep: '😴 Asleep',
    statusParalysis: '⚡ Paralyzed',
    statusNoGuard: '🚫 Block Sealed',
    statusReversal: '🔄 Damage Reversed!',
    statusAtkDown: '📉 Attack Down',

    sleepMsg: "Asleep! Can't act!",
    paralysisMsg: "Paralyzed! Can't move!",
    guardSealedMsg: 'Block is sealed!',

    phase2Msg: "Oh... You've come this far. But what if your body stops moving?",
    phase3Msg: "Heh heh... The more you hit me, the stronger I get",
    reversalMsg: '⚠ Damage reversed! "Heal (Boss)" is now your attack!',
    reversalEndMsg: 'Damage reversal lifted',

    bossIntro1: "Ah, a hero. Let me teach you the basics. This attack can be blocked with Damage Nu—",
    bossIntro2: "Oh, you're back. Let me explain more carefully this ti—",
    bossIntro3: "Impressive. Please listen carefully this time. So, first you—",
    bossIntroSurv: "...You're not even listening anymore, are you?",

    flashbackMsg: '"Let me tell you about my younger days..."',
    flashbackSkip: 'Skip',
    flashbackConfirm: 'Really skip?',
    flashbackConfirmY: 'Y',
    flashbackConfirmN: 'N',
    menuShuffleMsg: "Oops, my hand slipped",
    bugFakeMsg: '"...Fooled you."',
    fullHealMsg: "Let me rewind time. ...That didn't count.",
    levelUpTitle: 'Hero leveled up!',
    levelUpAtk: 'ATK 30 → 31',
    levelUpMsg: '"Let me celebrate your growth... while you\'re distracted."',
    hpAbsorbMsg: 'Your effort was delicious.',
    atkSealMsg: 'I make the rules here.',
    atkReturnMsg: "Fine, I'll give it back.",
    guardSealMsg: "I'll borrow that shield for a bit.",
    specialCounterMsg: 'That hurt. Let me return the favor.',

    // Timer hide event (death 20)
    timerHideMsg: "Seeing the timer makes this too easy... Let me fix that.",

    // Turn-start boss taunts (phase 1)
    bossTaunt1: 'Can you dodge this?',
    bossTaunt2: 'Next one kills you.',
    bossTaunt3: 'Heh heh heh...',
    bossTaunt4: "Don't give up — this is fun.",
    bossTaunt5: "That one didn't count.",

    // Turn-start boss taunts (phase 2)
    phase2TauntA: 'Still moving?',
    phase2TauntB: 'Feeling heavy yet?',
    phase2TauntC: 'Now it gets serious.',

    deathQuote0:       '"...If you\'d listened to my hint, you could have avoided this."',
    deathQuote1:       '"Back again? You\'re an odd one."',
    deathQuote10:      '"10 times... you\'re still not giving up?"',
    deathQuote50:      '"50 times... honestly, I\'m impressed."',
    deathQuote100:     '"100 times... you might have more grit than me."',
    deathQuote200:     '"...You\'ve gotten stronger. Truly."',
    deathQuoteSpecial: '"Dying to your own Special — that\'s a first."',

    deathCount: 'Deaths: {count}',
    retry: '🔄 Try Again',
    shareDeath: '🐦 Share on X',
    clearTitle: 'CONGRATULATIONS',
    clearBoss1: 'Im...Impossible... Without my hints...',
    clearBoss2: 'and through all that unfairness...?',
    clearBossSecret: '...I\'m honestly sorry about all that.',
    clearTime: 'Time: {time}',
    clearDeaths: 'Deaths: {count}',
    clearRate: 'Clear Rate: {rate}%',
    shareClear: '🐦 Share on X',
  }
};

class I18nManager {
  constructor() {
    this.lang = localStorage.getItem('lang') || 'jp';
  }

  setLang(lang) {
    this.lang = lang;
    localStorage.setItem('lang', lang);
  }

  t(key, vars = {}) {
    let str = (I18N[this.lang] && I18N[this.lang][key]) || I18N['jp'][key] || key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(`{${k}}`, v);
    }
    return str;
  }
}

const i18n = new I18nManager();
