const mockInit = jest.fn();
const mockCapture = jest.fn();
jest.mock('posthog-js', () => ({ __esModule: true, default: { init: mockInit, capture: mockCapture } }));

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const state = {
  settings: { difficulty: 'hard', skill: 'shooter', stakesBase: 2 },
  stats: { handsPlayed: 3 },
  result: 'made',
  bid: 75,
  bidWinner: 'P',
  thrownIn: false,
  settlement: {
    transfers: [
      { from: 'W', to: 'P', amount: 4 },
      { from: 'E', to: 'P', amount: 4 },
    ],
  },
};

let analytics;
beforeEach(() => {
  jest.resetModules();
  mockInit.mockClear();
  mockCapture.mockClear();
  analytics = require('../../analytics');
});

test('sends nothing from localhost or a Vercel preview', async () => {
  analytics.initAnalytics('localhost');
  analytics.initAnalytics('bust-a-lead-pinochle-git-main-get22.vercel.app');
  analytics.trackGameStarted(state, { from: 'start_screen' });
  await flush();
  expect(mockInit).not.toHaveBeenCalled();
  expect(mockCapture).not.toHaveBeenCalled();
});

test('labels every event with the app on the live site', async () => {
  analytics.initAnalytics('bustalead.com');
  await flush();
  const { before_send } = mockInit.mock.calls[0][1];
  expect(before_send({ event: '$pageview', properties: {} }).properties.app).toBe('bust-a-lead-pinochle');
});

test('reports how a hand and a game went for the player', async () => {
  analytics.initAnalytics('bustalead.com');
  analytics.trackGameStarted(state, { from: 'start_screen' });
  analytics.trackGameStarted(state, { from: 'redeal' });
  analytics.trackHandFinished(state);
  analytics.trackGameFinished(state, { won: true });
  await flush();
  const table = { difficulty: 'hard', skill: 'shooter', stakes: 2 };
  expect(mockCapture.mock.calls).toEqual([
    ['game_started', expect.objectContaining({ ...table, resumed: true })],
    ['game_started', expect.objectContaining({ ...table, resumed: false })],
    ['hand_finished', expect.objectContaining({ ...table, result: 'made', bid: 75, player_was_bidder: true, player_net: 8 })],
    ['game_finished', expect.objectContaining({ ...table, won: true, hands_played: 3 })],
  ]);
});
