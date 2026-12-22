// Product analytics (PostHog). All Get2 apps report to one PostHog project, so
// every event carries an `app` label saying which one it came from.
//
// Event names are snake_case, object then past-tense verb, matching the other
// Get2 apps. Nothing is sent from a local or Vercel preview address, so only the
// live site shows up in the numbers. The static /rules page has its own loader,
// public/rules/analytics.js: keep the settings there the same as these.
import { SEAT_CHAR } from './game/constants';

const APP = 'bust-a-lead-pinochle';
// Public by design: it ships in the page and can only send events.
const TOKEN = 'phc_vJcXQG25JvBapLpfphbpa9SajMVoxdW84pETdzhV6azd';
const HOST = 'https://us.i.posthog.com';

let client;

export function isLiveHost(hostname) {
  return !/^(localhost|127\.0\.0\.1|\[::1\])$|\.(local|vercel\.app)$/.test(hostname);
}

// Loads PostHog in its own chunk, so the game doesn't wait for it.
export function initAnalytics(hostname = window.location.hostname) {
  if (client || !isLiveHost(hostname)) return;
  client = import('posthog-js').then(({ default: posthog }) => {
    posthog.init(TOKEN, {
      api_host: HOST,
      defaults: '2026-08-30',
      // Every card played is a click. Captured clicks would bury the events below,
      // and quick play would read as rage clicks.
      autocapture: false,
      rageclick: false,
      // Stamped here, not registered, so the first pageview has it too.
      before_send: (event) => {
        if (event) event.properties.app = APP;
        return event;
      },
    });
    return posthog;
  });
  // Blocked or offline: the game plays on without analytics.
  client.catch(() => {});
}

function track(event, props) {
  client?.then((posthog) => posthog.capture(event, props)).catch(() => {});
}

// What every game event shares: who's at the table and how it's set up.
function tableProps(s) {
  return {
    character: SEAT_CHAR.P,
    opponents: [SEAT_CHAR.W, SEAT_CHAR.E],
    difficulty: s.settings.difficulty,
    skill: s.settings.skill,
    stakes: s.settings.stakesBase,
  };
}

// Dealt the first hand. `resumed` means the bankrolls carried over from an earlier visit.
export function trackGameStarted(s, { from }) {
  track('game_started', { ...tableProps(s), from, resumed: from === 'start_screen' && s.stats.handsPlayed > 0 });
}

// A hand was settled. `result` is made, soft, hard or busted (an infraction).
export function trackHandFinished(s) {
  const net = s.settlement.transfers.reduce(
    (n, t) => n + (t.to === 'P' ? t.amount : 0) - (t.from === 'P' ? t.amount : 0),
    0,
  );
  track('hand_finished', {
    ...tableProps(s),
    result: s.result,
    bid: s.bid,
    player_was_bidder: s.bidWinner === 'P',
    player_net: net,
    threw_in: s.thrownIn,
  });
}

// Someone went broke, which ends the game.
export function trackGameFinished(s, { won }) {
  track('game_finished', { ...tableProps(s), won, hands_played: s.stats.handsPlayed });
}
