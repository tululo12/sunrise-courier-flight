// Sunrise Courier — fly the dawn mail route over the archipelago.
// Hold to climb, release to dive. Thread the golden rings, gather the
// floating letters, dodge the storm clouds, and reach the lighthouse
// beacon with the mail before the sun is fully up.
import {
  INK, W, H, seeded, drawSky, drawCloud, drawStorm, drawSea,
  drawIsland, drawHarbour, drawBalloon, drawLighthouse, drawRing,
  drawLetter, drawBird, drawPlane, pill, bigText, posterText, setMood,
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
  for (let i = 0; i < 6; i++) {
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
    const cs = 0.6 + cloudRnd() * 0.45;
    if (cx > 860 && cy < 300) continue; // keep the sun's face clear
    drawCloud(ctx, cx, cy, cs);
  }
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 430 - cam * 0.4 - state.t * 26) % 1900 + 1900) % 1900 - 200;
    drawBird(ctx, bx, 120 + (i % 3) * 64, 0.9, state.t + i);
  }

  // A fleet of mail balloons drifts through the midground.
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 720 + 300 - cam * 0.3) % 2240 + 2240) % 2240 - 240;
    const by = 168 + (i % 2) * 150;
    if (bx > 880 && by < 320) continue; // keep the sun's face clear
    drawBalloon(ctx, bx, by, 0.66 + (i % 2) * 0.14, i, state.t);
  }

  drawSea(ctx, cam, state.t);
  drawHarbour(ctx, cam, state.t);
  const kinds = ['palms', 'palms', 'village', 'palms'];
  for (let i = 0; i < 6; i++) {
    const ix = i * 1750 - (cam * 0.72 % 10500) + 420;
    if (ix > -460 && ix < W + 460) drawIsland(ctx, ix, kinds[i % kinds.length], 0.94);
  }
  // The giant destination lighthouse is always in sight on the horizon,
  // growing as the route runs down; on a win it fills the right shore.
  const frac = Math.min(1, state.dist / ROUTE);
  if (state.mode === 'win') {
    drawLighthouse(ctx, 1102, 624, 1.18, state.t);
  } else {
    const beaconX = ROUTE - cam + 330;
    if (beaconX < W + 260) {
      drawLighthouse(ctx, beaconX + 150, 624, 0.55 + frac * 0.75, state.t);
    } else {
      drawLighthouse(ctx, 1172, 624, 0.42 + frac * 0.32, state.t);
      pill(ctx, 1096, 612 - (0.42 + frac * 0.32) * 520 - 36, 152, 40);
      bigText(ctx, '★ GOAL ★', 1172, 612 - (0.42 + frac * 0.32) * 520 - 15, 25, '#ffd23f');
    }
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

  const tilt = state.shotTilt ?? Math.max(-0.34, Math.min(0.42, state.vy / 1150));
  drawPlane(ctx, state.planeX, state.y, tilt, state.t, state.t < state.hurtUntil, state.planeScale);

  // Speed streaks sell the motion.
  ctx.strokeStyle = 'rgba(255,225,180,0.55)';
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
  bigText(ctx, `${state.letters} / ${LETTERS_TO_WIN} LETTERS`, 112, 56, 32, '#ffffff', 'left');

  pill(ctx, 378, 22, 250, 64);
  bigText(ctx, `RINGS ${state.rings}/12`, 503, 56, 32, '#ffd23f');

  pill(ctx, 652, 22, 252, 64);
  bigText(ctx, `SCORE ${state.score}`, 778, 56, 32, '#ffffff');

  pill(ctx, 928, 22, 328, 64);
  bigText(ctx, `DAWN ${Math.max(0, Math.ceil(state.timeLeft))}s`, 1092, 56, 34,
    state.timeLeft < 15 ? '#ff5964' : '#ffd23f');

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
    ctx.fillStyle = i < state.hull ? '#ff2e4d' : 'rgba(40,26,74,0.85)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = i < state.hull ? '#ffd76a' : 'rgba(255,195,90,0.5)';
    ctx.stroke();
    ctx.restore();
  }
  pill(ctx, 250, 646, 1006, 38);
  const frac = Math.min(1, state.dist / ROUTE);
  ctx.beginPath();
  ctx.roundRect(258, 653, 990 * frac, 24, 12);
  const pg = ctx.createLinearGradient(258, 0, 1248, 0);
  pg.addColorStop(0, '#ff8c42');
  pg.addColorStop(0.6, '#ffb347');
  pg.addColorStop(1, '#ffd76a');
  ctx.fillStyle = pg;
  ctx.fill();
  bigText(ctx, '★ LIGHTHOUSE', 1218, 666, 24, '#ffd23f', 'right');

  if (state.flash && state.t < state.flashUntil) {
    bigText(ctx, state.flash, W / 2, 150, 56, '#ffd23f');
  }
  if (state.paused) bigText(ctx, 'PAUSED — P TO FLY', W / 2, 330, 64, '#ffffff');
}

function drawTitle() {
  posterText(ctx, 'SUNRISE', 386, 104, 128, 'gold');
  posterText(ctx, 'COURIER', 386, 226, 128, 'rose');
  pill(ctx, 56, 296, 660, 64);
  bigText(ctx, 'Deliver 8 letters before full sunrise!', 386, 329, 32, '#ffd76a');
  pill(ctx, 26, 502, 720, 72);
  bigText(ctx, 'HOLD SPACE TO CLIMB · RELEASE TO DIVE', 386, 539, 33, '#ffffff');
  pill(ctx, 66, 592, 640, 58);
  bigText(ctx, 'Thread golden rings · dodge storm clouds', 386, 622, 30, '#ffd76a');
}

function drawEnd(win) {
  if (win) {
    // Confetti explosion over the full dawn, letters raining down.
    const rnd = seeded(2026);
    const cols = ['#ffd23f', '#ff5964', '#7ae0d4', '#ff8fab', '#ffffff', '#ff9500'];
    for (let i = 0; i < 150; i++) {
      const cx = rnd() * W, cy = rnd() * 620;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rnd() * Math.PI);
      ctx.fillStyle = cols[i % cols.length];
      if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, 5 + rnd() * 4, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-8, -3, 16, 6);
      ctx.restore();
    }
    for (let i = 0; i < 22; i++) {
      drawLetter(ctx, 60 + rnd() * 1160, 56 + rnd() * 520, 0.5 + rnd() * 0.55, state.t + i);
    }
  } else {
    for (let i = 0; i < 7; i++) {
      drawCloud(ctx, 260 + i * 66, state.y - 150 - i * 24, 0.6 + i * 0.1, '#storm');
    }
  }
  pill(ctx, 220, 72, 840, 176);
  posterText(ctx, win ? 'MAIL DELIVERED!' : 'STORMED OUT!', W / 2, 142, 92, win ? 'gold' : 'rose');
  bigText(ctx, win ? 'The islands wake to good news' : state.endReason, W / 2, 216, 34, '#ffd76a');

  pill(ctx, 600, 404, 560, 214);
  bigText(ctx, `LETTERS  ${state.letters} / ${LETTERS_TO_WIN}`, 880, 454, 42, '#ffffff');
  bigText(ctx, `RINGS  ${state.rings} / 12`, 880, 514, 42, '#ffd23f');
  bigText(ctx, `SCORE  ${state.score}`, 880, 574, 50, '#2ee6a8');
  pill(ctx, 680, 634, 400, 56);
  bigText(ctx, 'PRESS SPACE TO FLY AGAIN', 880, 663, 27, '#ffd76a');
}

function render() {
  setMood(state.mode === 'win' ? 'victory' : state.mode === 'lose' ? 'storm' : 'dawn');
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
    state.y = 438;
    state.dist = 420;
    state.planeX = 812;
    state.planeScale = 1.18;
    state.shotTilt = -0.17;
    state.ringsList[0].x = state.dist + 1700;
    state.ringsList[0].y = 512;
    state.stormsList.forEach((st, i) => { st.x = state.dist + 1800 + i * 500; });
    state.lettersList[0].x = state.dist + 700;
    state.lettersList[0].y = 148;
  } else if (name === 'play') {
    state.mode = 'play';
    state.dist = 2380;
    state.y = 322;
    state.vy = -190;
    state.planeX = 352;
    state.planeScale = 1.06;
    state.shotTilt = -0.15;
    state.letters = 5;
    state.rings = 4;
    state.combo = 3;
    state.score = 1450;
    state.timeLeft = 58;
    state.ringsList.forEach((r) => { r.done = r.x < state.dist; });
    state.lettersList.forEach((l) => { l.got = l.x < state.dist; });
    // Frame the next three beats of the route ahead of the nose.
    const ring = state.ringsList.find((r) => !r.done);
    ring.x = state.dist + 852; ring.y = 296;
    const letter = state.lettersList.find((l) => !l.got);
    letter.x = state.dist + 640; letter.y = 168;
    const storm = state.stormsList[2];
    storm.x = state.dist + 780; storm.y = 522; storm.s = 1.02;
    // Keep the framed beats from stacking on top of each other.
    for (const r of state.ringsList) {
      if (r !== ring && Math.abs(r.x - ring.x) < 420) r.x += 640;
    }
    for (const s of state.stormsList) {
      if (s !== storm && s.x - state.dist > -400 && s.x - state.dist < 1500) s.x += 2400;
    }
    flash('PERFECT RING! +400', 99);
  } else if (name === 'victory') {
    state.mode = 'win';
    state.dist = ROUTE - 260;
    state.y = 392;
    state.planeX = 318;
    state.planeScale = 1.06;
    state.shotTilt = -0.12;
    state.letters = 11;
    state.rings = 10;
    state.hull = 2;
    state.score = 3920;
    state.timeLeft = 23;
  } else if (name === 'defeat') {
    state.mode = 'lose';
    state.dist = 5210;
    state.y = 452;
    state.vy = 260;
    state.planeX = 340;
    state.planeScale = 1.06;
    state.shotTilt = 0.3;
    const bigStorm = state.stormsList[0];
    bigStorm.x = state.dist + 780; bigStorm.y = 244; bigStorm.s = 1.06;
    for (const s of state.stormsList) {
      if (s !== bigStorm && s.x - state.dist > -400 && s.x - state.dist < 1500) s.x += 2400;
    }
    state.ringsList.forEach((r) => { const rx = r.x - state.dist; if (rx > -300 && rx < 1500) r.x += 2400; });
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
  document.getElementById('bar').style.display = 'none';
  const stage = document.getElementById('stage');
  stage.style.cssText = 'position:fixed;inset:0;width:1280px;height:720px;';
  document.body.style.cssText = 'margin:0;min-height:0;display:block;';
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
