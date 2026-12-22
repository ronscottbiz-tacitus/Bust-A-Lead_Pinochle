import { cleanSave, decodeSave, encodeSave, hasProgress, moveUrl, receiveSave, NEW_ORIGIN, OLD_HOST } from '../moveSave';
import { loadSave, saveGame } from '../storage';

const save = (hands, p = 152) => ({
  bankrolls: { W: 134, E: 134, P: p },
  settings: { difficulty: 'hard', playerChar: 'scrap', oppW: null, sound: false },
  dealer: 'E',
  stats: { handsPlayed: hands, handsMade: 3, softSets: 0, hardSets: 1, biggestPot: 8, winStreak: 1, bestStreak: 2, net: { W: -6, E: -6, P: 12 } },
});
const hashOf = (url) => url.slice(url.indexOf('#'));

beforeEach(() => localStorage.clear());

test('nobody is moved until the switch is on, or from any other address', () => {
  expect(moveUrl(OLD_HOST, false)).toBeNull();
  expect(moveUrl('bustalead.com', true)).toBeNull();
});

test('a save survives the trip to a fresh browser', () => {
  saveGame(save(7));
  const url = moveUrl(OLD_HOST, true);
  expect(url.startsWith(`${NEW_ORIGIN}/#save=`)).toBe(true);
  localStorage.clear();
  expect(receiveSave(hashOf(url))).toBeNull();
  expect(loadSave()).toEqual(save(7));
});

test('the save is only sent once and stays on the old address', () => {
  saveGame(save(7));
  moveUrl(OLD_HOST, true);
  expect(moveUrl(OLD_HOST, true)).toBe(`${NEW_ORIGIN}/`);
  expect(loadSave()).toEqual(save(7));
});

test('a game already started on the new address is never overwritten', () => {
  saveGame(save(2, 200));
  const incoming = receiveSave(`#save=${encodeSave(save(7))}`);
  expect(incoming.stats.handsPlayed).toBe(7);
  expect(loadSave().bankrolls.P).toBe(200);
});

test('junk in the link is ignored', () => {
  expect(decodeSave('not-a-save')).toBeNull();
  expect(cleanSave({ bankrolls: { W: 'x', E: 1, P: 1 } })).toBeNull();
  const odd = cleanSave({ ...save(1), settings: { playerChar: '<img>', difficulty: 'hard' }, extra: 1 });
  expect(odd.settings).toEqual({ difficulty: 'hard' });
  expect(odd.extra).toBeUndefined();
  expect(receiveSave('#save=%%%')).toBeNull();
  expect(loadSave()).toBeNull();
});

test('an untouched save does not count as progress', () => {
  expect(hasProgress({ bankrolls: { W: 140, E: 140, P: 140 }, stats: { handsPlayed: 0 } })).toBe(false);
});
