# Chart of the Drowned Sun

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yohanlie2/tidebound-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yohanlie2/tidebound-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder. You are the last tide-cartographer, sailing a drowned
archipelago at sunrise. Fight tide-spirits with chart-cards, read their intents,
grow your deck room by room, and face the Drowned Sun at the top of the chart.

## How to play

- Click a glowing room on the branching map to sail there: battles, elites
  (relic reward), rest coves, the Lantern Market, strange events, and the boss.
- In combat you have 3 Energy per turn and draw 5 cards. Click a card, then
  click an enemy to target it. Self and area cards play immediately.
- Every enemy shows its intent above its head (Attack, Defend, Buff, Debuff),
  so plan your Block before you end the turn.
- Combos: Soak makes enemies take +50% damage, Burn ticks every turn, Weak
  softens enemy hits, Strength and Powers snowball. Exhaust and Retain shape
  your deck across a fight.
- After battle, take gold and choose 1 of 3 cards (or skip). Rest to heal or
  upgrade a card. Spend gold in the shop on cards, relics, or removing a card.
- Keyboard: 1-9 select or play a card, E or Space ends the turn, M shows the
  map, D shows your deck, Esc closes overlays.
- Runs are seeded: add `?seed=anything` to the URL for a repeatable archipelago.

## Run it

Static files only, no build step and no network. Serve the `game/` folder:

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000
```

Logic tests (Node 22+):

```sh
node --test tests/game.test.mjs
```

## Features

- 30 distinct cards (attack / skill / power, three rarities, upgrades)
- 12 enemy types with readable intent patterns, 2 elites, a two-phase boss
- Branching 8-row run map ending in a boss, win and lose screens, new-seed restart
- 8 passive relics, gold economy, shop with card removal, rest upgrades, events
- Floating damage numbers, hit flash and shake, fanned hand, generated WebAudio
- Deterministic seeded RNG, split source files under `game/src/`, MIT license
