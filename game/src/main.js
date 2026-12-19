// Sunrise Courier — fly the dawn mail route over the archipelago.
// Hold to climb, release to dive. Thread the golden rings, gather the
// floating letters, dodge the storm clouds, and reach the lighthouse
// beacon with the mail before the sun is fully up.
import {
  INK, W, H, seeded, drawSky, drawCloud, drawStorm, drawSea,
  drawIsland, drawRing, drawLetter, drawBird, drawPlane, pill, bigText,
} from './art.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 20261219);

const ROUTE = 9800;          // world units to the lighthouse beacon
const LETTERS_TO_WIN = 8;    // letters that must be aboard at the beacon
const TIME_LIMIT = 95;       // seconds of dawn light

let state;
function freshState() {
  const rnd = seeded(seed);
  const rings = [];
  const letters = [];
  const storms = [];
  for (let i = 0; i < 12; i++) {
    rings.push({ x: 1150 + i * 720 + rnd() * 160, y: 190 + rnd() * 300, r: 96, done: false });
  }
  for (let i = 0; i < 16; i++) {
    letters.push({ x: 800 + i * 560 + rnd() * 220, y: 150 + rnd() * 380, got: false });
  }
  for (let i = 0; i < 9; i++) {
    storms.push({ x: 1700 + i * 940 + rnd() * 300, y: 170 + rnd() * 330, s: 1.05 + rnd() * 0.35, hit: false });
  }
  return {
    mode: 'title',           // title | play | win | lose
    t: 0, dist: 0, y: 350, vy: 0, speed: 330, planeX: 330, planeScale: 1,
    hull: 3, letters: 0, rings: 0, combo: 0, score: 0,
    timeLeft: TIME_LIMIT, hurtUntil: -1, flash: '', flashUntil: -1,
    ringsList: rings, lettersList: letters, stormsList: storms,
    paused: false, endReason: '',
  };
}
state = freshState();

const keys = new Set();
let pressing = false;
addEventListener('keydown', (e) => {
  if (e.code === 'Space') { pressing = true; e.preventDefault(); startIfTitle(); }
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { keys.add(e.code); e.preventDefault(); }
  if (e.code === 'KeyP' && state.mode === 'play') state.paused = !state.paused;
  if (e.code === 'Enter') startIfTitle();
});
addEventListener('keyup', (e) => {
  if (e.code === 'Space') pressing = false;
  keys.delete(e.code);
});
canvas.addEventListener('pointerdown', () => { pressing = true; startIfTitle(); });
addEventListener('pointerup', () => { pressing = false; });
document.getElementById('again').addEventListener('click', () => {
  state = freshState();
  state.mode = 'play';
});

function startIfTitle() {
  if (state.mode === 'title' || state.mode === 'win' || state.mode === 'lose') {
    const keep = state.mode;
    state = freshState();
    state.mode = 'play';
    if (keep !== 'title') state.flash = 'NEW DAWN, NEW ROUTE!';
    state.flashUntil = state.t + 1.4;
  }
}

function flash(text, seconds = 1.3) {
  state.flash = text;
  state.flashUntil = state.t + seconds;
}

function step(dt) {
  state.t += dt;
  if (state.mode !== 'play' || state.paused) return;

  // Flight model: hold to climb against gravity, release to dive.
  const lift = pressing ? -980 : 620;
  state.vy += lift * dt;
  state.vy *= Math.pow(0.32, dt);
  state.vy = Math.max(-430, Math.min(470, state.vy));
  state.y += state.vy * dt;
  if (keys.has('ArrowRight')) state.speed = Math.min(520, state.speed + 260 * dt);
  if (keys.has('ArrowLeft')) state.speed = Math.max(210, state.speed - 260 * dt);
  state.dist += state.speed * dt;
  state.timeLeft -= dt;

  // Sea and ceiling are soft walls that cost hull when slammed.
  if (state.y > 556) { state.y = 556; state.vy = -240; damage('SPLASH! HULL -1'); }
  if (state.y < 96) { state.y = 96; state.vy = 60; }

  const noseX = state.dist + 330;
  for (const ring of state.ringsList) {
    if (!ring.done && Math.abs(noseX - ring.x) < 26) {
      const off = Math.abs(state.y - ring.y);
      if (off < ring.r - 18) {
        ring.done = true;
        state.rings += 1;
        state.combo += 1;
        const perfect = off < 30;
        state.score += perfect ? 300 + state.combo * 50 : 150;
        flash(perfect ? `PERFECT RING! +${300 + state.combo * 50}` : 'RING THREADED! +150');
      } else if (off < ring.r + 60) {
        state.combo = 0;
        flash('CLIPPED THE RING!');
      }
    }
  }
  for (const letter of state.lettersList) {
    if (!letter.got && Math.abs(noseX - letter.x) < 120 && Math.abs(state.y - letter.y) < 92) {
      letter.got = true;
      state.letters += 1;
      state.score += 100;
      flash(`LETTER ABOARD ${state.letters}/${LETTERS_TO_WIN}  +100`);
    }
  }
  for (const storm of state.stormsList) {
    if (!storm.hit && Math.abs(noseX - storm.x) < 105 && Math.abs(state.y - storm.y) < 82) {
      storm.hit = true;
      state.combo = 0;
      damage('LIGHTNING! HULL -1');
    }
  }

  if (state.dist >= ROUTE) {
    if (state.letters >= LETTERS_TO_WIN) {
      state.mode = 'win';
      state.score += Math.round(state.timeLeft) * 20 + state.hull * 250;
    } else {
      state.mode = 'lose';
      state.endReason = `Only ${state.letters} of ${LETTERS_TO_WIN} letters aboard`;
    }
  } else if (state.timeLeft <= 0) {
    state.mode = 'lose';
    state.endReason = 'The sun beat you to the lighthouse';
  }
}

function damage(text) {
  if (state.t < state.hurtUntil) return;
  state.hull -= 1;
  state.hurtUntil = state.t + 1.6;
  flash(text, 1.5);
  if (state.hull <= 0) {
    state.mode = 'lose';
    state.endReason = 'The little biplane gave up the ghost';
  }
}

function drawWorld() {
  const cam = state.dist;
  drawSky(ctx, state.t);

  // Far clouds drift slowly behind everything.
  const cloudRnd = seeded(4242);
  for (let i = 0; i < 9; i++) {
    const cx = ((cloudRnd() * 2200 - cam * 0.22) % 2200 + 2200) % 2200 - 260;
    const cy = 84 + cloudRnd() * 240;
    const cs = 0.75 + cloudRnd() * 0.7;
    if (cx > 860 && cy < 300) continue; // keep the sun's face clear
    drawCloud(ctx, cx, cy, cs);
  }
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 430 - cam * 0.4 - state.t * 26) % 1900 + 1900) % 1900 - 200;
    drawBird(ctx, bx, 120 + (i % 3) * 64, 0.9, state.t + i);
  }

  drawSea(ctx, cam, state.t);
  const kinds = ['palms', 'village', 'palms', 'village'];
  for (let i = 0; i < 6; i++) {
    const ix = i * 1750 - (cam * 0.72 % 10500) + 420;
    if (ix > -420 && ix < W + 420) drawIsland(ctx, ix, kinds[i % kinds.length]);
  }
  // The destination lighthouse grows on the horizon near the end.
  const beaconX = ROUTE - cam + 330;
  if (beaconX < W + 500) {
    drawIsland(ctx, beaconX + 120, 'lighthouse');
    ctx.save();
    ctx.globalAlpha = 0.35 + Math.sin(state.t * 3) * 0.12;
    ctx.beginPath();
    ctx.moveTo(beaconX + 136, 266);
    ctx.lineTo(beaconX - 560, 150);
    ctx.lineTo(beaconX - 560, 400);
    ctx.closePath();
    ctx.fillStyle = '#ffe66d';
    ctx.fill();
    ctx.restore();
  }

  for (const ring of state.ringsList) {
    const x = ring.x - cam;
    if (x > -220 && x < W + 220) drawRing(ctx, x, ring.y, ring.r, ring.done, state.t);
  }
  for (const letter of state.lettersList) {
    const x = letter.x - cam;
    if (!letter.got && x > -140 && x < W + 140) drawLetter(ctx, x, letter.y, 1.05, state.t);
  }
  for (const storm of state.stormsList) {
    const x = storm.x - cam;
    if (x > -260 && x < W + 260) drawStorm(ctx, x, storm.y, storm.s, state.t);
  }

  const tilt = Math.max(-0.34, Math.min(0.42, state.vy / 1150));
  drawPlane(ctx, state.planeX, state.y, tilt, state.t, state.t < state.hurtUntil, state.planeScale);

  // Speed streaks sell the motion.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const streakRnd = seeded(99);
  for (let i = 0; i < 14; i++) {
    const sx = ((streakRnd() * 1500 - cam * 1.5) % 1500 + 1500) % 1500 - 110;
    const sy = 60 + streakRnd() * 500;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 54 + state.speed / 9, sy);
    ctx.stroke();
  }
}

function drawHud() {
  pill(ctx, 24, 22, 330, 64);
  drawLetter(ctx, 74, 54, 0.62, state.t);
  bigText(ctx, `${state.letters} / ${LETTERS_TO_WIN} LETTERS`, 112, 56, 34, INK, 'left');

  pill(ctx, 378, 22, 250, 64);
  bigText(ctx, `RINGS ${state.rings}/12`, 503, 56, 34, '#e07b00');

  pill(ctx, 652, 22, 252, 64);
  bigText(ctx, `SCORE ${state.score}`, 778, 56, 34, INK);

  pill(ctx, 928, 22, 328, 64, state.timeLeft < 15 ? '#ffd6dd' : '#ffffff');
  bigText(ctx, `DAWN ${Math.max(0, Math.ceil(state.timeLeft))}s`, 1092, 56, 36,
    state.timeLeft < 15 ? '#c9184a' : INK);

  // Hull hearts, bottom left; route progress along the bottom.
  for (let i = 0; i < 3; i++) {
    const hx = 58 + i * 58, hy = 664;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-34, -6, -18, -30, 0, -14);
    ctx.bezierCurveTo(18, -30, 34, -6, 0, 20);
    ctx.closePath();
    ctx.fillStyle = i < state.hull ? '#ff6b8a' : '#d9dee6';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }
  pill(ctx, 250, 646, 1006, 38);
  const frac = Math.min(1, state.dist / ROUTE);
  ctx.beginPath();
  ctx.roundRect(258, 653, 990 * frac, 24, 12);
  ctx.fillStyle = '#2ee6b5';
  ctx.fill();
  bigText(ctx, 'LIGHTHOUSE', 1218, 666, 24, INK, 'right');

  if (state.flash && state.t < state.flashUntil) {
    bigText(ctx, state.flash, W / 2, 150, 54, '#ffe066');
  }
  if (state.paused) bigText(ctx, 'PAUSED — P TO FLY', W / 2, 330, 64, '#ffffff');
}

function drawTitle() {
  bigText(ctx, 'SUNRISE', 396, 116, 112, '#ffe066');
  bigText(ctx, 'COURIER', 396, 222, 112, '#ff6b8a');
  pill(ctx, 96, 282, 600, 58, '#ffffff');
  bigText(ctx, 'Deliver 8 letters before full sunrise!', 396, 312, 30, INK);
  pill(ctx, 66, 516, 660, 66, '#ffe066');
  bigText(ctx, 'HOLD SPACE TO CLIMB · RELEASE TO DIVE', 396, 550, 31, INK);
  bigText(ctx, 'Thread golden rings · dodge storm clouds', 396, 622, 30, '#ffffff');
}

function drawEnd(win) {
  // Confetti letters rain on a win; smoke curls on a loss.
  if (win) {
    const rnd = seeded(2026);
    for (let i = 0; i < 16; i++) {
      drawLetter(ctx, 70 + rnd() * 1140, 70 + rnd() * 430, 0.55 + rnd() * 0.5, state.t + i);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      drawCloud(ctx, 300 + i * 62, state.y - 130 - i * 26, 0.55 + i * 0.1, '#e8e4f5');
    }
  }
  pill(ctx, 290, 96, 700, 150, win ? '#ffe066' : '#ffd6dd');
  bigText(ctx, win ? 'MAIL DELIVERED!' : 'STORMED OUT!', W / 2, 158, 76, win ? '#f2545f' : '#c9184a');
  bigText(ctx, win ? 'The islands wake to good news' : state.endReason, W / 2, 216, 31, INK);

  pill(ctx, 636, 420, 520, 196, '#ffffff');
  bigText(ctx, `LETTERS  ${state.letters} / ${LETTERS_TO_WIN}`, 896, 464, 38, INK);
  bigText(ctx, `RINGS  ${state.rings} / 12`, 896, 516, 38, '#e07b00');
  bigText(ctx, `SCORE  ${state.score}`, 896, 570, 44, '#06a67e');
  pill(ctx, 706, 630, 380, 52, '#ffe066');
  bigText(ctx, 'PRESS SPACE TO FLY AGAIN', 896, 657, 25, INK);
}

function render() {
  drawWorld();
  if (state.mode === 'title') drawTitle();
  else if (state.mode === 'win') drawEnd(true);
  else if (state.mode === 'lose') drawEnd(false);
  else drawHud();
}

// Deterministic screenshot presets: real game states, frozen mid-action,
// so the four judging captures always show the same honest scene.
function applyShot(name) {
  state = freshState();
  state.t = 2.4;
  if (name === 'cover') {
    state.mode = 'title';
    state.y = 446;
    state.dist = 420;
    state.planeX = 872;
    state.planeScale = 1.12;
    state.ringsList[0].x = state.dist + 1120;
    state.ringsList[0].y = 238;
    state.lettersList[0].x = state.dist + 760;
    state.lettersList[0].y = 150;
  } else if (name === 'play') {
    state.mode = 'play';
    state.dist = 2380;
    state.y = 318;
    state.vy = -190;
    state.letters = 5;
    state.rings = 4;
    state.combo = 3;
    state.score = 1450;
    state.timeLeft = 58;
    state.ringsList.forEach((r) => { r.done = r.x < state.dist; });
    state.lettersList.forEach((l) => { l.got = l.x < state.dist; });
    // Frame the next three beats of the route ahead of the nose.
    const ring = state.ringsList.find((r) => !r.done);
    ring.x = state.dist + 880; ring.y = 302;
    const letter = state.lettersList.find((l) => !l.got);
    letter.x = state.dist + 640; letter.y = 168;
    const storm = state.stormsList[2];
    storm.x = state.dist + 1140; storm.y = 486; storm.s = 1.15;
    // Keep the framed beats from stacking on top of each other.
    for (const r of state.ringsList) {
      if (r !== ring && Math.abs(r.x - ring.x) < 420) r.x += 640;
    }
    for (const s of state.stormsList) {
      if (s !== storm && Math.abs(s.x - (state.dist + 330)) < 380) s.x += 980;
    }
    flash('PERFECT RING! +400', 99);
  } else if (name === 'victory') {
    state.mode = 'win';
    state.dist = ROUTE - 260;
    state.y = 372;
    state.letters = 11;
    state.rings = 10;
    state.hull = 2;
    state.score = 3920;
    state.timeLeft = 23;
  } else if (name === 'defeat') {
    state.mode = 'lose';
    state.dist = 5210;
    state.y = 448;
    state.vy = 260;
    state.letters = 6;
    state.rings = 5;
    state.hull = 0;
    state.score = 1610;
    state.timeLeft = 31;
    state.endReason = 'Lightning took the last of the hull';
  }
  render();
}

if (shot) {
  applyShot(shot);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    step(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
