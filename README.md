# makefun-entries-2

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jennifferweslowski-design/makefun-entries-2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jennifferweslowski-design/makefun-entries-2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run — a complete original 2D canvas game where a turkey escapes becoming Thanksgiving dinner. Farmer Gus chases from behind while the turkey dodges the hot oven, hops the carving knife and leaps hay bales across three stages — the farmyard, the barn and the kitchen — gobbling corn for points on the 3000 m run to freedom. Title screen, live HUD (score, distance, lives, stage, farmer warning), and caught/escaped end screens with restart. Keyboard (Up/Down or W/S to switch lanes, Space to hop, R to restart, M to mute) and mouse (click a lane, click the buttons). All art is drawn in code and all sounds are synthesized with WebAudio; the game runs fully offline from its own static files.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome. No build step and no network requests: game/index.html plus the ES modules under game/src/ are the whole game.

---

<sub>Entered on [make.fun](https://make.fun/?ref=marius-zaviceanu&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
