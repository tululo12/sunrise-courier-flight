// DAWN RUNNER v3 — chase-cam flight. You sit behind the wings of the mail
// biplane as it races the sunrise: steer through golden rings rushing at
// the camera, scoop floating letters, dodge storm billows, and reach the
// lighthouse with 8 letters before the dawn timer runs out.
//
// Controls: arrows / WASD steer, mouse or touch drag steers too,
// SHIFT boosts, P pauses, SPACE starts / restarts.

import {
  W, H, HORIZON, SUN, rng, drawSky, drawMountains, drawSea, drawCloud,
  drawIslandTown, drawLighthouse, drawRing, drawLetter, drawStorm,
  drawBalloon, drawBirds, drawPlane, vignette, pill, bigTitle,
} from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = parseInt(params.get('seed') || '20261220', 10);

const ROUTE = 2600;          // distance units to the lighthouse
const TIME_LIMIT = 80;       // seconds of dawn left
const LETTERS_NEEDED = 8;

let state = 'cover';         // cover | play | victory | defeat
let t = 0, last = performance.now();
let plane, objs, score, combo, hearts, letters, ringsHit, ringsTotal;
let dist, timeLeft, popup, shake, hurtFlash, paused, endReason;
const keys = {};
let pointer = null;

function buildRoute(seed) {
  const r = rng(seed);
  const list = [];
  let z = 260;
  ringsTotal = 0;
  while (z < ROUTE - 260) {
    const roll = r();
    if (roll < 0.46) {
      list.push({ kind: 'ring', z, x: (r() * 2 - 1) * 0.72, y: (r() * 2 - 1) * 0.62, done: false });
      ringsTotal++;
      if (r() < 0.55) list.push({ kind: 'letter', z: z + 90, x: (r() * 2 - 1) * 0.8, y: (r() * 2 - 1) * 0.7, done: false });
    } else if (roll < 0.72) {
      list.push({ kind: 'letter', z, x: (r() * 2 - 1) * 0.82, y: (r() * 2 - 1) * 0.7, done: false });
      list.push({ kind: 'letter', z: z + 70, x: (r() * 2 - 1) * 0.82, y: (r() * 2 - 1) * 0.7, done: false });
    } else if (roll < 0.9) {
      list.push({ kind: 'storm', z, x: (r() * 2 - 1) * 0.85, y: (r() * 2 - 1) * 0.55, done: false });
    } else {
      list.push({ kind: 'balloon', z, x: (r() < .5 ? -1 : 1) * (0.75 + r() * 0.5), y: -0.25 - r() * 0.5, hue: (r() * 3) | 0, done: false });
    }
    z += 150 + r() * 130;
  }
  return list;
}

function reset(seed = SEED) {
  plane = { x: 0, y: 0.05, vx: 0, vy: 0, bank: 0 };
  objs = buildRoute(seed);
  score = 0; combo = 0; hearts = 3; letters = 0; ringsHit = 0;
  dist = 0; timeLeft = TIME_LIMIT; popup = null; shake = 0; hurtFlash = 0;
  paused = false; endReason = '';
}
reset();

// projection: world (x,y in -1..1, z ahead) -> screen. Camera sits behind
// and above the plane; the vanishing point leans toward the sun/lighthouse.
function project(x, y, z) {
  const k = 340 / Math.max(24, z);
  return {
    sx: W / 2 + (x - plane.x * 0.55) * 560 * k + 60 * k,
    sy: HORIZON - 66 + (y - plane.y * 0.5) * 330 * k,
    k,
  };
}
const planeScreen = () => ({ x: W / 2 + plane.x * 300, y: 468 + plane.y * 150 });

function say(text, color = '#ffd94d') { popup = { text, color, at: t }; }

function update(dt) {
  if (state !== 'play' || paused) return;
  const boost = (keys.ShiftLeft || keys.ShiftRight) ? 1.55 : 1;
  const speed = 46 * boost;
  dist += speed * dt;
  timeLeft -= dt;

  // steering: keys accelerate, pointer pulls toward its position
  const ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  const ay = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  plane.vx += ax * 3.4 * dt; plane.vy += ay * 3.0 * dt;
  if (pointer) {
    plane.vx += ((pointer.x - W / 2) / 420 - plane.x) * 4.2 * dt;
    plane.vy += ((pointer.y - 468) / 260 - plane.y) * 4.2 * dt;
  }
  plane.vx *= Math.pow(0.12, dt); plane.vy *= Math.pow(0.12, dt);
  plane.x = Math.max(-1.05, Math.min(1.05, plane.x + plane.vx * dt));
  plane.y = Math.max(-0.95, Math.min(0.95, plane.y + plane.vy * dt));
  plane.bank += ((Math.max(-1, Math.min(1, plane.vx * 1.6))) - plane.bank) * Math.min(1, dt * 6);
  shake = Math.max(0, shake - dt * 2.2);
  hurtFlash = Math.max(0, hurtFlash - dt * 2.4);

  for (const o of objs) {
    if (o.done) continue;
    const dz = o.z - dist;
    if (dz < -30) { o.done = true; if (o.kind === 'ring') combo = 0; continue; }
    if (dz > 14) continue;
    const dx = o.x - plane.x, dy = o.y - plane.y;
    const d = Math.hypot(dx, dy);
    if (o.kind === 'ring') {
      o.done = true;
      if (d < 0.34) {
        combo++; ringsHit++;
        const perfect = d < 0.13;
        const pts = (perfect ? 400 : 200) + (combo - 1) * 50;
        score += pts;
        say(perfect ? `PERFECT RING! +${pts}` : `RING! +${pts}`, perfect ? '#ffe98a' : '#ffd94d');
      } else { combo = 0; say('RING MISSED', '#ff9db0'); }
    } else if (o.kind === 'letter') {
      if (d < 0.42) { o.done = true; letters++; score += 100; say(`LETTER ABOARD ${letters}/${LETTERS_NEEDED}  +100`, '#b8f0c8'); }
      else if (dz < -6) o.done = true;
    } else if (o.kind === 'storm') {
      if (d < 0.52) {
        o.done = true; hearts--; combo = 0; shake = 1; hurtFlash = 1;
        say('STORM HIT! HULL -1', '#ff7a8a');
        if (hearts <= 0) endRun(false, 'The storm tore the mail plane apart.');
      } else if (dz < -6) { o.done = true; score += 50; }
    } else if (dz < -6) o.done = true;
  }

  if (dist >= ROUTE) {
    if (letters >= LETTERS_NEEDED) {
      score += Math.round(timeLeft) * 20 + hearts * 250;
      endRun(true, '');
    } else endRun(false, `Only ${letters} of ${LETTERS_NEEDED} letters aboard at the lighthouse.`);
  } else if (timeLeft <= 0) {
    endRun(false, 'Full sunrise — the dawn route closed.');
  }
}

function endRun(won, reason) {
  state = won ? 'victory' : 'defeat';
  endReason = reason;
}

// ---------- scene ----------
function drawWorld(mood = 0, hideGoal = false) {
  const par = plane ? plane.x * 26 : 0;
  drawSky(ctx, t, mood);
  drawMountains(ctx, par);
  drawSea(ctx, t);
  // island towns receding left and right (parallax life below)
  const townZ = [420, 1150, 1900];
  townZ.forEach((tz, i) => {
    const dz = ((tz - dist) % ROUTE + ROUTE) % ROUTE;
    if (dz < 60 || dz > 2100) return;
    const side = i % 2 ? 1 : -1;
    const p = project(side * 1.9, 0.92, dz);
    if (p.sy > HORIZON - 6) drawIslandTown(ctx, p.sx, Math.min(p.sy, H + 40), Math.max(0.14, p.k * 0.9), 5 + i * 17);
  });
  // lighthouse goal grows on the horizon as you close in
  const remain = Math.max(0, ROUTE - dist);
  const ls = 0.34 + Math.pow(1 - remain / ROUTE, 2.2) * 1.5;
  if (!hideGoal) drawLighthouse(ctx, SUN.x - 6 - par * 0.4, HORIZON + 26, ls, t, true);
  // ambient cloud layers at several depths
  const clouds = [[150, 150, 92, .8], [430, 96, 66, .65], [1080, 130, 104, .85],
    [700, 180, 52, .5], [240, 300, 120, .5], [1160, 320, 130, .5], [620, 70, 52, .6]];
  clouds.forEach(([cx, cy, cs, ca], i) => {
    const drift = ((cx - t * (4 + i * 1.6) - par * (0.4 + i * 0.12)) % (W + 420) + W + 420) % (W + 420) - 210;
    drawCloud(ctx, drift, cy, cs, mood, ca);
  });
  drawBirds(ctx, t, 9, 12);
}

function drawObjects() {
  const visible = objs
    .filter(o => !o.done && o.z - dist > -40 && o.z - dist < 1500)
    .sort((a, b) => b.z - a.z);
  for (const o of visible) {
    const dz = o.z - dist;
    const p = project(o.x, o.y, Math.max(26, dz));
    if (p.sx < -420 || p.sx > W + 420 || p.sy < -420 || p.sy > H + 420) continue;
    if (o.kind === 'ring') drawRing(ctx, p.sx, p.sy, Math.max(8, 150 * p.k), t, dz < 320);
    else if (o.kind === 'letter') drawLetter(ctx, p.sx, p.sy, Math.max(0.12, 1.5 * p.k), Math.sin(t * 2 + o.z) * 0.22, t);
    else if (o.kind === 'storm') drawStorm(ctx, p.sx, p.sy, Math.max(0.14, 1.65 * p.k), t, (Math.sin(t * 9 + o.z) > 0.86) ? 1 : 0);
    else if (o.kind === 'balloon') drawBalloon(ctx, p.sx, p.sy, Math.max(0.12, 1.25 * p.k), o.hue, t);
  }
}

function drawHUD() {
  pill(ctx, 26, 22, 252, 46, `✉  ${letters} / ${LETTERS_NEEDED} LETTERS`, { size: 20 });
  pill(ctx, 294, 22, 196, 46, `◎ RINGS ${ringsHit}/${ringsTotal}`, { size: 20 });
  pill(ctx, 506, 22, 220, 46, `SCORE ${score}`, { size: 20 });
  const urgent = timeLeft < 15;
  pill(ctx, 1046, 22, 208, 46, `☀ DAWN ${Math.max(0, Math.ceil(timeLeft))}s`,
    { size: 20, color: urgent ? '#ff9db0' : '#ffd94d', stroke: urgent ? '#ff7a8a' : 'rgba(255,201,77,0.85)' });
  // hearts
  ctx.font = '30px Georgia'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < hearts ? '#ff4a5e' : 'rgba(255,255,255,0.22)';
    ctx.fillText('♥', 30 + i * 40, 104);
  }
  // route progress to the lighthouse
  const bw = 760, bx = (W - bw) / 2, by = H - 44;
  ctx.fillStyle = 'rgba(16,10,38,0.72)';
  ctx.strokeStyle = 'rgba(255,201,77,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, 26, 13); ctx.fill(); ctx.stroke();
  const frac = Math.min(1, dist / ROUTE);
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, '#f08a1d'); g.addColorStop(1, '#ffd94d');
  ctx.fillStyle = g;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(bx + 3, by + 3, (bw - 6) * frac, 20, 10); ctx.fill(); }
  ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'right'; ctx.fillText('★ LIGHTHOUSE', bx + bw - 12, by + 14);
  ctx.textAlign = 'left'; ctx.fillText('✈', bx + 12 + (bw - 40) * frac, by + 14);
  if (popup && t - popup.at < 1.5) {
    const a = 1 - Math.max(0, (t - popup.at - 1.0) / 0.5);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '900 44px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 9; ctx.strokeStyle = '#1c0f33'; ctx.lineJoin = 'round';
    const yy = 128 - (t - popup.at) * 16;
    ctx.strokeText(popup.text, W / 2, yy);
    ctx.fillStyle = popup.color; ctx.fillText(popup.text, W / 2, yy);
    ctx.restore();
  }
  if (paused) pill(ctx, W / 2 - 130, H / 2 - 30, 260, 60, 'PAUSED — P', { size: 26 });
}

function drawCover() {
  drawWorld(0);
  // a giant ring dead ahead, plane banking through its lower arc
  drawRing(ctx, 852, 330, 196, t, true);
  drawLetter(ctx, 640, 196, 0.9, -0.16, t);
  drawLetter(ctx, 1096, 150, 0.62, 0.2, t);
  drawBalloon(ctx, 118, 300, 0.85, 1, t);
  drawStorm(ctx, 1196, 120, 0.62, t, 0);
  drawPlane(ctx, 590, 500, 0.98, 0.38, t);
  vignette(ctx, 0.34);
  bigTitle(ctx, ['DAWN', 'RUNNER'], 56, 148, 118);
  pill(ctx, 56, 318, 540, 52, 'Deliver 8 letters before full sunrise!', { size: 24, color: '#ffd94d' });
  pill(ctx, 56, 624, 640, 50, 'STEER  ← ↑ ↓ →  ·  SHIFT BOOST  ·  SPACE TO FLY', { size: 21 });
  pill(ctx, 56, 562, 470, 46, 'Thread golden rings · dodge storm clouds', { size: 20 });
}

function drawPlay() {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - .5) * 16 * shake, (Math.random() - .5) * 12 * shake);
  drawWorld(0);
  drawObjects();
  const ps = planeScreen();
  drawPlane(ctx, ps.x, ps.y, 0.94, plane.bank, t, { hurt: hurtFlash });
  ctx.restore();
  vignette(ctx, 0.36);
  drawHUD();
}

function drawEnd(won) {
  drawWorld(won ? 0 : 1, won);
  if (won) {
    drawLighthouse(ctx, 980, 560, 1.55, t, true);
    const r = rng(2026);
    for (let i = 0; i < 16; i++)
      drawLetter(ctx, 120 + r() * 1040, 90 + r() * 380, 0.4 + r() * 0.55, (r() - .5) * 0.9, t + i);
    drawRing(ctx, 330, 250, 120, t, true);
    drawPlane(ctx, 470, 500, 0.8, -0.3, t);
    vignette(ctx, 0.3);
    bigTitle(ctx, ['DAWN', 'DELIVERED!'], 64, 140, 96);
    pill(ctx, 64, 330, 520, 54, `✉ ${letters} letters  ·  ◎ ${ringsHit} rings  ·  ♥ ${hearts}`, { size: 24 });
    pill(ctx, 64, 402, 380, 60, `SCORE ${score}`, { size: 32, color: '#ffd94d' });
    pill(ctx, 64, 624, 460, 50, 'SPACE — FLY THE DAWN AGAIN', { size: 22 });
  } else {
    drawStorm(ctx, 1010, 210, 1.5, t, 1);
    drawStorm(ctx, 240, 150, 1.05, t, 0);
    drawPlane(ctx, 560, 520, 0.84, -0.85, t, { smoke: 1 });
    vignette(ctx, 0.45);
    bigTitle(ctx, ['DOWN IN', 'THE STORM'], 64, 140, 96);
    pill(ctx, 64, 330, 640, 52, endReason || 'The dawn route beat you this time.', { size: 21, color: '#ffb3c0' });
    pill(ctx, 64, 400, 520, 54, `✉ ${letters}/${LETTERS_NEEDED} letters  ·  SCORE ${score}`, { size: 24 });
    pill(ctx, 64, 624, 420, 50, 'SPACE — TRY AGAIN AT DAWN', { size: 22 });
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  update(dt);
  if (state === 'cover') drawCover();
  else if (state === 'play') drawPlay();
  else drawEnd(state === 'victory');
  requestAnimationFrame(frame);
}

// deterministic screenshot compositions (?shot=cover|play|victory|defeat)
function setupShot(kind) {
  reset(SEED);
  t = 3.7;
  if (kind === 'cover') { state = 'cover'; dist = 300; }
  else if (kind === 'play') {
    state = 'play';
    dist = 1180; letters = 5; ringsHit = 4; score = 1450; hearts = 3;
    timeLeft = 58; plane.x = 0.08; plane.y = -0.02; plane.bank = 0.38;
    // compose the moment: a ring dead ahead about to be threaded, a letter
    // above it, a storm near-miss to starboard, balloon to port
    objs = [
      { kind: 'balloon', z: dist + 620, x: -1.35, y: -0.55, hue: 0, done: false },
      { kind: 'ring', z: dist + 430, x: 0.55, y: -0.28, done: false },
      { kind: 'letter', z: dist + 340, x: -0.4, y: -0.55, done: false },
      { kind: 'storm', z: dist + 330, x: 0.82, y: 0.3, done: false },
      { kind: 'ring', z: dist + 190, x: 0.1, y: -0.04, done: false },
      { kind: 'letter', z: dist + 720, x: 0.2, y: -0.4, done: false },
    ];
    ringsTotal = 12;
    say('PERFECT RING! +400', '#ffe98a');
  } else if (kind === 'victory') {
    state = 'victory'; dist = ROUTE; letters = 11; ringsHit = 9; hearts = 2; score = 3260;
  } else if (kind === 'defeat') {
    state = 'defeat'; dist = 1500; letters = 5; ringsHit = 4; hearts = 0; score = 1180;
    endReason = 'The storm tore the mail plane apart.';
  }
  const render = () => {
    if (state === 'cover') drawCover();
    else if (state === 'play') drawPlay();
    else drawEnd(state === 'victory');
  };
  render();
  window.__shotReady = true;
}

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyP' && state === 'play') paused = !paused;
  if (e.code === 'Space' || e.code === 'Enter') {
    if (state === 'cover') { reset(); state = 'play'; }
    else if (state === 'victory' || state === 'defeat') { reset((Math.random() * 1e9) | 0); state = 'play'; }
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const src = e.touches ? e.touches[0] : e;
  return { x: (src.clientX - r.left) / r.width * W, y: (src.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointerdown', e => {
  pointer = toGame(e);
  if (state !== 'play') { reset(state === 'cover' ? SEED : (Math.random() * 1e9) | 0); state = 'play'; }
});
canvas.addEventListener('pointermove', e => { if (pointer) pointer = toGame(e); });
addEventListener('pointerup', () => { pointer = null; });

if (SHOT) setupShot(SHOT);
else requestAnimationFrame(frame);
