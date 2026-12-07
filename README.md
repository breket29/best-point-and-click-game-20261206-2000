# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/breket29/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/breket29/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Gull Rock Light — a point-and-click game: light the lighthouse before the storm.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=5xh1y1g0&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

# Gull Rock Light — a point and click game

Pip, apprentice to Old Maren, keeper of the Gull Rock lighthouse, wakes to a dark
lamp and a storm coming in. Ships are waiting for the light. Talk to Maren, read
the room, and relight the lamp — oil first, then the flint, or the dry wick will
only swallow your spark. Maren remembers everything you try.

## How to play

- **Click a hotspot** — Maren, the round window, or the lighthouse lamp — and Pip
  walks over before anything happens. Hovering shows a gold outline and a label
  saying what the click will do.
- **Click an object in the satchel** to hold it, then click the lamp to use it.
  The satchel holds two objects: the **Oil Can** and the **Flint Striker**.
- **Keys:** `1` / `2` select an object, `Esc` puts it away, `R` starts a new night
  after the lamp is lit.
- The puzzle is solved from the story, not by trying every combination: Maren tells
  you the order, the lamp tells you what it needs, and using the flint too early
  is remembered — Maren will remind you of it.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/` is plain static files (HTML + ES modules),
all art drawn in canvas at run time.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Files

- `game/index.html` — the page (canvas + status line)
- `game/src/config.js` — canvas size, palette, hotspot geometry
- `game/src/state.js` — the facts of a playthrough
- `game/src/dialogue.js` — every line, branching on what happened
- `game/src/inventory.js` — the two objects in the satchel
- `game/src/actions.js` — what happens when Pip arrives
- `game/src/input.js` — mouse, keyboard and the answering cursor
- `game/src/render.js` — the painted room, people and HUD
- `game/src/shots.js` — the four staged screenshot scenes
- `game/src/main.js` — boot, the walk-then-act loop, the maker's play-test
- `screenshots/` — 4 real renders of the game in headless Chrome
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
