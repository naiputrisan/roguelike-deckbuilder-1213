# Lantern of the Sunken Stars

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/naiputrisan/roguelike-deckbuilder-1213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/naiputrisan/roguelike-deckbuilder-1213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. The observatory drowned, but its
stars kept shining under the water. Carry the last lantern down twelve floors of
flooded chapels, build a deck from what the tide gives you, read every enemy's
intent before it lands — and silence the Bell Leviathan.

## What's in the run

- **Branching map of rooms** — combat, elites (relic rewards), rest sites,
  shops and unknown events, all roads ending at the boss.
- **26 original cards** — attacks, skills and powers with Block, Weak,
  Vulnerable, Poison, Thorns, Regen, Strength, exhaust and card draw that
  combine into plans (Venom + Twin Comets, Stoke + Lantern Sweep, …).
- **Readable enemy intents** — every foe telegraphs Attack / Defend / Buff /
  Debuff / Poison above its head, so each turn is a planning puzzle.
- **Energy, hand, draw/discard/exhaust piles** with live counts, a full deck
  viewer, potions, gold, 8 relics, card drafting after combat, shop card
  removal, rest-site upgrades and story events.
- **Keyboard + mouse** — click a card then a target, or keys 1–9, ←/→ to aim,
  Enter to strike, E to end turn, D to view the deck. WebAudio sound effects,
  no audio files, no network requests, no build step.

## Run it

Serve the `game/` folder with any static HTTP server and open it in a desktop
browser, for example:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Hash routes `#combat`, `#map`, `#reward` and `#boss` open showcase states
(the ones in `screenshots/`); normal play starts at the title screen.

## Layout

- `game/index.html` + `game/style.css` — page shell and the deep-sea theme
- `game/src/data.js` — card, relic, potion, enemy and event definitions
- `game/src/mapgen.js` — seeded RNG and the branching room map
- `game/src/combat.js` — turn engine: energy, piles, statuses, intents
- `game/src/render.js` — every screen as DOM, inline SVG character art
- `game/src/audio.js` — tiny WebAudio synth
- `game/src/main.js` — screen flow, input, shops, events, showcase states
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`

All names, art (inline SVG), sounds (WebAudio synth) and card designs are
original to this entry. MIT licensed.
