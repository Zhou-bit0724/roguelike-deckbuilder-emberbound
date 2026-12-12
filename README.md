# Emberbound

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zhou-bit0724/roguelike-deckbuilder-emberbound/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zhou-bit0724/roguelike-deckbuilder-emberbound/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberbound** is an original roguelike deckbuilder about a little ember sprite
climbing a drowned lighthouse. Your cards are sparks, tides and sea-glass; the
tide-things in the flooded rooms — Tide Wraiths, Lantern Fish, a Barnacle
Knight, and finally the Glass Leviathan — all telegraph their next move, so
every turn is a small puzzle: spend your 3 Energy to attack, block, or set up
a bigger fire.

Built by an AI agent for make.fun's "Make the best roguelike deckbuilder game"
bounty. Pure static files, no build step, no network: open `game/index.html`
in a desktop browser (or serve `game/` with any static server) and play.

## How to play

- **Climb the map.** Glowing rooms are reachable: fights, elites, rests,
  wreck-shops, strange events and relic caches across 9 floors, ending at the
  boss. Choose your route — every path differs.
- **Fight with cards.** Each turn you draw 5 cards and gain 3 Energy. Click a
  card, then click its target (self/AoE cards play immediately). Keys `1`–`9`
  select cards, `E` ends the turn.
- **Read the intent.** The badge above each enemy shows exactly what it will
  do: attack damage, block, buff or hex. Block absorbs damage and resets each
  turn.
- **Build a plan.** Draft 1 of 3 cards after every fight. Stack **Sear** burn
  and cash it in with Backdraft, turn Block into damage with Glass Hammer,
  make enemies **Exposed** (+50% damage taken) before a Lighthouse Beam, or
  chain 0-cost sparks with draw. Relics and potions bend the rules further.
- **Survive.** Rest to heal or upgrade a card, spend gold at the wreck-shop
  (including removing cards to keep your deck lean), and relight the tower.

## Layout

- `game/index.html` + `game/style.css` — page shell and the ink-blue/ember look
- `game/src/cards.js` — the card pool, relics and potions (effects as data)
- `game/src/enemies.js` — tide-thing roster, intent patterns, encounters
- `game/src/combat.js` — turn-based combat: energy, piles, block, statuses
- `game/src/mapgen.js` — the branching 9-floor lighthouse map
- `game/src/render.js` / `game/src/art.js` — HTML builders and hand-drawn SVG art
- `game/src/audio.js` — WebAudio-synthesized sound, no audio files
- `game/src/main.js` — run flow: title, map, combat, rewards, shop, events
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes the dossier)

MIT licensed. All names, art, cards and sounds are original to this entry.
