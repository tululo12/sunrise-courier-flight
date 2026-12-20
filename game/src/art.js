// Dawn Runner v3 — painterly chase-cam art. Every shape is drawn fresh in
// canvas: layered dawn sky, glittering sea, volumetric clouds, a hero plane
// seen from behind-above, rings rushing at the camera, storm billows and the
// lighthouse goal. No images, no assets.

export const W = 1280, H = 720, HORIZON = 452;
export const SUN = { x: 892, y: 414 };

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function drawSky(ctx, t, mood = 0) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, HORIZON + 30, mood > .5
    ? [[0, '#1e1838'], [.45, '#472a5e'], [.78, '#8a4060'], [1, '#c96a45']]
    : [[0, '#241a5e'], [.34, '#5b2a7d'], [.58, '#b23a6e'], [.8, '#f06a3b'], [1, '#ffb347']]);
  ctx.fillRect(0, 0, W, HORIZON + 30);
  const r = rng(777);
  for (let i = 0; i < 130; i++) {
    const x = r() * W, y = r() * 250, a = (1 - y / 260) * (0.35 + 0.65 * r());
    ctx.globalAlpha = a * (mood > .5 ? 0.5 : 0.85);
    ctx.fillStyle = '#fff6e0';
    const sz = r() < .12 ? 2.4 : 1.4;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.globalAlpha = 1;
  const pulse = 1 + Math.sin(t * 0.7) * 0.012;
  const halo = ctx.createRadialGradient(SUN.x, SUN.y, 10, SUN.x, SUN.y, 460 * pulse);
  halo.addColorStop(0, 'rgba(255,214,120,0.85)');
  halo.addColorStop(0.28, 'rgba(255,150,70,0.42)');
  halo.addColorStop(0.62, 'rgba(240,90,90,0.14)');
  halo.addColorStop(1, 'rgba(240,90,90,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, HORIZON + 40);
  ctx.save();
  ctx.translate(SUN.x, SUN.y); ctx.rotate(t * 0.008);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = 'rgba(255,190,90,0.10)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(560, -26); ctx.lineTo(560, 26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const disc = ctx.createRadialGradient(SUN.x, SUN.y - 30, 8, SUN.x, SUN.y, 118);
  disc.addColorStop(0, '#fff8dc'); disc.addColorStop(.55, '#ffe08a'); disc.addColorStop(1, '#ff9a3d');
  ellipse(ctx, SUN.x, SUN.y, 116 * pulse, 116 * pulse, disc);
  for (const [y, w, a] of [[352, 520, .30], [398, 640, .22], [446, 760, .26]]) {
    ctx.globalAlpha = a;
    ellipse(ctx, SUN.x - 40, y, w / 2, 13, '#7a2c5e');
    ellipse(ctx, SUN.x - 90, y - 9, w / 3, 10, '#a03a63');
    ctx.globalAlpha = 1;
  }
}

export function drawMountains(ctx, par) {
  for (const [base, amp, col, seed, rim] of [
    [HORIZON, 96, '#4a2560', 31, 'rgba(255,150,90,0.55)'],
    [HORIZON + 6, 58, '#2c1747', 97, 'rgba(255,120,80,0.35)']]) {
    const r = rng(seed); const pts = [];
    for (let x = -80; x <= W + 80; x += 64) pts.push([x, base - 14 - r() * amp]);
    ctx.beginPath(); ctx.moveTo(-80, base + 8);
    for (const [x, y] of pts) ctx.lineTo(x - par, y);
    ctx.lineTo(W + 80, base + 8); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 2.5; ctx.stroke();
  }
}

export function drawSea(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, HORIZON, 0, H,
    [[0, '#7a3560'], [.18, '#43306e'], [.55, '#1d2456'], [1, '#0d1233']]);
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  const r = rng(4242);
  for (let i = 0; i < 240; i++) {
    const depth = Math.pow(r(), 1.6);
    const y = HORIZON + 6 + depth * (H - HORIZON - 8);
    const spread = 26 + depth * 330;
    const x = SUN.x + (r() * 2 - 1) * spread + Math.sin(t * 2 + i) * 4;
    const w = 5 + depth * 34 * (0.4 + r());
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 1.7));
    ctx.globalAlpha = (0.14 + depth * 0.55) * tw;
    ctx.fillStyle = depth > .55 ? '#ffd97a' : '#ffab5e';
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 1.2 + depth * 2.0, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const r2 = rng(9182);
  ctx.strokeStyle = 'rgba(140,170,255,0.20)'; ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const depth = r2(); const y = HORIZON + 10 + depth * (H - HORIZON - 16);
    const x = r2() * W; const w = 14 + depth * 90;
    ctx.lineWidth = 1 + depth * 2.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,110,0.55)';
  ctx.fillRect(0, HORIZON - 1, W, 2);
}

export function drawCloud(ctx, x, y, s, tone = 0, alpha = 1) {
  const puffs = [[0, 0, 1], [-0.85, 0.16, 0.72], [0.85, 0.14, 0.78], [-0.42, -0.3, 0.66], [0.45, -0.32, 0.7], [0, -0.42, 0.6]];
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  const base = tone > .5 ? '#241b3d' : '#8a3d6b';
  const mid = tone > .5 ? '#3a2c58' : '#c65a72';
  const lit = tone > .5 ? '#57457e' : '#ffb98a';
  for (const [px, py, ps] of puffs) ellipse(ctx, px * s, py * s + s * 0.13, ps * s, ps * s * 0.4, base);
  for (const [px, py, ps] of puffs) ellipse(ctx, px * s, py * s, ps * s * 0.94, ps * s * 0.38, mid);
  for (const [px, py, ps] of puffs) ellipse(ctx, px * s + s * 0.12, py * s - s * 0.13, ps * s * 0.66, ps * s * 0.24, lit);
  ctx.restore();
}

export function drawIslandTown(ctx, x, y, s, seed = 5) {
  const r = rng(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-190, 26); ctx.quadraticCurveTo(-120, -34, -30, -40);
  ctx.quadraticCurveTo(80, -46, 150, -18); ctx.quadraticCurveTo(205, 2, 196, 26);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, -50, 0, 30, [[0, '#3b2154'], [1, '#170f30']]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,160,90,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const hx = -160 + r() * 320, hw = 16 + r() * 22, hh = 14 + r() * 30;
    const hy = -18 - r() * 16;
    ctx.fillStyle = ['#2a1845', '#351d52', '#241238'][i % 3];
    ctx.fillRect(hx, hy - hh, hw, hh + 16);
    ctx.beginPath(); ctx.moveTo(hx - 3, hy - hh); ctx.lineTo(hx + hw / 2, hy - hh - 11); ctx.lineTo(hx + hw + 3, hy - hh); ctx.closePath();
    ctx.fillStyle = '#1c0f33'; ctx.fill();
    for (let k = 0; k < 4; k++) {
      if (r() < 0.42) continue;
      ctx.fillStyle = r() < .8 ? '#ffd97a' : '#ffb3c8';
      ctx.fillRect(hx + 3 + r() * (hw - 8), hy - hh + 4 + r() * (hh - 6), 3.4, 4.6);
    }
  }
  ctx.fillStyle = '#2e1a4e'; ctx.fillRect(58, -118, 26, 92);
  ctx.beginPath(); ctx.moveTo(52, -118); ctx.lineTo(71, -146); ctx.lineTo(90, -118); ctx.closePath();
  ctx.fillStyle = '#170f30'; ctx.fill();
  ellipse(ctx, 71, -102, 10, 10, '#ffe9b0');
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(71, -102); ctx.lineTo(71, -109); ctx.moveTo(71, -102); ctx.lineTo(76, -99); ctx.stroke();
  for (let i = 0; i <= 22; i++) {
    const lx = -180 + i * 17, ly = 8 + Math.sin(i * 0.9) * 5;
    ellipse(ctx, lx, ly, 2.6, 2.6, i % 3 ? '#ffd97a' : '#ff9db0');
  }
  ctx.restore();
}

export function drawLighthouse(ctx, x, y, s, t, beam = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (beam) {
    const a = Math.sin(t * 0.55) * 0.5 - 0.35;
    for (const dir of [a, a + Math.PI]) {
      const g = ctx.createLinearGradient(0, -196, Math.cos(dir) * 420, -196 + Math.sin(dir) * 420);
      g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, -196);
      ctx.lineTo(Math.cos(dir - 0.09) * 430, -196 + Math.sin(dir - 0.09) * 430);
      ctx.lineTo(Math.cos(dir + 0.09) * 430, -196 + Math.sin(dir + 0.09) * 430);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.beginPath(); ctx.moveTo(-86, 30); ctx.quadraticCurveTo(-40, -26, 0, -22);
  ctx.quadraticCurveTo(52, -28, 88, 30); ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, -30, 0, 32, [[0, '#3b2154'], [1, '#120b28']]); ctx.fill();
  const tower = grad(ctx, -34, 0, 34, 0,
    [[0, '#8e2438'], [.3, '#e8e2d4'], [.52, '#fffaf0'], [.74, '#c93a4a'], [1, '#6e1a2c']]);
  ctx.beginPath();
  ctx.moveTo(-30, 6); ctx.lineTo(-19, -168); ctx.lineTo(19, -168); ctx.lineTo(30, 6); ctx.closePath();
  ctx.fillStyle = tower; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#c2263e';
  for (const yy of [-150, -104, -58]) ctx.fillRect(-34, yy, 68, 24);
  ctx.fillStyle = 'rgba(255,190,110,0.35)'; ctx.fillRect(8, -168, 12, 176);
  ctx.fillStyle = 'rgba(20,10,40,0.35)'; ctx.fillRect(-32, -168, 14, 176);
  ctx.restore();
  ctx.fillStyle = '#1c1233'; ctx.fillRect(-27, -182, 54, 12);
  const lamp = ctx.createRadialGradient(0, -196, 2, 0, -196, 30);
  lamp.addColorStop(0, '#fffbe8'); lamp.addColorStop(.5, '#ffe08a'); lamp.addColorStop(1, 'rgba(255,190,80,0)');
  ellipse(ctx, 0, -196, 30, 30, lamp);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-13, -210, 26, 26);
  ctx.strokeStyle = '#1c1233'; ctx.lineWidth = 3; ctx.strokeRect(-13, -210, 26, 26);
  ctx.beginPath(); ctx.moveTo(-19, -210); ctx.lineTo(0, -238); ctx.lineTo(19, -210); ctx.closePath();
  ctx.fillStyle = '#8e2438'; ctx.fill();
  ctx.fillStyle = '#2a1845'; ctx.fillRect(38, -34, 46, 36);
  ctx.beginPath(); ctx.moveTo(33, -34); ctx.lineTo(61, -54); ctx.lineTo(89, -34); ctx.closePath();
  ctx.fillStyle = '#170f30'; ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(52, -24, 9, 11); ctx.fillRect(68, -24, 9, 11);
  ctx.restore();
}

export function drawRing(ctx, x, y, r, t, hot = false) {
  ctx.save(); ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.45);
  glow.addColorStop(0, 'rgba(255,210,110,0)');
  glow.addColorStop(0.72, hot ? 'rgba(255,220,140,0.5)' : 'rgba(255,190,90,0.34)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ellipse(ctx, 0, 0, r * 1.45, r * 1.45, glow);
  ctx.lineWidth = Math.max(5, r * 0.13);
  ctx.strokeStyle = grad(ctx, -r, -r, r, r,
    [[0, '#fff3c4'], [.35, '#ffc94d'], [.65, '#f08a1d'], [1, '#ffe9a8']]);
  ctx.shadowColor = 'rgba(255,180,60,0.9)'; ctx.shadowBlur = r * 0.22;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(2, r * 0.035);
  ctx.strokeStyle = 'rgba(255,252,230,0.95)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = t * 1.6 + i * Math.PI / 5;
    ellipse(ctx, Math.cos(a) * r, Math.sin(a) * r, Math.max(2, r * 0.045), Math.max(2, r * 0.045), '#fffbe8');
  }
  ctx.restore();
}

export function drawLetter(ctx, x, y, s, rot, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4 * s); ctx.rotate(rot); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  ctx.fillStyle = grad(ctx, 0, -26, 0, 26, [[0, '#fffdf4'], [1, '#f3e3c2']]);
  ctx.beginPath(); ctx.roundRect(-42, -27, 84, 54, 6); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#2a4a9e' : '#c2263e';
    ctx.fillRect(-42 + i * 12, -27, 7, 6); ctx.fillRect(-42 + i * 12, 21, 7, 6);
  }
  ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-42, -27); ctx.lineTo(0, 6); ctx.lineTo(42, -27); ctx.stroke();
  ellipse(ctx, 0, 4, 11, 11, '#c2263e');
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('★', 0, 9);
  ctx.restore();
}

export function drawStorm(ctx, x, y, s, t, flash = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  drawCloud(ctx, 0, 0, 120, 1, 1);
  drawCloud(ctx, -70, 26, 84, 1, 0.95);
  drawCloud(ctx, 74, 30, 88, 1, 0.95);
  ctx.strokeStyle = 'rgba(170,200,255,0.4)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const r = rng(55);
  for (let i = 0; i < 26; i++) {
    const rx = -130 + r() * 260, ry = 52 + r() * 90;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 26); ctx.stroke();
  }
  const bolt = [[6, 44], [-16, 108], [2, 106], [-22, 176], [30, 92], [10, 94], [34, 44]];
  ctx.beginPath(); ctx.moveTo(bolt[0][0], bolt[0][1]);
  for (const [bx, by] of bolt.slice(1)) ctx.lineTo(bx, by);
  ctx.closePath();
  ctx.fillStyle = flash > 0 ? '#fffbe8' : '#ffd94d';
  ctx.shadowColor = 'rgba(255,220,90,0.95)'; ctx.shadowBlur = 26 + flash * 40;
  ctx.fill(); ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawBalloon(ctx, x, y, s, hue, t) {
  const bob = Math.sin(t * 0.9 + x * 0.01) * 7 * s;
  const cols = [['#c2263e', '#fff3e0'], ['#1d7a8c', '#ffe9a8'], ['#7a3a9e', '#ffd9ec']][hue % 3];
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 62, 0, 0, Math.PI * 2); ctx.clip();
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = i % 2 ? cols[0] : cols[1];
    ctx.fillRect(i * 16 - 8, -64, 16, 128);
  }
  const shade = ctx.createLinearGradient(-52, 0, 52, 0);
  shade.addColorStop(0, 'rgba(20,10,50,0.45)'); shade.addColorStop(.55, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(255,170,90,0.4)');
  ctx.fillStyle = shade; ctx.fillRect(-54, -64, 108, 128);
  ctx.restore();
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(30,18,50,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-24, 48); ctx.lineTo(-13, 82); ctx.moveTo(24, 48); ctx.lineTo(13, 82); ctx.stroke();
  ctx.fillStyle = '#6e4423'; ctx.fillRect(-16, 82, 32, 24);
  ctx.fillStyle = '#8a5a2e'; ctx.fillRect(-16, 82, 32, 7);
  ctx.restore();
}

export function drawBirds(ctx, t, n = 9, seed = 12) {
  const r = rng(seed);
  ctx.strokeStyle = 'rgba(26,16,52,0.85)'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const bx = ((r() * 1.3 + t * 0.012 * (0.6 + r())) % 1.3) * W - 120;
    const by = 60 + r() * 150 + Math.sin(t * 1.4 + i * 2) * 8;
    const s = 11 + r() * 13, flap = Math.sin(t * 7 + i * 1.9) * 0.55;
    ctx.lineWidth = 2.4 + s * 0.12;
    ctx.beginPath();
    ctx.moveTo(bx - s, by - flap * s * 0.6);
    ctx.quadraticCurveTo(bx - s * 0.4, by + s * 0.28, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.4, by + s * 0.28, bx + s, by - flap * s * 0.6);
    ctx.stroke();
  }
}

export function drawPlane(ctx, x, y, s, bank, t, opts = {}) {
  const hurt = opts.hurt || 0, smoke = opts.smoke || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank * 0.34); ctx.scale(s, s);
  ctx.translate(0, Math.sin(t * 2.1) * 5);

  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir, 1);
    const wg = grad(ctx, 0, 0, 560, 190, [[0, '#a81f36'], [.55, '#c2263e'], [1, '#7e1830']]);
    ctx.beginPath();
    ctx.moveTo(26, 66);
    ctx.quadraticCurveTo(300, 96, 548, 196);
    ctx.quadraticCurveTo(566, 206, 552, 224);
    ctx.quadraticCurveTo(300, 168, 30, 128);
    ctx.closePath(); ctx.fillStyle = wg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,110,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(26, 66); ctx.quadraticCurveTo(300, 96, 548, 196); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,8,24,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 7; i++) {
      const px = 70 + i * 72;
      ctx.beginPath(); ctx.moveTo(px, 78 + i * 15); ctx.lineTo(px - 14, 132 + i * 11); ctx.stroke();
    }
    ellipse(ctx, 452, 176, 44, 17, '#fff3e0');
    ellipse(ctx, 452, 176, 30, 11.5, '#1d3a7a');
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(452, 184); ctx.scale(1, 0.42); ctx.fillText('★', 0, 0); ctx.restore();
    ctx.restore();
  }

  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(14, 128); ctx.quadraticCurveTo(120, 150, 196, 196);
    ctx.quadraticCurveTo(120, 196, 16, 168); ctx.closePath();
    ctx.fillStyle = grad(ctx, 0, 120, 200, 200, [[0, '#c2263e'], [1, '#7e1830']]); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-7, 168); ctx.quadraticCurveTo(-4, 84, 4, 66);
  ctx.quadraticCurveTo(16, 92, 15, 168); ctx.closePath();
  ctx.fillStyle = grad(ctx, -8, 0, 16, 0, [[0, '#8e2438'], [.6, '#e0334f'], [1, '#ffb3a0']]); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('★', 4, 128);

  const body = grad(ctx, -86, 0, 86, 0,
    [[0, '#5e1226'], [.22, '#a81f36'], [.46, '#e0334f'], [.62, '#ff7a5e'], [.8, '#c2263e'], [1, '#4a0e20']]);
  ctx.beginPath();
  ctx.moveTo(0, -182);
  ctx.quadraticCurveTo(58, -156, 66, -84);
  ctx.quadraticCurveTo(78, 10, 58, 112);
  ctx.quadraticCurveTo(44, 176, 0, 192);
  ctx.quadraticCurveTo(-44, 176, -58, 112);
  ctx.quadraticCurveTo(-78, 10, -66, -84);
  ctx.quadraticCurveTo(-58, -156, 0, -182);
  ctx.closePath(); ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,224,0.9)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(44, -96); ctx.quadraticCurveTo(64, 0, 44, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-44, -96); ctx.quadraticCurveTo(-64, 0, -44, 120); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,120,0.95)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(54, -124); ctx.quadraticCurveTo(74, -10, 54, 124); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, 36, -80 + i * 24, 2.4, 2.4, 'rgba(255,240,210,0.75)');
    ellipse(ctx, -36, -80 + i * 24, 2.4, 2.4, 'rgba(255,240,210,0.5)');
  }

  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir, 1);
    const ug = grad(ctx, 0, -70, 520, 30, [[0, '#f7e3bc'], [.6, '#eed3a4'], [1, '#c2263e']]);
    ctx.beginPath();
    ctx.moveTo(20, -58);
    ctx.quadraticCurveTo(280, -78, 512, -6);
    ctx.quadraticCurveTo(528, 2, 514, 18);
    ctx.quadraticCurveTo(280, -16, 22, 6);
    ctx.closePath(); ctx.fillStyle = ug; ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.95)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(20, -58); ctx.quadraticCurveTo(280, -78, 512, -6); ctx.stroke();
    ctx.strokeStyle = 'rgba(122,74,42,0.4)'; ctx.lineWidth = 3;
    for (let i = 1; i < 8; i++) {
      const px = 64 + i * 60;
      ctx.beginPath(); ctx.moveTo(px, -62 + i * 6); ctx.lineTo(px - 8, -2 + i * 2); ctx.stroke();
    }
    ctx.strokeStyle = '#3a1c14'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(210, -34); ctx.lineTo(196, 104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(368, -22); ctx.lineTo(356, 140); ctx.stroke();
    ctx.restore();
  }

  ellipse(ctx, 0, 30, 46, 62, '#2a0f1e');
  ellipse(ctx, 0, 26, 40, 55, grad(ctx, 0, -24, 0, 70, [[0, '#4a2c3a'], [1, '#1c0a16']]));
  ctx.beginPath();
  const sw = Math.sin(t * 6) * 10;
  ctx.moveTo(-12, 30);
  ctx.quadraticCurveTo(-90, 44 + sw, -168, 30 + sw * 1.6);
  ctx.quadraticCurveTo(-196, 52 + sw * 1.6, -172, 66 + sw);
  ctx.quadraticCurveTo(-92, 78 + sw * 0.6, -14, 56);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -190, 0, 0, 0, [[0, '#f08a1d'], [1, '#ffc94d']]); ctx.fill();
  ctx.strokeStyle = 'rgba(160,60,10,0.6)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-44 - i * 36, 36 + sw * (0.4 + i * 0.3));
    ctx.lineTo(-44 - i * 36, 64 + sw * (0.4 + i * 0.3)); ctx.stroke();
  }
  ellipse(ctx, 0, 10, 36, 38, grad(ctx, -27, -20, 27, 36, [[0, '#a86a42'], [.55, '#d99a68'], [1, '#8a5230']]));
  ctx.beginPath(); ctx.arc(0, 4, 37, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
  ctx.fillStyle = '#5e3a1e'; ctx.fill();
  ctx.fillStyle = '#3a2412'; ctx.fillRect(-37, -4, 74, 11);
  ellipse(ctx, -17, 0, 12, 9, '#9adcff'); ellipse(ctx, 17, 0, 12, 9, '#9adcff');
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-17, 0, 12, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(17, 0, 12, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(62, 84); ctx.rotate(0.16);
  ctx.fillStyle = grad(ctx, 0, -24, 0, 26, [[0, '#8a5a2e'], [1, '#5e3a1a']]);
  ctx.beginPath(); ctx.roundRect(-26, -22, 52, 46, 8); ctx.fill();
  ctx.fillStyle = '#6e4423'; ctx.beginPath(); ctx.roundRect(-26, -22, 52, 18, 8); ctx.fill();
  ellipse(ctx, 0, -2, 7, 7, '#ffd94d');
  ctx.fillStyle = '#fffdf4'; ctx.fillRect(-16, -34, 24, 15);
  ctx.fillStyle = '#c2263e'; ctx.fillRect(-16, -34, 24, 4);
  ctx.restore();

  ellipse(ctx, 0, -160, 46, 36, grad(ctx, -34, -188, 34, -128, [[0, '#f0b84d'], [.5, '#c98a2a'], [1, '#7a5214']]));
  ctx.save(); ctx.translate(0, -172);
  const prop = ctx.createRadialGradient(0, 0, 6, 0, 0, 96);
  prop.addColorStop(0, 'rgba(255,240,210,0.10)');
  prop.addColorStop(0.78, 'rgba(255,225,180,0.20)');
  prop.addColorStop(0.96, 'rgba(255,210,150,0.42)');
  prop.addColorStop(1, 'rgba(255,210,150,0)');
  ellipse(ctx, 0, 0, 96, 96, prop);
  ctx.rotate(t * 28);
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = 'rgba(58,32,18,0.34)';
    ctx.beginPath(); ctx.ellipse(0, -54, 8, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ellipse(ctx, 0, -172, 13, 13, '#c2263e');
  ellipse(ctx, -4, -177, 5, 5, '#ff9db0');

  if (hurt > 0) { ctx.globalAlpha = hurt * 0.5; ellipse(ctx, 0, 0, 300, 220, '#ff2a3c'); ctx.globalAlpha = 1; }
  if (smoke > 0) {
    const r = rng(66);
    for (let i = 0; i < 14; i++) {
      const p = (t * 0.5 + i / 14) % 1;
      ctx.globalAlpha = (1 - p) * 0.55 * smoke;
      ellipse(ctx, -30 - p * 190 + (r() - .5) * 30, -60 + p * 130, 16 + p * 54, 13 + p * 42, '#2c2438');
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function vignette(ctx, strength = 0.42) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.98);
  g.addColorStop(0, 'rgba(8,4,24,0)');
  g.addColorStop(1, `rgba(8,4,24,${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

export function pill(ctx, x, y, w, h, text, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.fill || 'rgba(16,10,38,0.72)';
  ctx.strokeStyle = opts.stroke || 'rgba(255,201,77,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = opts.color || '#fff3e0';
  ctx.font = `${opts.weight || 'bold'} ${opts.size || 21}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

export function bigTitle(ctx, lines, x, y, size, align = 'left') {
  ctx.save(); ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  lines.forEach((line, i) => {
    const yy = y + i * size * 0.98;
    ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#1c0f33'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowOffsetY = size * 0.07;
    ctx.strokeText(line, x, yy);
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = grad(ctx, 0, yy - size, 0, yy + size * 0.12,
      i === 0 ? [[0, '#fff8dc'], [.5, '#ffd94d'], [1, '#f08a1d']]
              : [[0, '#ffe9f2'], [.5, '#ff7a9e'], [1, '#c2265e']]);
    ctx.fillText(line, x, yy);
  });
  ctx.restore();
}
