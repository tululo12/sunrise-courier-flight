# sunrise-courier-flight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tululo12/sunrise-courier-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tululo12/sunrise-courier-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Stormbreaker** — a cinematic mail flight out of a teal storm wall into
amber dawn. A huge crimson biplane in hero profile, scarf streaming and
mail satchel slung under the belly, bursts through lightning and rain
toward a molten sun, a glittering sea, shore towns with lit windows, mail
balloons, and the lighthouse waiting at the end of the route. Thread the
golden rings dead centre, scoop the floating airmail letters, and keep
clear of storm billows and sea stacks: deliver at least 8 letters to the
lighthouse before the 75-second dawn runs out.

## How to fly

- **Arrow keys / WASD** steer the plane (it banks as you climb and dive).
- **Mouse or touch drag** steers toward your pointer.
- **SHIFT** boosts — faster to the lighthouse, harder to thread a ring.
- **P** returns to the cover. **SPACE** starts, and flies again from an
  end screen.

Every ring threaded pays 200 (400 dead-centre) plus a growing combo, every
letter aboard is +100, and every lightning strike or sea-stack clip costs
one of your three hull hearts. Reach the lighthouse with 8 or more letters
for a time-and-hull bonus — arrive short, run out of dawn, or lose the
hull, and the storm keeps the mail.

## Screenshots

![cover](screenshots/1-cover.jpg)
![play](screenshots/2-play.jpg)
![victory](screenshots/3-victory.jpg)
![defeat](screenshots/4-defeat.jpg)

Pure canvas, no assets: the whole painterly world — storm wall, god rays,
volumetric clouds, hero biplane, rings, letters, lighthouse — is drawn in
code (`game/src/art.js`), with the flight model and route in
`game/src/main.js`. Deterministic scenes via
`?shot=cover|play|victory|defeat&seed=…`.
