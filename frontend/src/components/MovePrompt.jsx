import { loadSave, saveGame } from '../game/storage';
import { OLD_HOST } from '../game/moveSave';
import { Overlay, GTA_PANEL } from './Modals';

const summary = (save) => {
  const hands = save?.stats?.handsPlayed || 0;
  return `$${(save?.bankrolls?.P ?? 140).toFixed(2)} after ${hands} ${hands === 1 ? 'hand' : 'hands'}`;
};
const ROW = 'w-full rounded-lg border border-concrete-600 bg-concrete-800 px-4 py-3 text-left hover:bg-concrete-700 transition-colors';

// Shown when a player arrives with a game from the old address and already has one here.
export function MovePrompt({ incoming, onDone }) {
  const choose = (save) => {
    if (save) {
      saveGame(save);
      window.location.reload();
    } else onDone();
  };
  return (
    <Overlay testid="move-prompt">
      <div role="dialog" aria-modal="true" aria-label="Which game do you want to keep?" className={`${GTA_PANEL} w-full max-w-md p-6 pop-in`}>
        <h2 className="font-display font-extrabold text-3xl leading-none text-concrete-50">Which game do you want to keep?</h2>
        <p className="mt-2 mb-4 text-concrete-200">You have a bankroll here and one from {OLD_HOST}.</p>
        <div className="space-y-2">
          <button data-testid="move-keep-btn" className={ROW} onClick={() => choose(null)}>
            <span className="block font-semibold text-concrete-50">Keep the one here</span>
            <span className="block text-sm text-concrete-300">{summary(loadSave())}</span>
          </button>
          <button data-testid="move-bring-btn" className={ROW} onClick={() => choose(incoming)}>
            <span className="block font-semibold text-concrete-50">Bring my old one over</span>
            <span className="block text-sm text-concrete-300">{summary(incoming)}</span>
          </button>
        </div>
      </div>
    </Overlay>
  );
}
