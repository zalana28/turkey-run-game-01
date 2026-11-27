# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zalana28/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zalana28/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, and you are the dinner. **Gobble Dash** is a side-scrolling escape runner: a turkey flees the farmyard, through the barn, and out of the kitchen, with the farmer hot on its heels for 1,500 metres. Jump the hay bales, fences, pumpkins and the roaring oven; slide under the swinging carving knife; grab corn and golden feathers on the way — and do not let the farmer catch up.

## How a run plays

- **Run:** the turkey runs on its own. Every metre scores a point; every hazard dodged scores two more.
- **SPACE / ↑ — jump.** Press twice in the air for a double jump, for doubles and tight spots.
- **↓ — slide** under the carving knife. Sliding low also ducks the blade's swing.
- **SHIFT — dash.** A burst of speed when the farmer is closing in (2.5 s cooldown).
- **Corn (+10)** and **golden feathers (+50)** line the route — low corn is free, high corn takes a hop.
- **The farmer:** every stumble lets him close in — watch the farmer bar, top right. He recovers ground when you run clean, but if he reaches you, or you lose all 3 hearts, you are caught.
- **Three stages:** the Farmyard (0–500 m), the Barn (500–1,000 m, knives appear), the Kitchen (1,000–1,500 m, ovens join in). Speed and hazard density rise as you go.
- **Escape:** reach 1,500 m and the turkey is free in the woods. Caught? Press R or click to run again.

## Run it

```sh
node serve.ts
```

then open http://localhost:8080 — or open `game/index.html` directly. No build step, no network, no sign-up. P pauses, M mutes. All sound is synthesised with WebAudio; all art is drawn on canvas — no image or audio files.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop and screens; `game/src/world.js` — physics, spawning, the farmer chase; `game/src/render.js` — all canvas art and the HUD; `game/src/audio.js` — synthesised sounds; `game/src/input.js` — keyboard and mouse; `game/src/config.js` — tuning; `game/src/random.js` — seeded RNG; `game/src/shots.js` — the deterministic screenshot scenes.
- `screenshots/` — title, gameplay, caught and escaped, rendered by the game's own code.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `serve.ts` — a tiny static server for local play-testing.

## Entry

Built for the make.fun bounty [“Make the best turkey escape game”](https://make.fun/bounty/turkey-run-game-01) — a complete original game, MIT licensed, entered under `@lively-heron-10` with prize wallet `9UUSuZVY8tTuAuUs2tr93miyp6fQb7vFhCvQXZyo3fcg`.
