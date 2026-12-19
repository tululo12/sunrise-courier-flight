# sunrise-courier-flight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tululo12/sunrise-courier-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tululo12/sunrise-courier-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Sunrise Courier** — a dawn mail flight over a waking archipelago. You pilot
a huge red biplane with a satchel of letters, a streaming scarf and one job:
deliver at least 8 letters to the giant candy-striped lighthouse before the
sun is fully up. The goal lighthouse stays in sight on the horizon the whole
route, growing as you close in. Thread the golden rings for combo points,
scoop up the floating letters, and keep clear of the angry lightning storm
clouds that patrol the route — past a living harbour town of colourful
houses, a clock tower, bunting, sailboats and a fleet of mail balloons.

## How to fly

- **Hold SPACE** (or press and hold the mouse / touch) to climb.
- **Release** to dive — gravity is always pulling the little biplane down.
- **Left / right arrows** trim your speed: fast for the dawn deadline,
  slow for a careful line through a ring.
- **P** pauses. **Fly again** (or SPACE on an end screen) starts a new route.

The loop is action, challenge, reward: every ring threaded dead-centre pays
a perfect bonus and grows your combo, every letter aboard is +100, and every
storm cloud or sea splash costs one of your three hull hearts. Reach the
lighthouse with 8 or more letters before the 95-second dawn runs out and the
islands wake to good news; lose the hull, run out of light, or arrive light
on mail and the route is stormed out.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/dossier.json` with the kit's vendored library. To play,
serve the `game/` folder with any static server and open it in a browser:

```sh
python3 -m http.server --directory game 8000
# then open http://127.0.0.1:8000/
```

Everything is hand-drawn on one canvas — no image assets, no dependencies.
`game/src/art.js` paints the dawn, the archipelago and the biplane;
`game/src/main.js` flies it. The four captures in `screenshots/` are the
title, a mid-route ring threading, the delivery, and a stormed-out ending,
each frozen from the real game with `?shot=cover|play|victory|defeat`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
