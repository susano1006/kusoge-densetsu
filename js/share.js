// X (Twitter) share functionality and clear rate tracking

const STORAGE_KEYS = {
  totalPlays: 'idb_total_plays',
  totalClears: 'idb_total_clears',
  deathCount: 'idb_death_count',
};

const INITIAL_PLAYS = 1000;
const INITIAL_CLEARS = 18;

class ShareManager {
  constructor() {
    // Seed initial values if not set
    if (!localStorage.getItem(STORAGE_KEYS.totalPlays)) {
      localStorage.setItem(STORAGE_KEYS.totalPlays, INITIAL_PLAYS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.totalClears)) {
      localStorage.setItem(STORAGE_KEYS.totalClears, INITIAL_CLEARS);
    }
  }

  recordPlay() {
    const plays = parseInt(localStorage.getItem(STORAGE_KEYS.totalPlays)) + 1;
    localStorage.setItem(STORAGE_KEYS.totalPlays, plays);
  }

  recordClear() {
    const clears = parseInt(localStorage.getItem(STORAGE_KEYS.totalClears)) + 1;
    localStorage.setItem(STORAGE_KEYS.totalClears, clears);
  }

  getClearRate() {
    const plays = parseInt(localStorage.getItem(STORAGE_KEYS.totalPlays));
    const clears = parseInt(localStorage.getItem(STORAGE_KEYS.totalClears));
    if (plays === 0) return '0.0';
    return (clears / plays * 100).toFixed(1);
  }

  getDeathCount() {
    return parseInt(localStorage.getItem(STORAGE_KEYS.deathCount) || 0);
  }

  setDeathCount(n) {
    localStorage.setItem(STORAGE_KEYS.deathCount, n);
  }

  shareOnDeath(deaths) {
    const gameUrl = encodeURIComponent(location.href);
    let text;
    if (i18n.lang === 'jp') {
      text = `即死ラスボスRPG、${deaths}回死んだ…\nボスがヒント教えてくれるけど読んでたら殺された💀\n#即死ラスボス #鬼畜ゲー\n${decodeURIComponent(gameUrl)}`;
    } else {
      text = `I died ${deaths} times in Instant Death Boss RPG...\nThe boss explains hints but kills you while you're reading 💀\n#InstantDeathBoss #RageGame\n${decodeURIComponent(gameUrl)}`;
    }
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  shareOnClear(deaths, timeStr, clearRate) {
    const gameUrl = encodeURIComponent(location.href);
    let text;
    if (i18n.lang === 'jp') {
      text = `即死ラスボスRPGクリア！🏆\n死亡${deaths}回 / タイム${timeStr} / クリア率${clearRate}%\nヒントなんか読んでる暇なかった\n魔王「…正直すまんかった」\n#即死ラスボス #鬼畜ゲー\n${decodeURIComponent(gameUrl)}`;
    } else {
      text = `I beat Instant Death Boss RPG! 🏆\nDeaths: ${deaths} / Time: ${timeStr} / Clear rate: ${clearRate}%\nNo time for the boss's "helpful" hints\nBoss: "...I'm honestly sorry."\n#InstantDeathBoss #RageGame\n${decodeURIComponent(gameUrl)}`;
    }
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  formatTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }
}
