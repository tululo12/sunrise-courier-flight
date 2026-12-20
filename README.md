# sunrise-courier-flight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tululo12/sunrise-courier-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tululo12/sunrise-courier-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Dawn Runner** — a chase-cam mail flight into the sunrise. You sit behind
the wings of a huge red biplane, scarf streaming, mail satchel aboard, with
one job: deliver at least 8 letters to the lighthouse before full sunrise.
Golden rings rush at the camera out of a molten dawn sky; thread them dead
centre for perfect bonuses, scoop the floating airmail letters, and keep
clear of the lightning storm billows patrolling the route — over a glittering
sea, island towns strung with lit windows, mail balloons and birds, with the
goal lighthouse growing on the horizon the whole way.

## How to fly

- **Arrow keys / WASD** steer the plane (it banks as you turn).
- **Mouse or touch drag** steers toward your pointer.
- **SHIFT** boosts — faster to the lighthouse, harder to thread a ring.
- **P** pauses. **SPACE** starts, and flies again from an end screen.

Every ring threaded pays 200 (400 dead-centre) plus a growing combo, every
letter aboard is +100, and every storm hit costs one of your three hull
hearts. Reach the lighthouse with 8 or more letters inside the 80-second
dawn for a time-and-hull bonus — arrive short, run out of dawn, or lose the
hull, and the route beats you.

## Screenshots

![cover](screenshots/1-cover.jpg)
![play](screenshots/2-play.jpg)
![victory](screenshots/3-victory.jpg)
![defeat](screenshots/4-defeat.jpg)

Pure canvas, no assets: the whole painterly world — layered dawn sky, sun
glitter path, volumetric clouds, hero plane, rings, storms, lighthouse — is
drawn in code (`game/src/art.js`), with the flight model and route in
`game/src/main.js`. Deterministic scenes via `?shot=cover|play|victory|defeat&seed=…`.
