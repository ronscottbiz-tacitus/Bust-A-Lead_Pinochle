# Bus' A Lead: Cutthroat Pinochle

Live at **[bustalead.com](https://bustalead.com)** · Rules at **[bustalead.com/rules](https://bustalead.com/rules)**

A web version of California prison-style cutthroat pinochle ("Behind the Wall" rules): 3 players, an 80-card deck, a 5-card kitty, and money on every hand. You play as G2 against two AI opponents, with character-driven cutscenes instead of a plain card-game UI.

## What makes it more than a card game
- **Pick Your Hustler**: a 5-character roster (G2, DooLow, PapaCap, Scrap, BabyBoy) in GTA San Andreas-style art, with an Opponent Picker to choose both AI rivals.
- **Yard Reels**: a custom cutscene engine with character-specific clips, cooldown and priority throttling, and a "Play All" gallery.
- **Reactive AI**: three difficulty levels (New Fish, Inmate, Convict). Convict mode drops legal-move hints, lets you renege, and lets the table catch you.

## Stack and hosting
- **Frontend only**: React (Create React App via craco) + Tailwind. Game state saves in the browser (localStorage). No backend or database is used.
- **Hosting**: Vercel, project `bust-a-lead-pinochle` on the Get2 team. Pushes to `main` deploy to production; other branches get preview links.
- **Moved off Emergent** on Nov 23, 2026. This repo is now the source of truth, so edit it directly.
- `backend/` is left over from the Emergent build and isn't deployed.

## Static pages (for search)
The game renders in the browser, so pages meant for Google and AI search are plain HTML in `frontend/public/`:
- `public/rules/index.html` → `/rules`
- `public/sitemap.xml` and `public/robots.txt`. Add every new static page to the sitemap.

## Moved from pinochle.get2.one
Saves live in each player's browser, tied to the address. `frontend/src/game/moveSave.js` carries them over (switched on by `MOVE_IS_LIVE`): pinochle.get2.one sends each visitor to bustalead.com with their bankrolls and stats, once. A player who already has a game there is asked which one to keep.

Keep pinochle.get2.one attached to the Vercel project, and don't add a redirect for its home page. A server redirect runs before the browser can read the save.

## Analytics
- **PostHog**: the shared Get2 project, with `app: bust-a-lead-pinochle` on every event. Setup and events are in `frontend/src/analytics.js`; the static `/rules` page uses `frontend/public/rules/analytics.js`. Only the live site sends: localhost and `vercel.app` previews don't.
- **Vercel Web Analytics**: page views, in the Vercel project's Analytics tab.

Events: `game_started`, `hand_finished`, `game_finished`, plus page views.

## Run locally
```bash
cd frontend
yarn install
yarn start      # dev server
yarn build      # production build
yarn test       # engine tests (Jest)
```

## Project notes
- Game engine: `frontend/src/game/` (pure functions + reducer state machine)
- Rulebook and meld values shown in-game: `frontend/src/components/Modals.jsx` (`RULES`, `MELD_REF`). Keep `/rules` in sync when these change.
- History of features and fixes: `memory/PRD.md`
