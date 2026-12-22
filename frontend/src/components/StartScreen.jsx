import { useState } from 'react';
import { BookOpen, Check, Heart, Play, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { CHARACTERS, PLAYER_PICKS, ROSTER_IDS, buildSeatChars } from '../config/characters';
import { Overlay, GTA_PANEL, FEEDBACK_URL, GET2_URL } from './Modals';

const CFG_DIFFICULTY = [
  { value: 'easy', label: 'New Fish' },
  { value: 'normal', label: 'Inmate' },
  { value: 'hard', label: 'Convict' },
];
const CFG_BID = [
  { value: 60, label: '60' },
  { value: 65, label: '65' },
];
const CFG_SORT = [
  { value: 'suit', label: 'By suit' },
  { value: 'rank', label: 'By rank' },
];
const CFG_SPEED = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];
const CFG_SOUND = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];
const CFG_TAUNTS = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Muted' },
];
const CFG_BOLDNESS = [
  { value: 'cautious', label: 'Cautious' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'bold', label: 'Bold' },
];
const CFG_RENEGE = [
  { value: 'off', label: 'Off' },
  { value: 'low', label: 'Low' },
  { value: 'high', label: 'High' },
];
const CFG_TUTORIAL = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];
const CFG_STAKES = [
  { value: 1, label: 'Low $1/$2' },
  { value: 2, label: 'Mid $2/$4' },
  { value: 5, label: 'High $5/$10' },
];
// "Skillz" — defensive tactical rating of the AI syndicate (independent of Difficulty).
const CFG_SKILL = [
  { value: 'dumptruck', label: 'Dump Truck' },
  { value: 'alight', label: "Al'ight" },
  { value: 'shooter', label: 'Shooter' },
];
const SKILL_BLURB = {
  dumptruck: 'Casual · 65% Tactical Rating — plays selfish, bleeds counters, ignores partner voids.',
  alight: "Standard · 75% Tactical Rating — runs the syndicate playbook most of the time.",
  shooter: 'Cutthroat · 100% Tactical Rating — counter starvation, void cuts, ace-hunting. Every book.',
};
const DIFFICULTY_BLURB = {
  easy: 'Coaching on, softer opponents.',
  normal: 'Full strategy, with your legal cards lit up.',
  hard: 'No hints. You can renege, but the table can catch you.',
};

function Choice({ label, options, value, onChange, testidPrefix, note }) {
  return (
    <fieldset className="w-full min-w-0">
      <legend className="text-sm font-semibold text-concrete-300 mb-1.5">{label}</legend>
      <div className="flex rounded-lg border border-concrete-600 bg-concrete-900 p-1 gap-1">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              data-testid={`${testidPrefix}-${o.value}`}
              onClick={() => onChange(o.value)}
              className={`flex-1 min-w-0 px-1 lg:px-2 min-h-[44px] md:min-h-[40px] rounded-md text-sm font-semibold whitespace-nowrap transition-colors ${
                on ? 'bg-concrete-100 text-concrete-950' : 'text-concrete-200 hover:bg-concrete-800'
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      {note && <p className="mt-1.5 text-sm text-concrete-300 leading-snug">{note}</p>}
    </fieldset>
  );
}

// One seat at the table. Tapping it opens the line-up for that seat.
function SeatSlot({ seat, role, charId, open, onOpen }) {
  const c = CHARACTERS[charId];
  return (
    <button
      type="button"
      data-testid={`seat-slot-${seat}`}
      aria-expanded={open}
      aria-label={`${role}: ${c.name}. Change`}
      onClick={onOpen}
      className={`group flex flex-col text-left min-w-0 rounded-lg overflow-hidden border-2 bg-concrete-900 transition-colors ${
        open ? 'border-gold-400' : 'border-concrete-600 hover:border-concrete-300'
      }`}
    >
      <img src={c.avatar} alt="" className="block w-full h-auto" />
      <span className="block w-full mt-auto px-2.5 md:max-lg:px-1.5 py-1.5">
        <span className="block text-xs md:max-lg:text-[11px] md:max-lg:tracking-tight text-concrete-300 truncate">{role}</span>
        <span className="block font-display font-extrabold text-xl md:max-lg:text-lg leading-none md:max-lg:leading-none text-concrete-50 truncate">{c.name}</span>
      </span>
    </button>
  );
}

// The line-up for one seat: every character allowed to sit there.
function LineUp({ heading, ids, value, takenId, testid, onPick }) {
  return (
    <div data-testid={testid} className="mt-3 rounded-lg border border-concrete-600 bg-concrete-900 p-3">
      <p className="text-sm font-semibold text-concrete-200 mb-2">{heading}</p>
      <div className="grid md:grid-cols-2 gap-1.5">
        {ids.map(({ id, testid: tid }) => {
          const c = CHARACTERS[id];
          const on = id === value;
          const taken = id === takenId && !on;
          return (
            <button
              key={id}
              type="button"
              data-testid={tid}
              disabled={taken}
              aria-pressed={on}
              onClick={() => onPick(id)}
              className={`flex items-center gap-3 rounded-md p-1.5 text-left transition-colors ${
                on ? 'bg-concrete-700' : taken ? 'opacity-40 cursor-not-allowed' : 'hover:bg-concrete-800'
              }`}
            >
              <img src={c.avatar} alt="" className="w-16 h-auto rounded shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display font-extrabold text-lg leading-tight text-concrete-50">
                  {c.name}, <span className="text-gold-300">{c.moniker}</span>
                </span>
                <span className="block text-sm text-concrete-300 leading-snug">{taken ? 'Already at the table.' : c.blurb}</span>
              </span>
              {on && <Check size={18} className="text-gold-300 shrink-0 mr-1" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HouseRules({ s, set, onReplayTutorial, onClose }) {
  return (
    <Overlay testid="house-rules-modal">
      <div role="dialog" aria-modal="true" aria-label="House rules" className={`${GTA_PANEL} w-full max-w-lg max-h-[90vh] flex flex-col pop-in`}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h2 className="font-display font-extrabold text-3xl text-concrete-50">House rules</h2>
          <button data-testid="close-house-rules-btn" aria-label="Close" onClick={onClose} className="p-2.5 rounded-lg text-concrete-200 hover:bg-concrete-800">
            <X size={20} />
          </button>
        </div>
        <div className="px-5 pb-5 overflow-y-auto space-y-5">
          <div data-testid="skillz-section">
            <Choice
              label="Skillz: how well they play defense"
              testidPrefix="cfg-skill"
              value={s.skill || 'alight'}
              onChange={(v) => set({ skill: v })}
              options={CFG_SKILL}
              note={<span data-testid="skillz-blurb">{SKILL_BLURB[s.skill || 'alight']}</span>}
            />
          </div>
          {s.difficulty === 'hard' && (
            <div data-testid="convict-tuning-dial" className="grid sm:grid-cols-2 gap-5">
              <Choice label="Bid boldness" testidPrefix="cfg-convict-boldness" value={s.convictBoldness || 'balanced'} onChange={(v) => set({ convictBoldness: v })} options={CFG_BOLDNESS} />
              <Choice label="How often they renege" testidPrefix="cfg-convict-renege" value={s.convictRenege || 'low'} onChange={(v) => set({ convictRenege: v })} options={CFG_RENEGE} />
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-5">
            <Choice label="Opening bid" testidPrefix="cfg-bid" value={s.bidBase} onChange={(v) => set({ bidBase: v })} options={CFG_BID} />
            <Choice label="Sort my cards" testidPrefix="cfg-sort" value={s.sortMode} onChange={(v) => set({ sortMode: v })} options={CFG_SORT} />
            <Choice label="Sound" testidPrefix="cfg-sound" value={s.sound ? 'on' : 'off'} onChange={(v) => set({ sound: v === 'on' })} options={CFG_SOUND} />
            <Choice label="Cutscene audio" testidPrefix="cfg-taunt-audio" value={s.muteTaunts ? 'off' : 'on'} onChange={(v) => set({ muteTaunts: v === 'off' })} options={CFG_TAUNTS} />
            <Choice label="Tutorial hints" testidPrefix="cfg-tutorial" value={s.tutorialHints ? 'on' : 'off'} onChange={(v) => set({ tutorialHints: v === 'on' })} options={CFG_TUTORIAL} />
            <Choice label="Speed" testidPrefix="cfg-speed" value={s.animSpeed} onChange={(v) => set({ animSpeed: v })} options={CFG_SPEED} />
          </div>
          <button
            data-testid="replay-tutorial-btn"
            onClick={() => {
              onReplayTutorial();
              onClose();
            }}
            className="w-full min-h-[44px] rounded-lg border border-concrete-600 bg-concrete-800 text-concrete-100 font-semibold flex items-center justify-center gap-2 hover:bg-concrete-700 transition-colors"
          >
            <RotateCcw size={16} /> Replay the tutorial
          </button>
        </div>
      </div>
    </Overlay>
  );
}

const LINK = 'inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-concrete-100 underline underline-offset-4 decoration-concrete-500 hover:decoration-gold-400 hover:text-white transition-colors';

export function ConfigScreen({ state, act, onReplayTutorial, onOpenDedication }) {
  const s = state.settings;
  const set = (patch) => act({ type: 'UPDATE_SETTINGS', settings: patch });
  const [open, setOpen] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const player = s.playerChar || 'g2';
  const roster = buildSeatChars(player, s.oppW, s.oppE);
  const opponents = ROSTER_IDS.filter((id) => id !== player);
  const toggle = (seat) => setOpen((o) => (o === seat ? null : seat));
  const pick = (patch) => {
    set(patch);
    setOpen(null);
  };
  const difficulty = s.difficulty || 'normal';
  const lineUp = {
    P: (
      <LineUp testid="lineup-P" heading="Pick your hustler" value={roster.P} onPick={(id) => pick({ playerChar: id })} ids={PLAYER_PICKS.map((id) => ({ id, testid: `hustler-${id}` }))} />
    ),
    W: (
      <LineUp testid="opp-select-w" heading="Who sits on your left?" value={roster.W} takenId={roster.E} onPick={(id) => pick({ oppW: id })} ids={opponents.map((id) => ({ id, testid: `opp-w-${id}` }))} />
    ),
    E: (
      <LineUp testid="opp-select-e" heading="Who sits on your right?" value={roster.E} takenId={roster.W} onPick={(id) => pick({ oppE: id })} ids={opponents.map((id) => ({ id, testid: `opp-e-${id}` }))} />
    ),
  }[open];

  return (
    <div data-testid="config-screen" className="fixed inset-0 z-50 overflow-y-auto overflow-x-clip bg-concrete-950">
      <div className="min-h-full flex flex-col">
        <div className="relative shrink-0 h-[38svh] min-h-[230px] md:h-auto md:min-h-[min(390px,45svh)] md:flex-1 pointer-events-none">
          <div className="absolute inset-x-0 top-0 h-full md:h-[100svh] overflow-hidden">
            <img
              src="/assets/images/title_splash.webp"
              alt="Bus' A Lead. Baby Boy, G2 and Scrap at a concrete table in the yard, cards in hand."
              data-testid="splash-hero"
              fetchPriority="high"
              className="title-drift w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 title-fade" />
          </div>
        </div>

        <div className="relative w-full max-w-5xl mx-auto px-4 md:px-8 pt-3 md:pt-0 pb-1">
          <div className="lg:flex lg:items-baseline lg:justify-between lg:gap-5 [@media(max-height:520px)]:md:hidden">
          <h1 className="font-display font-extrabold text-3xl leading-none text-concrete-50 lg:whitespace-nowrap">
            Cutthroat pinochle, behind the wall rules.
          </h1>
          <p className="mt-2 lg:mt-0 text-base text-concrete-200 lg:whitespace-nowrap">Three players, no partners, money on every hand. Free, no signup.</p>
          </div>

          <div className="mt-4 md:mt-3 grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.1fr)] gap-4 md:gap-6">
            <div className="min-w-0">
              <div data-testid="hustler-select" className="grid grid-cols-3 gap-2">
                <SeatSlot seat="P" role="You play" charId={roster.P} open={open === 'P'} onOpen={() => toggle('P')} />
                <SeatSlot seat="W" role="On your left" charId={roster.W} open={open === 'W'} onOpen={() => toggle('W')} />
                <SeatSlot seat="E" role="On your right" charId={roster.E} open={open === 'E'} onOpen={() => toggle('E')} />
              </div>
              {open && <div className="md:hidden">{lineUp}</div>}
            </div>

            
              <Choice
                label="How hard do they play?"
                testidPrefix="cfg-difficulty"
                value={difficulty}
                onChange={(v) => set({ difficulty: v, tutorialHints: v === 'easy' })}
                options={CFG_DIFFICULTY}
                note={DIFFICULTY_BLURB[difficulty]}
              />
              <Choice
                label="Table stakes"
                testidPrefix="cfg-stakes"
                value={s.stakesBase || 1}
                onChange={(v) => set({ stakesBase: v })}
                options={CFG_STAKES}
                note={
                  <span data-testid="starting-bankroll-label">
                    Everyone starts with <b className="text-cash-300">$140</b>, the max monthly canteen draw.
                  </span>
                }
              />
          </div>
          {open && <div className="hidden md:block">{lineUp}</div>}
        </div>

        <div className="sticky bottom-0 z-10 bg-concrete-950 md:bg-transparent md:relative">
          <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-3 md:pb-1">
            <button
              data-testid="deal-btn"
              onClick={() => act({ type: 'START_ROUND' })}
              className="w-full min-h-[56px] rounded-lg bg-gold-500 text-concrete-950 font-display font-extrabold text-2xl flex items-center justify-center gap-2 hover:bg-gold-400 active:bg-gold-600 transition-colors"
            >
              <Play size={20} fill="currentColor" /> Deal the cards
            </button>
          </div>
        </div>

        <div className="relative w-full max-w-5xl mx-auto px-4 md:px-8 pb-2 flex flex-wrap items-center gap-x-6">
          <button data-testid="house-rules-btn" onClick={() => setShowRules(true)} className={LINK}>
            <SlidersHorizontal size={15} /> House rules
          </button>
          <a data-testid="rules-link-title" href="/rules" className={LINK}>
            <BookOpen size={15} /> How to play
          </a>
          <button data-testid="dedication-btn-title" onClick={onOpenDedication} className={LINK}>
            <Heart size={15} /> The story behind it
          </button>
          <a data-testid="feedback-link-menu" href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
            Feedback
          </a>
          <a
            data-testid="get2-logo-link"
            href={GET2_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="md:ml-auto inline-flex items-center min-h-[44px] text-sm text-concrete-300 hover:text-white"
          >
            A Get2 game by Ron Scott
          </a>
        </div>
      </div>
      {showRules && <HouseRules s={s} set={set} onReplayTutorial={onReplayTutorial} onClose={() => setShowRules(false)} />}
    </div>
  );
}
