import { buildSeatChars } from '../../config/characters';
import { createCutsceneManager } from '../cutsceneManager';

test('G2 faces Scrap and Baby Boy unless the player picks someone else', () => {
  expect(buildSeatChars('g2')).toEqual({ P: 'g2', W: 'scrap', E: 'babyboy' });
  expect(buildSeatChars('g2', null, 'doolow').E).toBe('doolow');
  expect(buildSeatChars('g2', 'babyboy', null)).toEqual({ P: 'g2', W: 'babyboy', E: 'scrap' });
});

test('the default opponents each taunt, and only when seated', () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  const mgr = createCutsceneManager();
  const seated = ['Scrap', 'BabyBoy'];
  const clips = [0, 3, 6].map((trick) => mgr.requestFlair({ trick, hand: 0, seated }));
  expect(clips.slice(0, 2).sort()).toEqual(['babyboy_taunt', 'scrap_slam']);
  expect(clips[2]).toBeNull();
});
