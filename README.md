# twin-lanterns-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/line-gram/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/line-gram/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Lanterns is a spot-the-difference game with five original, code-drawn scenes — Harbor Dawn, Night Market, Alpine Cabin, Desert Observatory and Coral Reef. Click a difference in either picture before the timer runs out: combos raise your score, wrong clicks cost five seconds, hints pulse around a hidden difference, and a magnifier helps with the smallest details.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step and no network requests: the game is plain static files under `game/`, and every scene is drawn with canvas code.

## How to play

- Click a difference in the left or right picture; found differences get a green ring and a check on both panels.
- The big Remaining counter and the progress dots show how many are left.
- Five mistakes or an empty timer ends the scene; finishing early earns a time bonus and up to three stars.
- Keys: `H` hint, `M` magnifier, `P` pause, `R` restart, `1`–`5` choose a scene.

## Layout

- `game/src/scenes.js` — the five scene painters and their difference lists
- `game/src/render.js` — markers, hint pulses, particles and score popups
- `game/src/game.js` — levels, timer, scoring, input and win/lose flow
- `game/src/audio.js` — WebAudio sound effects, synthesized in code
- `main.ts` — hands the game and screenshots in with a dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=0dq6epwb&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
