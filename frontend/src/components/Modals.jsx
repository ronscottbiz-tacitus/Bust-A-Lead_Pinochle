import { useState, useEffect, useCallback, useMemo } from 'react';
import { SEAT_LABEL, SEATS, SEAT_AVATAR, SUIT_BY_KEY } from '../game/constants';
import { saveTarget } from '../game/scoring';
import { computeMeld } from '../game/meld';
import { Card } from './Card';
import { videoSources, CUTSCENE_LIBRARY } from './CutsceneOverlay';
import { Play, Trophy, Skull, AlertTriangle, X, ArrowRight, RotateCcw, BarChart3, History, RefreshCw, Home, Layers, Gavel, ShieldAlert, Film, SkipForward, ChevronLeft, ChevronRight, LayoutGrid, PlayCircle, Coins, Heart, Flag, Eye, Zap, Swords, HandMetal, Check } from 'lucide-react';

const money = (n) => `$${n.toFixed(2)}`;

function renegeTaunt(busted) {
  if (!busted) return null;
  const reason = String(busted.reason);
  const opp = busted.seat === 'W' ? SEAT_LABEL.E : SEAT_LABEL.W;
  const me = SEAT_LABEL.P;
  if (reason.includes('FALSE ACCUSATION')) return `${opp}: Ain't nobody renege, ${me} — sit yo' paranoid self down.`;
  if (reason.includes('RENEGE CONFIRMED')) return `${SEAT_LABEL[busted.seat]}: Man… ${me} got eyes in the back of his head.`;
  if (reason.includes('RENEGE') || reason.includes('VIOLATION')) return `${opp}: Caught you slippin', ${me}! That's a hard set.`;
  return null;
}
export const GTA_PANEL = 'bg-concrete-900 border border-concrete-600 rounded-2xl shadow-2xl';

export function MeldDrawer({ state, onClose }) {
  const s = state;
  const [openItem, setOpenItem] = useState(null);
  if (!s.bidWinner) return null;
  let meld;
  if (s.phase === 'discard' && s.bidWinner === 'P') {
    const dset = new Set(s.discards);
    meld = computeMeld(s.hands.P.filter((c) => !dset.has(c.id)), s.trump);
  } else {
    meld = s.meld[s.bidWinner] || { items: [], total: 0 };
  }
  return (
    <div data-testid="meld-drawer" className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm h-full bg-concrete-950/97 border-l-2 border-gold-500/50 shadow-2xl p-5 overflow-y-auto float-up">
        <button
          data-testid="close-meld-btn"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-concrete-800 border border-gold-500/30 text-gold-200 hover:text-white"
        >
          <X size={16} />
        </button>
        <div className="flex items-center gap-2 text-gold-400 mb-1">
          <Layers size={18} />
          <div className="font-display font-extrabold text-2xl">{SEAT_LABEL[s.bidWinner]}'s Meld</div>
        </div>
        <div className="text-4xl font-mono-stat font-black text-gold-300 mb-4">{meld.total} pts</div>
        {meld.items.length === 0 ? (
          <div className="text-concrete-400 text-sm">No meld in hand.</div>
        ) : (
          <ul className="space-y-2">
            {meld.items.map((it) => {
              const tid = it.name.replace(/\s+/g, '-').toLowerCase().replace(/[^a-z0-9-]/g, '');
              const open = openItem === it.name;
              return (
                <li key={it.name} className="border-b border-gold-500/10 pb-2">
                  <button
                    data-testid={`meld-item-${tid}`}
                    onClick={() => setOpenItem(open ? null : it.name)}
                    className="w-full flex justify-between items-center text-left hover:text-gold-100"
                  >
                    <span className="text-concrete-200 text-sm flex items-center gap-1.5">
                      <span className={`text-gold-400 transition-transform ${open ? 'rotate-90' : ''}`}>›</span>
                      {it.name}
                    </span>
                    <span className="font-mono-stat font-bold text-gold-300">+{it.pts}</span>
                  </button>
                  {open && (
                    <div data-testid={`meld-cards-${tid}`} className="mt-2 flex flex-wrap gap-1 pl-4 pop-in">
                      {it.cards.map((c) => (
                        <Card key={c.id} card={c} size="sm" />
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 pt-3 border-t border-gold-500/30 flex justify-between font-black text-sm">
          <span className="text-concrete-100">Total Meld</span>
          <span className="font-mono-stat text-gold-300">{meld.total}</span>
        </div>
        {s.bidderAcesPending && (
          <div className="mt-3 text-xs text-gold-200/80">
            Aces Around pending — declare before leading an Ace to add {s.bidderAcesItem?.pts || 10} pts.
          </div>
        )}
      </div>
    </div>
  );
}

export const Overlay = ({ children, testid }) => (
  <div data-testid={testid} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
    {children}
  </div>
);

export const GET2_URL = 'https://get2.one';

export const FEEDBACK_URL = 'https://forms.gle/j9aMWdxqwYjYWjzz5';

export function SettlementModal({ state, act, onReplay, canReplay }) {
  const s = state;
  const r = s.settlement;
  if (!r) return null;
  const busted = r.result === 'busted';
  const win = r.transfers.some((t) => t.to === 'P');
  return (
    <Overlay testid="settlement-modal">
      <div
        className={`rounded-2xl p-5 sm:p-8 w-full max-w-md max-h-[92vh] overflow-y-auto pop-in border-2 ${
          busted
            ? 'bg-concrete-950 border-brick-500'
            : win
            ? 'bg-concrete-950 border-cash-500'
            : 'bg-concrete-950 border-concrete-600'
        }`}
      >
        <div className="text-center mb-4">
          {r.boardSet ? (
            <div data-testid="board-set-banner" className="shake">
              <Skull size={40} className="mx-auto text-rust-400 mb-2" />
              <div className="font-display font-extrabold text-4xl text-rust-300">Board set</div>
              <div className="text-xs text-rust-200/80 mt-1">
                Impossible Contract — Books Needed ({(r.bid ?? 0) - (r.meldTotal ?? 0)}) exceed 50. Automatic Hard Set.
              </div>
            </div>
          ) : busted ? (
            <div className="shake">
              <Skull size={40} className="mx-auto text-brick-400 mb-2" />
              <div data-testid="settlement-title" className="font-display font-extrabold text-4xl text-brick-300">
                {String(r.busted.reason).includes('FALSE ACCUSATION')
                  ? 'FALSE ACCUSATION'
                  : String(r.busted.reason).includes('RENEGE CONFIRMED')
                  ? 'RENEGE CONFIRMED'
                  : /renege/i.test(String(r.busted.reason))
                  ? 'RENEGE — HARD SET'
                  : /aces/i.test(String(r.busted.reason))
                  ? 'UNDECLARED ACES — HARD SET'
                  : 'INFRACTION — HARD SET'}
              </div>
              <div className="text-xs text-brick-200/80 mt-1">
                {SEAT_LABEL[r.busted.seat]}: {r.busted.reason}
              </div>
              {renegeTaunt(r.busted) && (
                <div
                  data-testid="convict-taunt"
                  className="mt-3 inline-block px-3 py-1.5 rounded-lg bg-gold-500/10 border border-gold-400/50 text-gold-200 text-sm italic font-sub"
                >
                  {renegeTaunt(r.busted)}
                </div>
              )}
            </div>
          ) : (
            <>
              {win ? (
                <Trophy size={40} className="mx-auto text-gold-400 mb-2" />
              ) : (
                <AlertTriangle size={40} className="mx-auto text-concrete-400 mb-2" />
              )}
              <div className="font-display font-extrabold text-4xl text-concrete-100">{r.label}</div>
            </>
          )}
        </div>

        {!busted && (
          <div className="bg-black/30 rounded-xl p-3 mb-3 text-sm space-y-1">
            <div className="flex justify-between text-concrete-300">
              <span>Bidder ({SEAT_LABEL[r.bidder]}) Books Won</span>
              <span className="font-mono-stat text-cash-300">
                {r.bidderBooks} / {r.benchmark}
              </span>
            </div>
            <div className="flex justify-between text-concrete-400 text-xs">
              <span>Bid {r.bid ?? ''} · Meld {r.meldTotal ?? 0}</span>
              <span className="font-mono-stat">Books to Save: {r.benchmark}</span>
            </div>
          </div>
        )}

        <div className="bg-black/30 rounded-xl p-3 mb-3">
          <div className="text-[11px] text-concrete-500 mb-1">Multiplier</div>
          <div className="flex items-center gap-2 flex-wrap">
            {r.multParts.length ? (
              r.multParts.map((p) => (
                <span key={p} className="text-xs px-2 py-0.5 rounded bg-rust-500/20 text-rust-200 border border-rust-500/40">
                  {p}
                </span>
              ))
            ) : (
              <span className="text-xs text-concrete-400">Base ×1</span>
            )}
            <span className="ml-auto font-mono-stat font-bold text-gold-300">Total ×{r.mult}</span>
          </div>
        </div>

        <div className="bg-black/30 rounded-xl p-3 mb-4">
          <div className="text-[11px] text-concrete-500 mb-1">Transfers</div>
          {r.transfers.map((t) => (
            <div key={`${t.from}-${t.to}`} className="flex items-center justify-between text-sm py-0.5">
              <span className="text-brick-300">{SEAT_LABEL[t.from]}</span>
              <ArrowRight size={14} className="text-concrete-500" />
              <span className="text-cash-300">{SEAT_LABEL[t.to]}</span>
              <span className="font-mono-stat font-bold text-gold-300 ml-2">{money(t.amount)}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {['W', 'E', 'P'].map((k) => (
            <div key={k} className="bg-black/30 rounded-lg p-2 text-center">
              <div className="text-[11px] text-concrete-400">{SEAT_LABEL[k]}</div>
              <div className="font-mono-stat font-bold text-cash-300 text-sm">{money(r.newBankrolls[k])}</div>
            </div>
          ))}
        </div>

        {canReplay && (
          <button
            data-testid="replay-cutscene-btn"
            onClick={onReplay}
            className="w-full mb-2 py-2.5 rounded-xl bg-concrete-800 border border-concrete-600 text-concrete-100 font-display font-bold text-lg flex items-center justify-center gap-2 hover:bg-gold-500/25 active:scale-95"
          >
            <Film size={16} /> Replay Cutscene
          </button>
        )}
        {r.gameOver ? (
          <>
            <button
              data-testid="new-game-btn"
              onClick={() => act({ type: 'NEW_GAME' })}
              className="w-full py-3 rounded-xl bg-gold-500 text-concrete-950 font-display font-bold text-lg flex items-center justify-center gap-2 hover:bg-gold-400 active:scale-95"
            >
              <RotateCcw size={18} /> New game
            </button>
            <a
              data-testid="feedback-btn-gameover"
              href={FEEDBACK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 w-full py-2.5 rounded-xl bg-concrete-800 border border-concrete-600 text-concrete-100 font-display font-bold text-lg flex items-center justify-center gap-2 hover:bg-concrete-700 active:scale-95 transition"
            >
              Give feedback (2 min)
            </a>
          </>
        ) : (
          <button
            data-testid="next-hand-btn"
            onClick={() => act({ type: 'NEXT_HAND' })}
            className="w-full py-3 rounded-xl bg-gold-500 text-concrete-950 font-display font-bold text-lg flex items-center justify-center gap-2 hover:bg-gold-400 active:scale-95"
          >
            <ArrowRight size={18} /> Next hand
          </button>
        )}
      </div>
    </Overlay>
  );
}

const MELD_REF = [
  ['Off-Suit Marriage (K+Q)', '2'],
  ['Royal Trump Marriage', '4'],
  ['4-Suit Marriage (Roundhouse) — includes Kings & Queens Around', '24'],
  ['Trump Run (A 10 K Q J)', '15'],
  ['Double Trump Run', '150'],
  ['Pinochle (Q♠ + J♦)', '4'],
  ['Double Pinochle', '30'],
  ['Triple Pinochle (90 Nuts!)', '90'],
  ['Quadruple Pinochle', '300'],
  ['Aces Around', '10'],
  ['Double Aces (1000)', '100'],
  ['Triple / Quadruple Aces', '150 / 200'],
  ['Kings Around', '8'],
  ['Double Kings', '80'],
  ['Triple / Quadruple Kings', '120 / 160'],
  ['Queens Around', '6'],
  ['Double Queens', '60'],
  ['Triple / Quadruple Queens', '90 / 120'],
  ['Jacks Around', '4'],
  ['Double Jacks', '40'],
  ['Triple / Quadruple Jacks', '60 / 80'],
];

const RULES = [
  'Deck: 80 cards (two pinochle decks, 9s removed). 4 copies of 10-J-Q-K-A in every suit.',
  'Book (card) rank high→low: A > 10 > K > Q > J.',
  'Each player is dealt 25 cards; 5 go to the Kitty. Everyone starts with $140 — the CDCR Maximum Monthly Canteen Draw.',
  'Bidding opens left of the dealer in $5 steps. If both opponents pass, the bid drops on the dealer at base.',
  'The winning bidder must expose a Marriage (K+Q) to name trump before touching the kitty. No marriage = Soft Set.',
  'Bidder takes the 5-card kitty (30 cards) then buries exactly 5 before card 1.',
  'Defenders score no meld but MUST declare Aces Around before bussin a lead (playing their first card), or it\'s a Hard Set.',
  'Follow suit and head the book if able; if void, trump and overtrump if able; else you may only slough off-suit.',
  'Counters: every Ace, 10 and King captured = 1 book (48 total). Winner of book 25 gets +2 (50 max).',
  'Books to Save = Max(20, Bid − Meld) — 31 floor if Going Double. Fewer books = Hard Set.',
  'Bussin a lead = playing a card. Nothing is official until somebody busses a lead. Any infraction (renege, undeclared aces, bidder bussin a lead without burying 5) = immediate Hard Set on the offender.',
  'Settlement (scaled by table stakes): Made +1/defender · Soft Set −1/defender · Hard Set −2/defender.',
  'Multipliers compound: Going Double ×2 · Lay-Down Challenged ×2 · Spades Trump ×2 (Double + Lay-Down in Spades = ×8).',
  'Throw It In: the bidder may surrender a hand mid-play from the top bar — it settles as a full Hard Set (−2 per defender × multipliers). Conceding before bussin a lead is a Soft Set.',
];

export function StatsModal({ stats, onClose, onReset }) {
  const st = stats || { handsPlayed: 0, handsMade: 0, softSets: 0, hardSets: 0, biggestPot: 0, bestStreak: 0, net: { W: 0, E: 0, P: 0 } };
  const rows = [
    ['Hands Played', st.handsPlayed],
    ['Hands Made', st.handsMade],
    ['Soft Sets', st.softSets],
    ['Hard Sets', st.hardSets],
    ['Biggest Pot Won', `$${(st.biggestPot || 0).toFixed(2)}`],
    ['Best Win Streak', `${st.bestStreak || 0}`],
  ];
  return (
    <Overlay testid="stats-modal">
      <div className={`${GTA_PANEL} p-5 sm:p-6 w-full max-w-md pop-in relative`}>
        <button
          data-testid="close-stats-btn"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-concrete-800 border border-gold-500/30 text-gold-200 hover:text-white"
        >
          <X size={16} />
        </button>
        <div className="font-display font-extrabold text-3xl text-gold-400 mb-4 flex items-center gap-2">
          <BarChart3 size={20} /> Session Stats
        </div>
        <div className="space-y-1.5 mb-4">
          {rows.map(([label, val]) => (
            <div key={label} className="flex justify-between text-sm border-b border-white/5 pb-1">
              <span className="text-concrete-300">{label}</span>
              <span data-testid={`stat-${label.replace(/\s+/g, '-').toLowerCase()}`} className="font-mono-stat font-bold text-cash-300">
                {val}
              </span>
            </div>
          ))}
        </div>
        <div className="text-[11px] text-concrete-500 mb-1">Lifetime Net P&amp;L</div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {SEATS.map((k) => (
            <div key={k} className="bg-black/30 rounded-lg p-2 text-center">
              <div className="text-[11px] text-concrete-400">{SEAT_LABEL[k]}</div>
              <div className={`font-mono-stat font-bold text-sm ${st.net[k] >= 0 ? 'text-cash-300' : 'text-brick-300'}`}>
                {st.net[k] >= 0 ? '+' : '−'}${Math.abs(st.net[k]).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
        <button
          data-testid="reset-stats-btn"
          onClick={onReset}
          className="w-full py-2 rounded-xl bg-concrete-800/60 border border-concrete-600 text-concrete-300 font-sub font-semibold text-sm hover:bg-concrete-700/60 flex items-center justify-center gap-2"
        >
          <RotateCcw size={14} /> Reset Stats
        </button>
      </div>
    </Overlay>
  );
}

export function RulebookModal({ onClose, onOpenDedication }) {
  const [tab, setTab] = useState('rules');
  return (
    <Overlay testid="rulebook-modal">
      <div className={`${GTA_PANEL} p-5 sm:p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto pop-in relative`}>
        <button
          data-testid="close-rules-btn"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-concrete-800 border border-gold-500/30 text-gold-200 hover:text-white"
        >
          <X size={16} />
        </button>
        <div className="font-display font-extrabold text-3xl text-gold-400 mb-3">Rulebook &amp; Meld Reference</div>
        <a
          data-testid="full-rules-link"
          href="/rules"
          target="_blank"
          rel="noopener"
          className="inline-block -mt-1 mb-3 text-xs font-semibold text-gold-300 underline underline-offset-2 hover:text-gold-200"
        >
          Full rules and how to play
        </a>
        <div className="flex gap-2 mb-4 flex-wrap">
          {[
            ['rules', 'Rules'],
            ['meld', 'Meld Values'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                tab === id ? 'bg-gold-500/20 border-gold-400 text-gold-200' : 'bg-concrete-800/50 border-concrete-700 text-concrete-400'
              }`}
            >
              {label}
            </button>
          ))}
          {onOpenDedication && (
            <button
              data-testid="dedication-btn-rules"
              onClick={onOpenDedication}
              className="ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold border bg-gold-500/10 border-gold-500/50 text-gold-200 hover:bg-gold-500/20 flex items-center gap-1"
            >
              <Heart size={12} /> Yard Dedication
            </button>
          )}
        </div>
        {tab === 'rules' ? (
          <ol className="space-y-2 list-decimal list-inside">
            {RULES.map((r) => (
              <li key={r} className="text-sm text-concrete-300 leading-relaxed">
                {r}
              </li>
            ))}
          </ol>
        ) : (
          <ul className="space-y-1.5">
            {MELD_REF.map(([name, pts]) => (
              <li key={name} className="flex justify-between text-sm border-b border-white/5 pb-1">
                <span className="text-concrete-300">{name}</span>
                <span className="font-mono-stat font-bold text-gold-300">{pts}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Overlay>
  );
}


export function BookReplayModal({ completedBooks, onClose }) {
  const books = completedBooks || [];
  const [sel, setSel] = useState(books.length ? books.length - 1 : 0);
  const book = books[sel];
  return (
    <Overlay testid="book-replay-modal">
      <div className={`${GTA_PANEL} p-5 sm:p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto pop-in relative`}>
        <button
          data-testid="close-history-btn"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-concrete-800 border border-gold-500/30 text-gold-200 hover:text-white"
        >
          <X size={16} />
        </button>
        <div className="font-display font-extrabold text-3xl text-gold-400 mb-3 flex items-center gap-2">
          <History size={20} /> Book History
        </div>
        {books.length === 0 ? (
          <div className="text-sm text-concrete-400">No books played yet.</div>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {books.map((b, i) => (
                <button
                  key={b.book}
                  data-testid={`book-chip-${b.book}`}
                  onClick={() => setSel(i)}
                  className={`w-8 h-8 rounded-lg text-xs font-mono-stat font-bold border transition ${
                    sel === i ? 'bg-gold-500/25 border-gold-400 text-gold-100' : 'bg-concrete-800/60 border-concrete-700 text-concrete-400'
                  }`}
                >
                  {b.book}
                </button>
              ))}
            </div>
            {book && (
              <div data-testid="book-replay-detail" className="bg-black/30 rounded-xl p-4">
                <div className="text-xs text-concrete-400 mb-3 flex justify-between">
                  <span>Book {book.book} · Led by {SEAT_LABEL[book.leader]}</span>
                  <span className="text-cash-300 font-bold">{SEAT_LABEL[book.winner]} won (+{book.pts})</span>
                </div>
                <div className="flex justify-center gap-4">
                  {book.plays.map((p) => (
                    <div key={p.card.id} className="flex flex-col items-center gap-1">
                      <div className={`text-[11px] font-mono-stat ${p.seat === book.winner ? 'text-cash-300 font-bold' : 'text-concrete-400'}`}>
                        {SEAT_LABEL[p.seat]}
                        {p.seat === book.leader ? ' ▸' : ''}
                      </div>
                      <Card card={p.card} size="md" className={p.seat === book.winner ? 'ring-2 ring-cash-400' : ''} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Overlay>
  );
}

export function NewGameConfirmModal({ onRedeal, onMainMenu, onCancel }) {
  return (
    <Overlay testid="new-game-modal">
      <div className={`${GTA_PANEL} p-6 sm:p-7 w-full max-w-sm pop-in text-center`}>
        <RefreshCw size={36} className="mx-auto text-gold-400 mb-3" />
        <div className="font-display font-extrabold text-3xl text-gold-300 mb-2">New Game</div>
        <p className="text-sm text-concrete-300 mb-5">Choose how you want to restart. Both options reset all bankrolls to <b className="text-cash-300">$140.00</b>.</p>
        <div className="flex flex-col gap-2.5">
          <button
            data-testid="redeal-table-btn"
            onClick={onRedeal}
            className="w-full py-3 rounded-xl bg-gold-500 text-black font-display font-extrabold text-lg hover:bg-gold-400 active:scale-95 flex items-center justify-center gap-2"
          >
            <RefreshCw size={18} /> Redeal Table
          </button>
          <button
            data-testid="main-menu-btn"
            onClick={onMainMenu}
            className="w-full py-3 rounded-xl bg-concrete-800 border border-gold-500/40 text-gold-100 font-display font-bold text-lg hover:bg-concrete-700 active:scale-95 flex items-center justify-center gap-2"
          >
            <Home size={18} /> Return to Main Menu
          </button>
          <button
            data-testid="cancel-new-game-btn"
            onClick={onCancel}
            className="w-full py-2 rounded-xl bg-transparent border border-concrete-700 text-concrete-400 font-sub font-semibold hover:bg-concrete-800/60"
          >
            Cancel
          </button>
        </div>
      </div>
    </Overlay>
  );
}

// "Throw It In" — 2-button confirmation before the bidder surrenders the hand as a Hard Set.
export function ThrowInConfirmModal({ onCancel, onConfirm }) {
  return (
    <Overlay testid="throw-in-modal">
      <div className={`${GTA_PANEL} p-6 sm:p-7 w-full max-w-sm pop-in text-center border-brick-500/60`}>
        <Flag size={36} className="mx-auto text-brick-400 mb-3" />
        <div className="font-display font-extrabold text-3xl text-brick-300 mb-2">Throw It In?</div>
        <p className="text-sm text-concrete-300 mb-5">
          Surrender hand and concede <b className="text-brick-300">Hard Set</b> (−2× per defender, scaled by table stakes &amp; multipliers).
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            data-testid="throw-in-cancel-btn"
            onClick={onCancel}
            className="py-3 rounded-xl bg-concrete-800 border border-concrete-600 text-concrete-200 font-display font-bold text-lg hover:bg-concrete-700 active:scale-95"
          >
            Cancel
          </button>
          <button
            data-testid="throw-in-confirm-btn"
            onClick={onConfirm}
            className="py-3 rounded-xl bg-brick-600 border-2 border-brick-300/50 text-white font-display font-extrabold text-lg hover:bg-brick-500 active:scale-95"
          >
            Surrender Hand
          </button>
        </div>
      </div>
    </Overlay>
  );
}

const DEDICATION_BODY = [
  "'Bus' a Lead' isn't a studio concept or a generic card game. It is a living recreation of the games we played across concrete picnic tables inside California prisons—played for coffee, soup, and survival.",
  'Every character at this table—G2, Baby Boy, Scrap—is a real man. We spent decades inside study-tanks reframing constraints into tools. Today, we are home. We are free, thriving with our families, and building software that matters.',
  'To our brothers who lived the rules, kept their heads high, and made it across the line: this game is dedicated to you.',
  'Thank you for pulling up to the table.',
];

// Post-match Dedication & Origin tribute (also reachable from the Title Screen + Rulebook).
export function DedicationModal({ onPlayAgain, onClose }) {
  return (
    <div data-testid="dedication-modal" className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-gold-500/70 bg-concrete-950 pop-in">
        <div className="absolute inset-0 pointer-events-none opacity-[0.07] chain-link" />
        <button
          data-testid="dedication-close-btn"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-lg bg-concrete-900 border border-gold-500/30 text-gold-200 hover:text-white"
          aria-label="Close"
        >
          <X size={16} />
        </button>
        <div className="relative px-6 sm:px-8 pt-7 pb-6">
          <div className="text-sm font-sub font-black text-gold-500/90 mb-2">BUS' A LEAD: DEDICATION &amp; ORIGIN</div>
          <h2 data-testid="dedication-headline" className="font-display font-extrabold text-2xl md:text-3xl text-white leading-snug mb-5">
            We played these hands when freedom felt like a myth.
          </h2>
          <div className="space-y-3.5">
            {DEDICATION_BODY.map((p) => (
              <p key={p.slice(0, 24)} className="text-sm text-concrete-300 leading-relaxed font-sub">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-6 pl-4 border-l-2 border-gold-500/70 text-sm text-gold-100 font-sub">
            <div className="font-display font-bold text-lg">— Ron Scott (G2)</div>
            <div className="text-concrete-400 text-xs mt-0.5">Founder, Get2 Studios | get2.one</div>
          </div>
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              data-testid="dedication-play-again-btn"
              onClick={onPlayAgain}
              className="py-3 rounded-xl bg-gold-500 text-black font-display font-extrabold text-lg hover:bg-gold-400 active:scale-95 flex items-center justify-center gap-2"
            >
              <Play size={16} /> Play Again
            </button>
            <a
              data-testid="dedication-get2-link"
              href={GET2_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Get2 Studios"
              title="Visit Get2 Studios"
              className="group py-2 px-4 rounded-xl bg-concrete-900 border border-gold-500/50 hover:bg-concrete-800 hover:border-gold-400 active:scale-95 flex items-center justify-center transition-[background-color,border-color,box-shadow,transform] duration-200"
            >
              <img src="/assets/get2-logo.png" alt="Get2 Studios" className="h-9 w-auto object-contain transition-[filter,transform] duration-200 group-hover:scale-105" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}


export function YardCourtModal({ state, onAccuse, onClose }) {
  const s = state;
  const log = s.playLog || [];
  const books = [...new Set(log.map((e) => e.book))].sort((a, b) => a - b);
  // Auto-flag: books that contain an illegal opponent play.
  const flaggedBooks = new Set(log.filter((e) => e.seat !== 'P' && !e.legal).map((e) => e.book));
  const firstFlagged = books.find((b) => flaggedBooks.has(b));
  const [sel, setSel] = useState(firstFlagged || (books.length ? books[books.length - 1] : 1));
  const entries = log.filter((e) => e.book === sel).sort((a, b) => a.playIndex - b.playIndex);
  const lead = entries[0];
  const opps = entries.filter((e) => e.seat !== 'P');

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3"
      data-testid="yard-court-modal"
    >
      <div className={`${GTA_PANEL} w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col pop-in`}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-gold-500/30">
          <div className="flex items-center gap-2 text-gold-300 font-display font-extrabold text-lg">
            <Gavel size={18} /> Yard court: renege audit
          </div>
          <button data-testid="yard-court-close-btn"
          aria-label="Close" onClick={onClose} className="text-concrete-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {books.length === 0 ? (
          <div className="p-8 text-center text-concrete-400 text-sm">No books have been played yet.</div>
        ) : (
          <>
            <div className="px-4 py-3 border-b border-white/5 overflow-x-auto">
              <div className="flex gap-2">
                {books.map((b) => (
                  <button
                    key={b}
                    data-testid={`audit-book-${b}`}
                    onClick={() => setSel(b)}
                    className={`relative shrink-0 px-3 py-1.5 rounded-lg text-xs font-sub font-bold border transition-colors ${
                      sel === b
                        ? 'bg-gold-500 text-black border-gold-400'
                        : flaggedBooks.has(b)
                        ? 'bg-brick-950/70 text-brick-200 border-brick-500/70'
                        : 'bg-concrete-800/70 text-concrete-300 border-concrete-700 hover:bg-concrete-700'
                    }`}
                  >
                    Book {b}
                    {flaggedBooks.has(b) && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-brick-500 border border-black animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 overflow-y-auto">
              {lead && (
                <div className="mb-4 flex items-center gap-2 text-xs font-sub text-concrete-400">
                  <span>
                    Lead: <span className="text-gold-300 font-bold">{SEAT_LABEL[lead.leadSeat]}</span> played
                  </span>
                  <Card card={lead.leadCard} size="sm" />
                </div>
              )}

              <div className="space-y-4">
                {opps.map((e) => (
                  <div
                    key={e.seat}
                    data-testid={`audit-play-${e.seat}-${sel}`}
                    className={`rounded-xl border p-4 ${
                      !e.legal ? 'border-brick-500/70 bg-brick-950/30' : 'border-concrete-700/70 bg-concrete-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-display font-bold text-lg text-concrete-100">{SEAT_LABEL[e.seat]}</span>
                        <span className="text-xs text-concrete-500 font-sub">played</span>
                        <div className={!e.legal ? 'renege-ring rounded-md' : ''}>
                          <Card card={e.card} size="sm" />
                        </div>
                      </div>
                      <button
                        data-testid={`accuse-${e.seat}-btn`}
                        onClick={() => onAccuse(e.seat, sel)}
                        className={`px-3 py-2 rounded-lg text-white text-base font-display font-extrabold flex items-center gap-1.5 active:scale-95 shrink-0 ${
                          !e.legal ? 'bg-brick-600 hover:bg-brick-500 animate-pulse' : 'bg-brick-700/80 hover:bg-brick-600'
                        }`}
                      >
                        <ShieldAlert size={14} /> Accuse
                      </button>
                    </div>
                    {!e.legal && (
                      <div
                        data-testid={`audit-flag-${e.seat}-${sel}`}
                        className="mb-3 flex items-center gap-1.5 text-[11px] font-sub font-bold text-brick-300"
                      >
                        <ShieldAlert size={13} /> Flagged: {e.reason}
                      </div>
                    )}
                    <div className="text-[11px] font-sub text-concrete-500 mb-1.5">
                      Hand held at that moment
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {e.handBefore.map((c) => (
                        <Card key={c.id} card={c} size="xs" />
                      ))}
                    </div>
                  </div>
                ))}
                {opps.length === 0 && (
                  <div className="text-center text-concrete-500 text-sm py-6">
                    No opponent plays recorded for this book yet.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        <div className="px-5 py-3 border-t border-white/5 text-[11px] text-concrete-500 font-sub flex items-center gap-1.5">
          <ShieldAlert size={13} className="text-brick-400" /> A valid call Hard-Sets the cheater. A false accusation Hard-Sets you.
        </div>
      </div>
    </div>
  );
}

export function MeldPhaseModal({ reveal, onClose }) {
  const [remaining, setRemaining] = useState(100);
  useEffect(() => {
    const dismiss = setTimeout(onClose, 3500);
    const tick = setInterval(() => setRemaining((r) => Math.max(0, r - 100 / 35)), 100);
    return () => {
      clearTimeout(dismiss);
      clearInterval(tick);
    };
  }, [onClose]);

  const items = reveal?.items || [];
  const total = reveal?.total || 0;
  const name = SEAT_LABEL[reveal?.bidder] || 'Bidder';

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3"
      data-testid="meld-phase-modal"
      onClick={onClose}
    >
      <div className={`${GTA_PANEL} w-full max-w-md pop-in overflow-hidden`} onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-3 border-b border-gold-500/30 flex items-center gap-2 text-gold-300 font-display font-extrabold text-lg">
          <Layers size={18} /> {name}'s declared meld
        </div>
        <div className="p-5 max-h-[55vh] overflow-y-auto">
          {items.length === 0 ? (
            <div className="text-center text-concrete-400 text-sm py-6">No meld declared — playing off the strength of the hand.</div>
          ) : (
            <ul className="space-y-3">
              {items.map((it, i) => (
                <li
                  key={`${it.name}-${i}`}
                  data-testid={`meld-phase-item-${i}`}
                  className="border-b border-white/5 pb-3"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-concrete-200 font-sub">{it.name}</span>
                    <span className="font-mono-stat text-cash-300 font-bold">+{it.pts}</span>
                  </div>
                  {it.cards?.length > 0 && (
                    <div data-testid={`meld-phase-cards-${i}`} className="flex flex-wrap gap-1">
                      {it.cards.map((c) => (
                        <Card key={c.id} card={c} size="xs" />
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-center justify-between rounded-xl bg-gold-500/10 border border-gold-500/40 px-4 py-3">
            <span className="font-display font-extrabold text-lg text-gold-200">Total Meld</span>
            <span data-testid="meld-phase-total" className="font-mono-stat text-2xl font-black text-gold-300">{total}</span>
          </div>
        </div>
        <button
          data-testid="meld-phase-continue-btn"
          onClick={onClose}
          className="w-full py-3 bg-gold-500 text-black font-display font-extrabold text-lg hover:bg-gold-400 active:scale-[0.99] flex items-center justify-center gap-2"
        >
          <Play size={16} /> Continue to Book 1
        </button>
        <div className="h-1 bg-gold-500/70" style={{ width: `${remaining}%`, transition: 'width 0.1s linear' }} />
      </div>
    </div>
  );
}


// Full-screen player for a single reel — plays with audio + native controls; Skip
// returns to the gallery grid, Close (X) shuts the whole modal. When `slideshow` is
// provided it auto-advances to the next clip on end and shows prev/next + a counter.
function ReelPlayer({ clip, onBack, onClose, slideshow }) {
  const inShow = !!slideshow;
  const handleEnded = () => (inShow ? slideshow.onNext() : onBack());
  return (
    <div
      data-testid={inShow ? 'reel-slideshow' : `reel-player-${clip.base}`}
      className="fixed inset-0 z-[135] flex items-center justify-center bg-black animate-[fadeIn_0.2s_ease]"
      onClick={onBack}
    >
      <video
        key={clip.base}
        autoPlay
        playsInline
        controls
        preload="auto"
        onEnded={handleEnded}
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full max-w-[100vw] max-h-[100vh] object-contain"
      >
        {videoSources(clip.base).map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
      </video>
      <div className="absolute top-6 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-black/70 border border-gold-500/50 text-gold-300 text-sm font-display font-extrabold backdrop-blur pointer-events-none flex items-center gap-2">
        {inShow && (
          <span data-testid="reel-slideshow-counter" className="text-gold-500/80 text-xs">
            {slideshow.index + 1} / {slideshow.total}
          </span>
        )}
        {clip.title}
      </div>

      {inShow && (
        <>
          <button
            data-testid="reel-prev-btn"
            aria-label="Previous clip"
            onClick={(e) => {
              e.stopPropagation();
              slideshow.onPrev();
            }}
            disabled={slideshow.index === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white backdrop-blur transition-colors active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            data-testid="reel-next-btn"
            aria-label="Next clip"
            onClick={(e) => {
              e.stopPropagation();
              slideshow.onNext();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white backdrop-blur transition-colors active:scale-95"
          >
            <ChevronRight size={22} />
          </button>
          <button
            data-testid="reel-grid-btn"
            onClick={(e) => {
              e.stopPropagation();
              onBack();
            }}
            className="absolute bottom-6 left-6 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white text-sm font-display font-bold flex items-center gap-2 backdrop-blur transition-colors active:scale-95"
          >
            <LayoutGrid size={16} /> Grid
          </button>
        </>
      )}

      <button
        data-testid="reel-skip-btn"
        onClick={(e) => {
          e.stopPropagation();
          if (inShow) slideshow.onNext();
          else onBack();
        }}
        className="absolute bottom-6 right-6 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white text-sm font-display font-bold flex items-center gap-2 backdrop-blur transition-colors active:scale-95"
      >
        {inShow ? 'Next' : 'Skip'} <SkipForward size={16} />
      </button>
      <button
        data-testid="reel-close-btn"
          aria-label="Close"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white backdrop-blur transition-colors active:scale-95"
      >
        <X size={18} />
      </button>
    </div>
  );
}

// "Yard Reels" — interactive cinematics gallery. Thumbnails seek to a frame (#t=0.5);
// tapping one opens the full-screen ReelPlayer. "Play All" starts an auto-advancing
// slideshow through every clip in the library.
export function CinematicsModal({ onClose }) {
  const [selected, setSelected] = useState(null);
  const [showIdx, setShowIdx] = useState(null); // slideshow index, or null when inactive

  const startSlideshow = () => {
    setSelected(null);
    setShowIdx(0);
  };
  // Auto-advance; exit back to the grid after the final clip.
  const nextSlide = useCallback(
    () => setShowIdx((i) => (i + 1 >= CUTSCENE_LIBRARY.length ? null : i + 1)),
    []
  );
  const prevSlide = useCallback(() => setShowIdx((i) => Math.max(0, i - 1)), []);
  // Stable prop so ReelPlayer doesn't get a fresh object every render.
  const slideshow = useMemo(
    () =>
      showIdx == null
        ? null
        : { index: showIdx, total: CUTSCENE_LIBRARY.length, onNext: nextSlide, onPrev: prevSlide },
    [showIdx, nextSlide, prevSlide]
  );

  return (
    <div data-testid="cinematics-modal" className="fixed inset-0 z-[90] flex">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative m-auto w-full max-w-5xl max-h-[88vh] ${GTA_PANEL} p-5 flex flex-col`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-gold-400">
            <Film size={20} />
            <div className="font-display font-extrabold text-2xl sm:text-xl whitespace-nowrap">Yard Reels</div>
            <span className="text-concrete-500 text-xs font-sub whitespace-nowrap">{CUTSCENE_LIBRARY.length} clips</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              data-testid="play-all-btn"
              onClick={startSlideshow}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-black text-base font-display font-extrabold transition-colors active:scale-95 whitespace-nowrap"
            >
              <PlayCircle size={16} /> Play All
            </button>
            <button
              data-testid="close-cinematics-btn"
          aria-label="Close"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-concrete-800 border border-gold-500/30 text-gold-200 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>
        <div
          className="overflow-y-auto pr-1 min-h-0"
          style={{
            WebkitOverflowScrolling: 'touch',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gridAutoRows: 'max-content',
            alignItems: 'start',
            gap: '0.75rem',
          }}
        >
          {CUTSCENE_LIBRARY.map((c) => (
            <button
              key={c.base}
              data-testid={`reel-thumb-${c.base}`}
              onClick={() => setSelected(c)}
              className="group relative block w-full rounded-xl overflow-hidden border border-gold-500/20 bg-black/50 hover:border-gold-400/70 transition active:scale-95 text-left"
            >
              {/* Padding-box 16:9 frame — immune to grid/flex height collapse (aspect-ratio is not). */}
              <div className="relative w-full bg-concrete-900 overflow-hidden" style={{ paddingTop: '56.25%' }}>
                <video muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100">
                  <source src={`/assets/cutscenes/${c.base}.webm#t=0.5`} type="video/webm" />
                  <source src={`/assets/cutscenes/${c.base}.mp4#t=0.5`} type="video/mp4" />
                </video>
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/10 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gold-500/90 text-black flex items-center justify-center shadow-lg">
                    <Play size={16} className="ml-0.5" />
                  </div>
                </div>
                <span
                  className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[11px] font-black ${
                    c.tag === 'Taunt'
                      ? 'bg-rust-500/80 text-white'
                      : c.tag === 'Ambient'
                      ? 'bg-concrete-600/80 text-white'
                      : 'bg-gold-500/90 text-black'
                  }`}
                >
                  {c.tag}
                </span>
              </div>
              <div className="px-2 py-1.5 text-[11px] font-sub font-bold text-concrete-200 truncate">{c.title}</div>
            </button>
          ))}
        </div>
      </div>
      {selected && <ReelPlayer clip={selected} onBack={() => setSelected(null)} onClose={onClose} />}
      {showIdx != null && (
        <ReelPlayer
          clip={CUTSCENE_LIBRARY[showIdx]}
          onBack={() => setShowIdx(null)}
          onClose={onClose}
          slideshow={slideshow}
        />
      )}
    </div>
  );
}


function VerdictSeat({ seat, challenged }) {
  return (
    <div
      data-testid={`verdict-seat-${seat}`}
      className={`relative flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
        challenged ? 'border-brick-500/70 bg-brick-950/40' : 'border-concrete-700 bg-concrete-900/70'
      }`}
    >
      <div className={`w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 ${challenged ? 'border-brick-400' : 'border-concrete-600 grayscale-[0.5]'}`}>
        <img src={SEAT_AVATAR[seat]} alt={SEAT_LABEL[seat]} className="w-full h-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display font-extrabold text-sm text-concrete-100 truncate">{SEAT_LABEL[seat]}</div>
        <div className="text-[11px] font-sub text-concrete-400">{challenged ? 'Wants to see it played' : 'Folds the hand'}</div>
      </div>
      <span
        data-testid={`verdict-chip-${seat}`}
        className={`px-2.5 py-1 rounded-full text-[11px] font-display font-extrabold ${
          challenged ? 'bg-brick-600 text-white gold-pulse' : 'bg-concrete-800 border border-concrete-600 text-concrete-300'
        }`}
      >
        {challenged ? 'Challenge!' : 'Concede'}
      </span>
    </div>
  );
}

// Lay-Down showdown result — shown once the defenders have answered the bidder's claim.
export function LaydownVerdictModal({ state, onContinue, onThrowIn }) {
  const s = state;
  const o = s.laydownOutcome;
  if (!o) return null;
  const challenged = o.result === 'challenged';
  const defs = SEATS.filter((x) => x !== s.bidWinner);
  const bidderName = SEAT_LABEL[s.bidWinner];
  const humanBidder = s.bidWinner === 'P';
  const meldTotal = s.meld?.[s.bidWinner]?.total || 0;
  const bench = saveTarget({ bid: s.bid, meldTotal, goingDouble: s.goingDouble });
  const mult = (s.goingDouble ? 2 : 1) * 2 * (s.trump === 'S' ? 2 : 1);
  const su = SUIT_BY_KEY[s.trump];
  const names = o.challengers.map((x) => SEAT_LABEL[x]);
  const headline = challenged
    ? `${names.join(' & ')} ${names.length > 1 ? 'call' : 'calls'} ${humanBidder ? 'your' : `${bidderName}'s`} bluff.`
    : 'They folded.';
  const gain = (s.settlement?.transfers || []).filter((t) => t.to === s.bidWinner);

  return (
    <div data-testid="laydown-verdict-modal" className="fixed inset-0 z-[105] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div
        className={`relative w-full max-w-md rounded-2xl border-2 bg-concrete-950 pop-in overflow-hidden ${
          challenged ? 'border-brick-500/80' : 'border-cash-500/80'
        }`}
      >
        <div className={`absolute inset-0 pointer-events-none opacity-[0.08] chain-link`} />
        <div
          className={`relative px-5 py-3 flex items-center gap-2 font-display font-extrabold text-base border-b ${
            challenged ? 'bg-brick-950/60 text-brick-200 border-brick-500/40' : 'bg-cash-950/60 text-cash-200 border-cash-500/40'
          }`}
        >
          {challenged ? <Swords size={16} /> : <HandMetal size={16} />}
          {challenged ? 'Lay-Down Challenged' : 'Lay-Down Conceded'}
        </div>

        <div className="relative px-5 sm:px-6 pt-5 pb-5">
          <div className="text-[11px] font-sub text-concrete-500 mb-1">
            {bidderName} laid down · Contract {s.bid} · <span style={{ color: su?.neon }}>{su?.symbol}</span> trump
          </div>
          <h2
            data-testid="laydown-verdict-headline"
            className={`font-display font-extrabold text-2xl md:text-3xl leading-snug mb-4 ${challenged ? 'text-brick-100' : 'text-cash-100'}`}
          >
            {headline}
          </h2>

          <div className="space-y-2 mb-4">
            {defs.map((d) => (
              <VerdictSeat key={d} seat={d} challenged={o.responses[d] === true} />
            ))}
          </div>

          {challenged ? (
            <div className="grid grid-cols-2 gap-2 mb-5">
              <div data-testid="verdict-exposed-tile" className="rounded-xl border border-gold-500/50 bg-gold-500/10 p-3">
                <div className="flex items-center gap-1.5 text-gold-300 font-display font-extrabold text-base whitespace-nowrap"><Eye size={14} /> Hand exposed</div>
                <div className="text-[11px] font-sub text-gold-100/80 mt-1 leading-snug">{humanBidder ? 'Your' : `${bidderName}'s`} 25 cards play face-up.</div>
              </div>
              <div data-testid="verdict-stakes-tile" className="rounded-xl border border-rust-500/50 bg-rust-500/10 p-3">
                <div className="flex items-center gap-1.5 text-rust-300 font-display font-extrabold text-base whitespace-nowrap"><Zap size={14} /> Stakes ×{mult}</div>
                <div className="text-[11px] font-sub text-rust-100/80 mt-1 leading-snug">Save <b className="text-white">{bench}</b> books or eat a doubled Hard Set.</div>
              </div>
            </div>
          ) : (
            <div data-testid="verdict-payout" className="rounded-xl border border-cash-500/50 bg-cash-500/10 p-3 mb-5">
              <div className="flex items-center gap-1.5 text-cash-300 font-display font-extrabold text-base"><Check size={14} /> Contract made, not a card played</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {gain.map((t) => (
                  <span key={t.from} className="px-2 py-1 rounded-lg bg-black/40 border border-cash-500/40 text-cash-200 font-mono-stat text-xs">
                    +{money(t.amount)} from {SEAT_LABEL[t.from]}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className={`grid gap-2.5 ${challenged && humanBidder ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {challenged && humanBidder && (
              <button
                data-testid="verdict-throw-in-btn"
                onClick={onThrowIn}
                className="py-3 rounded-xl bg-concrete-900 border border-brick-500/60 text-brick-200 font-display font-bold text-sm hover:bg-brick-950/60 active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Flag size={15} /> Throw It In
              </button>
            )}
            <button
              data-testid="verdict-continue-btn"
              onClick={onContinue}
              className={`py-3 rounded-xl text-black font-display font-extrabold text-sm active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap ${
                challenged ? 'bg-brick-400 hover:bg-brick-300' : 'bg-cash-400 hover:bg-cash-300'
              }`}
            >
              {challenged ? <><Swords size={16} /> Play It Out</> : <><Coins size={16} /> Collect</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
