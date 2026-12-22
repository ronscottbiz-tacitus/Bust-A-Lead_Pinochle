import { SUIT_BY_KEY, SEAT_LABEL } from '../game/constants';
import { acesAround, computeMeld } from '../game/meld';
import { saveTarget, potentialLosers, laydownRoom, LAYDOWN_MARGIN } from '../game/scoring';
import { Gavel, X, Check, Eye, EyeOff, Flag, Zap, LayoutGrid, Sparkles } from 'lucide-react';

const Btn = ({ children, onClick, disabled, tone = 'plain', testid, className = '', title }) => {
  const tones = {
    gold: 'bg-gold-500 border-gold-500 text-concrete-950 hover:bg-gold-400',
    red: 'bg-concrete-800 border-brick-500 text-brick-200 hover:bg-brick-950',
    raise: 'bg-rust-600 border-rust-500 text-concrete-50 hover:bg-rust-500',
    plain: 'bg-concrete-800 border-concrete-600 text-concrete-100 hover:bg-concrete-700',
  };
  return (
    <button
      data-testid={testid}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`px-2.5 py-2 md:px-4 rounded-xl border font-sub font-semibold text-sm md:text-base min-h-[44px] transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  );
};

// Mobile (<768px): every panel docks in the strip between the compact seats and the center
// felt so it never covers an avatar or the hand. Tablet/desktop keep their placements.
// Centering uses a full-width flex rail (not translate-x) because the float-up keyframe
// animation owns `transform` and would otherwise cancel the horizontal centering.
const MOBILE_DOCK = 'fixed inset-x-0 top-[146px]';
const WRAP_POS = {
  bottom: `${MOBILE_DOCK} md:top-auto md:bottom-48`,
  center: `${MOBILE_DOCK} md:top-[40%] md:-translate-y-1/2`,
  upper: `${MOBILE_DOCK} md:top-[15%]`,
  banner: `${MOBILE_DOCK} md:top-[140px]`,
};

const Wrap = ({ children, hint, pos = 'bottom' }) => (
  <div className={`${WRAP_POS[pos]} action-rail z-40 flex justify-center pointer-events-none px-2`} data-testid="action-bar">
    <div className="float-up pointer-events-auto glass rounded-2xl px-3 py-2.5 md:px-4 md:py-3 flex flex-col items-center gap-2 max-w-full">
      {hint && <div className="text-sm font-sub font-medium text-concrete-100 text-center">{hint}</div>}
      <div className="flex flex-wrap items-center justify-center gap-2">{children}</div>
    </div>
  </div>
);

export function ActionBar({ state, act }) {
  const s = state;
  const isBidder = s.bidWinner === 'P';

  // AUCTION
  if (s.phase === 'auction' && s.currentBidder === 'P') {
    const nextVal = s.bid == null ? s.settings.bidBase : s.bid + 5;
    return (
      <Wrap pos="center" hint={`Auction, high bid ${s.bid == null ? '—' : '$' + s.bid}`}>
        <Btn testid="bid-btn" tone="gold" onClick={() => act({ type: 'PLACE_BID', seat: 'P' })}>
          <Gavel size={16} /> Bid ${nextVal}
        </Btn>
        <Btn testid="pass-btn" tone="plain" onClick={() => act({ type: 'PASS', seat: 'P' })}>
          <X size={16} /> Pass
        </Btn>
      </Wrap>
    );
  }

  // TRUMP DECLARATION (human bidder)
  if (s.phase === 'trump' && isBidder) {
    if (s.availableTrumps.length === 0) {
      return (
        <Wrap pos="center" hint="No marriage in hand — Soft Set required">
          <Btn testid="soft-set-btn" tone="red" onClick={() => act({ type: 'SOFT_SET' })}>
            <Flag size={16} /> Concede (Soft Set)
          </Btn>
        </Wrap>
      );
    }
    return (
      <Wrap pos="center" hint="Declare Trump — expose a Marriage (K+Q)">
        {s.availableTrumps.map((suit) => {
          const su = SUIT_BY_KEY[suit];
          return (
            <Btn
              key={suit}
              testid={`trump-${suit}`}
              tone={suit === 'S' ? 'gold' : 'plain'}
              onClick={() => act({ type: 'DECLARE_TRUMP', suit })}
            >
              <span style={{ color: su.neon }} className="text-base">
                {su.symbol}
              </span>{' '}
              {su.name}
            </Btn>
          );
        })}
      </Wrap>
    );
  }

  // DISCARD + PRE-PLAY DECLARATIONS (human bidder)
  if (s.phase === 'discard' && isBidder) {
    const count = s.discards.length;
    // Lay-Down viability on the live kept hand: potential losers vs room (50 − bench − margin).
    const discardSet = new Set(s.discards);
    const kept = s.hands.P.filter((c) => !discardSet.has(c.id));
    const bench = saveTarget({ bid: s.bid, meldTotal: computeMeld(kept, s.trump).total, goingDouble: s.goingDouble });
    const losers = potentialLosers(kept, s.trump);
    const room = laydownRoom(bench) - LAYDOWN_MARGIN;
    const canLaydown = losers <= room;
    return (
      <Wrap pos="upper" hint={`Bury exactly 5 cards, ${count} picked`}>
        <Btn testid="expose-kitty-btn" tone="plain" onClick={() => act({ type: 'TOGGLE_EXPOSE' })}>
          {s.kittyExposed ? <EyeOff size={16} /> : <Eye size={16} />}
          {s.kittyExposed ? 'Hide kitty' : 'Show kitty'}
        </Btn>
        <Btn
          testid="going-double-btn"
          tone={s.goingDouble ? 'raise' : 'plain'}
          onClick={() => act({ type: 'TOGGLE_GOING_DOUBLE' })}
        >
          <Zap size={16} /> Go double {s.goingDouble ? '✓' : ''}
        </Btn>
        <Btn
          testid="laydown-btn"
          tone={s.laydown && canLaydown ? 'raise' : 'plain'}
          disabled={!canLaydown}
          title={canLaydown ? `Lay-Down is safe: ${losers} potential losers ≤ ${room} room` : `Not a Lay-Down hand: ${losers} potential losers > ${room} room`}
          onClick={() => act({ type: 'TOGGLE_LAYDOWN' })}
        >
          <LayoutGrid size={16} /> Lay-Down {s.laydown && canLaydown ? '✓' : ''}
        </Btn>
        <Btn
          testid="confirm-discard-btn"
          tone="gold"
          disabled={count !== 5}
          onClick={() => act({ type: 'CONFIRM_DISCARD' })}
        >
          <Check size={16} /> Bury and play
        </Btn>
        <Btn testid="concede-preplay-btn" tone="red" onClick={() => act({ type: 'CONCEDE_PREPLAY' })}>
          <Flag size={16} /> Concede
        </Btn>
      </Wrap>
    );
  }

  // LAY-DOWN RESPONSE (human defender)
  if (s.phase === 'laydown' && !isBidder && s.laydownResp['P'] == null) {
    return (
      <Wrap pos="center" hint={`${SEAT_LABEL[s.bidWinner]} declared a Lay-Down — challenge or concede?`}>
        <Btn testid="challenge-btn" tone="red" onClick={() => act({ type: 'LAYDOWN_RESPONSE', seat: 'P', challenge: true })}>
          <Zap size={16} /> Challenge (×2)
        </Btn>
        <Btn testid="concede-laydown-btn" tone="plain" onClick={() => act({ type: 'LAYDOWN_RESPONSE', seat: 'P', challenge: false })}>
          <Flag size={16} /> Concede
        </Btn>
      </Wrap>
    );
  }

  // DEFENDER ACES declaration (human defender, must do before card 1)
  if (s.phase === 'play' && s.humanAcesPending) {
    const a = acesAround(s.hands.P);
    return (
      <Wrap pos="banner" hint="You hold Aces Around — declare before you bus' a lead, or it's a Hard Set!">
        <Btn testid="declare-aces-btn" tone="gold" onClick={() => act({ type: 'DECLARE_ACES', seat: 'P' })}>
          <Sparkles size={16} /> Declare {a?.type === 'double' ? '1000 Aces' : 'Aces Around'}
        </Btn>
      </Wrap>
    );
  }

  // BIDDER DECLARE ACES (must declare before leading an Ace, or forfeit)
  if (s.phase === 'play' && s.bidWinner === 'P' && s.bidderAcesPending) {
    const pts = s.bidderAcesItem?.pts || 10;
    const soft = s.settings.difficulty !== 'hard';
    return (
      <Wrap pos="banner" hint={soft ? 'Declare your Aces Around before leading an Ace — or forfeit the meld!' : undefined}>
        <Btn testid="declare-bidder-aces-btn" tone="gold" onClick={() => act({ type: 'DECLARE_BIDDER_ACES' })}>
          <Sparkles size={16} /> Declare aces ({pts} pts)
        </Btn>
      </Wrap>
    );
  }

  // PLAY hint
  if (s.phase === 'play' && s.turn === 'P' && !s.trickPending) {
    const hard = s.settings.difficulty === 'hard';
    const canConcede = isBidder && s.trickNo === 1 && s.trick.length === 0;
    const concedeBtn = canConcede && (
      <Btn testid="concede-hand-btn" tone="red" onClick={() => act({ type: 'CONCEDE_PREPLAY', seat: 'P' })}>
        <Flag size={16} /> Concede Hand
      </Btn>
    );
    if (hard) {
      return (
        <Wrap pos="banner" hint="No help in Convict. The yard is watching for reneges.">
          <span className="text-xs font-sub text-brick-300">Play any card · renege at your own risk</span>
          {concedeBtn}
        </Wrap>
      );
    }
    return (
      <Wrap pos="banner" hint={s.trick.length === 0 ? 'Your lead. Bus\' any lit-up card' : 'Follow suit, and head the book if you can'}>
        <span className="text-xs font-sub text-concrete-400">Tap a lit-up card to play</span>
        {concedeBtn}
      </Wrap>
    );
  }

  return null;
}

export function MeldBoard({ state }) {
  const s = state;
  if (s.bidWinner !== 'P' || !s.meld.P) return null;
  if (!['discard', 'laydown', 'play', 'settlement'].includes(s.phase)) return null;
  const meld = s.meld.P;
  return (
    <div
      data-testid="meld-board"
      className="fixed left-2 top-20 z-30 glass rounded-xl p-3 w-44 hidden lg:block"
    >
      <div className="text-[11px] font-sub text-gold-300 mb-1">Your Meld</div>
      {meld.items.length === 0 ? (
        <div className="text-xs text-concrete-500">No meld</div>
      ) : (
        <ul className="space-y-1">
          {meld.items.map((it) => (
            <li key={it.name} className="flex justify-between text-[11px]">
              <span className="text-concrete-300">{it.name}</span>
              <span className="font-mono-stat text-cash-300">{it.pts}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-white/10 mt-2 pt-1 flex justify-between text-xs font-bold">
        <span className="text-concrete-200">Total</span>
        <span className="font-mono-stat text-gold-300">{meld.total}</span>
      </div>
    </div>
  );
}
