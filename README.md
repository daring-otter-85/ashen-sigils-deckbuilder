# Ashen Sigils — a roguelike deckbuilder

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/daring-otter-85/ashen-sigils-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/daring-otter-85/ashen-sigils-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

Bind burning sigils into a deck and climb fifteen floors of a tower that is
already on fire. Draft cards, read enemy intents, gamble at mystery rooms,
rest or hone your sigils, and unmake **The First Sigil** at the crown — or
join the ash and start the next climb from a fresh deck.

## Play

Open `game/index.html` in a desktop browser. No build step, no network, no
assets: every portrait and icon is inline SVG, every sound is synthesized
with WebAudio.

- **Branching tower map** — 15 floors, 3 acts, battles / elites / rests /
  merchants / mystery rooms / treasure, ending in a boss with an enrage phase.
- **Turn-based combat** — 3 Energy, 5-card hands, draw/discard/exhaust piles,
  Block, Weak, Vulnerable, Burn, Strength, Dexterity, Thorns, Regen, Powers,
  and enemy intents telegraphed above every foe.
- **Deckbuilding** — 38 cards across attacks, skills and powers in three
  rarities, 1-of-3 drafts after battles, upgrades at rest sites, card removal
  at the merchant, 14 relics and 6 potions.
- **Seeded runs** — the seed on the title screen (and in the HUD) rebuilds the
  exact same tower, rewards and intents. `?seed=EMBER-417` works too.
- **Controls** — mouse, plus `1`–`9` to play a card, `E` end turn, `D` deck,
  `M` mute, `Esc` cancel.

## Layout

- `game/index.html` + `game/style.css` — page shell and the ember-dark theme.
- `game/src/rng.js` — seeded randomness for reproducible runs.
- `game/src/cards.js` — 38 cards, 14 relics, 6 potions as pure data.
- `game/src/enemies.js` — 16 foes across three acts, elites and the boss.
- `game/src/state.js` — run state, branching map generation, mystery events.
- `game/src/combat.js` — the UI-agnostic turn engine (events out).
- `game/src/art.js` — hand-drawn inline SVG portraits and icons.
- `game/src/render.js` — pure screen renderers (title, map, combat, shop…).
- `game/src/sound.js` — WebAudio synth: ambience and action voices.
- `game/src/main.js` — state machine, input, rewards/shop/event flows.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output`
  (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (cover first).

## Balance notes

A greedy automated bot playing full runs through the engine (drafting,
routing, resting, shopping) wins roughly four climbs in ten, with deaths
concentrated in the third act and at the boss — a first human climb is
harder, a learned one kinder. A winning run takes about 15–25 minutes.

MIT licensed; see `LICENSE`.
