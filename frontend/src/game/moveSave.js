// Carries a player's bankrolls, settings and stats from the old address to the new one.
// Browsers keep saves per address, so the old site has to read its own save and hand it over
// in the link. It travels after the "#", which browsers never send to a server.
//
// Live since Dec 21, 2026. Leave the old address attached to the same Vercel project with no
// redirect on its home page, or it can't read the saves. vercel.json forwards only /rules.
import { CHARACTERS, PLAYER_PICKS } from '../config/characters';
import { SEATS } from './constants';
import { loadSave, saveGame } from './storage';

export const OLD_HOST = 'pinochle.get2.one';
export const NEW_ORIGIN = 'https://bustalead.com';
export const MOVE_IS_LIVE = true;
const SENT_KEY = 'bust-a-lead-moved';
const HASH = '#save=';

const ALLOWED = {
  bidBase: [60, 65],
  sortMode: ['suit', 'rank'],
  animSpeed: ['slow', 'normal', 'fast'],
  sound: [true, false],
  stakesBase: [1, 2, 5],
  difficulty: ['easy', 'normal', 'hard'],
  muteTaunts: [true, false],
  convictBoldness: ['cautious', 'balanced', 'bold'],
  convictRenege: ['off', 'low', 'high'],
  tutorialHints: [true, false],
  playerChar: PLAYER_PICKS,
  oppW: [null, ...Object.keys(CHARACTERS)],
  oppE: [null, ...Object.keys(CHARACTERS)],
  skill: ['dumptruck', 'alight', 'shooter'],
};
const COUNTS = ['handsPlayed', 'handsMade', 'softSets', 'hardSets', 'winStreak', 'bestStreak'];
const LIMIT = 1e7;
const amount = (n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= LIMIT;
const count = (n) => Number.isInteger(n) && n >= 0 && n <= LIMIT;

// Anyone can write a link, so only known fields with sensible values get through.
export function cleanSave(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const { bankrolls, settings, stats } = raw;
  if (!bankrolls || !SEATS.every((k) => amount(bankrolls[k]))) return null;
  const out = {
    bankrolls: Object.fromEntries(SEATS.map((k) => [k, bankrolls[k]])),
    settings: {},
    dealer: SEATS.includes(raw.dealer) ? raw.dealer : 'P',
    stats: {},
  };
  Object.entries(ALLOWED).forEach(([k, values]) => {
    if (settings && values.includes(settings[k])) out.settings[k] = settings[k];
  });
  COUNTS.forEach((k) => {
    out.stats[k] = count(stats?.[k]) ? stats[k] : 0;
  });
  out.stats.biggestPot = amount(stats?.biggestPot) ? stats.biggestPot : 0;
  out.stats.net = Object.fromEntries(SEATS.map((k) => [k, amount(stats?.net?.[k]) ? stats.net[k] : 0]));
  return out;
}

export function hasProgress(save) {
  if (!save) return false;
  return (save.stats?.handsPlayed || 0) > 0 || SEATS.some((k) => (save.bankrolls?.[k] ?? 140) !== 140);
}

export const encodeSave = (save) => encodeURIComponent(btoa(JSON.stringify(save)));
export function decodeSave(text) {
  try {
    return cleanSave(JSON.parse(atob(decodeURIComponent(text))));
  } catch {
    return null;
  }
}

// On the old address: where to send this visitor, or null to stay put.
// The save goes along once, so an old bookmark can't keep offering a stale game.
export function moveUrl(hostname, live = MOVE_IS_LIVE) {
  if (!live || hostname !== OLD_HOST) return null;
  const save = cleanSave(loadSave());
  let sent = false;
  try {
    sent = !!localStorage.getItem(SENT_KEY);
    if (save && !sent) localStorage.setItem(SENT_KEY, '1');
  } catch {
    // Storage is blocked, so there is nothing to carry.
  }
  return save && !sent ? `${NEW_ORIGIN}/${HASH}${encodeSave(save)}` : `${NEW_ORIGIN}/`;
}

// On the new address: take in a save that arrived in the link. Returns it only when this
// browser already has a game here, so the player can choose which one to keep.
export function receiveSave(hash) {
  if (!hash.startsWith(HASH)) return null;
  const incoming = decodeSave(hash.slice(HASH.length));
  if (!incoming) return null;
  const here = loadSave();
  if (!hasProgress(here)) {
    saveGame(incoming);
    return null;
  }
  return hasProgress(incoming) ? incoming : null;
}
