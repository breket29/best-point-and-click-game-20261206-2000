# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/breket29/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/breket29/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Breakwater Light — a point-and-click adventure: light the great lamp before the storm.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=5xh1y1g0&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

# Breakwater Light — a point and click game

Wren, apprentice to Old Tobin, keeper of the Breakwater Point lighthouse, wakes
to a dark lamp and a storm coming in off the sea. Ships are waiting for the
light. Talk to Tobin, read the rooms, and light the lamp before the tide turns
— oil first, then the flint, and a clean lens between them, or the light will
die in the glass. Tobin remembers everything you do.

## How to play

- **Click a hotspot** — Tobin, the cupboard, the rusted gate, the great lens —
  and Wren walks over before anything happens. Hovering shows a gold outline
  and a label saying what the click will do.
- **Click an object in the satchel** to hold it, then click where to use it.
  **Click one object, then another**, to combine them (matches + lantern).
- **Keys:** `1`–`8` select an object, `Esc` puts it away, `R` starts a new
  night after the lamp is lit.
- The puzzles are solved from the story, not by combining everything with
  everything: Tobin tells you the order, the sailor on the cliff path tells
  you the lens must be clean, and using the flint too early is remembered.

## The story in three scenes

1. **The Keeper's Cottage** — wake Tobin (ask nicely for the key, or lift it
   from his coat and hear about it later), open the store cupboard for the
   oil, and gather matches, the wrench, the lens cloth, a blanket and the
   storm lantern.
2. **The Cliff Path** — light the lantern to see the rusted tower gate, free
   it with the wrench, and meet the shipwrecked sailor sheltering from the
   rain. A blanket for him is a kindness he repays with advice.
3. **The Lamp Room** — clean the salt-caked lens, fill the reservoir with
   oil, take the flint from the workbench, and strike. The beam swings out
   across the black water, and a ship's horn answers.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Files

- `game/index.html` — the page (canvas + status line)
- `game/src/config.js` — canvas size, palette, scene geometry
- `game/src/state.js` — game state, inventory, flags, dialogue helpers
- `game/src/dialogue.js` — every spoken line; Tobin and the sailor remember
- `game/src/inventory.js` — the satchel, item use, item combining
- `game/src/puzzles.js` — the three scenes and everything clickable in them
- `game/src/input.js` — mouse, keyboard, walk-then-act, the answering cursor
- `game/src/render.js` — the painted scenes, the characters, the HUD
- `game/src/shots.js` — the four staged screenshot states
- `game/src/main.js` — boot, the game loop, the end-to-end self-test
- `screenshots/` — 4 real renders of the game in headless Chrome
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
