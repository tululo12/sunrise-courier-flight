// Stormbreaker painter: every pixel is drawn, nothing is loaded.
// A diagonal hero profile breaks a teal storm wall into amber dawn light.
export const W = 1280, H = 720;
let seed = 7;
export function reseed(n) { seed = (n >>> 0) || 7; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const rr = (a, b) => a + rnd() * (b - a);
const TAU = Math.PI * 2;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
function blob(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}

// Sky: deep teal storm on the left melting into molten amber on the right.
export function paintSky(c, mood) {
  const warm = mood === 'victory' ? 1 : mood === 'defeat' ? 0.25 : 0.72;
  c.fillStyle = grad(c, 0, 0, W, H * 0.9, [
    [0, mood === 'defeat' ? '#0a1626' : '#0b2a3d'],
    [0.34, '#14506b'], [0.58, '#3d7f8c'],
    [0.78, warm > 0.5 ? '#e08a3c' : '#7a5a44'],
    [1, warm > 0.5 ? '#ffc65c' : '#a87a4a'],
  ]);
  c.fillRect(0, 0, W, H);
  // sun disc, huge, low on the right, with a halo that eats the storm edge
  const sx = 1010, sy = mood === 'defeat' ? 430 : 330, sr = 168;
  const halo = c.createRadialGradient(sx, sy, 10, sx, sy, 560);
  halo.addColorStop(0, 'rgba(255,214,120,0.95)');
  halo.addColorStop(0.32, 'rgba(255,170,70,0.45)');
  halo.addColorStop(1, 'rgba(255,150,60,0)');
  c.fillStyle = halo; c.fillRect(0, 0, W, H);
  blob(c, sx, sy, sr, sr, grad(c, sx, sy - sr, sx, sy + sr,
    [[0, '#fff3c4'], [0.55, '#ffd166'], [1, '#ff9e45']]));
  blob(c, sx, sy, sr * 0.82, sr * 0.82, 'rgba(255,240,190,0.55)');
  // god rays fanning left through the cloud break
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i - 3) * 0.16;
    poly(c, [[sx, sy],
      [sx + Math.cos(a - 0.035) * 980, sy + Math.sin(a - 0.035) * 980],
      [sx + Math.cos(a + 0.035) * 980, sy + Math.sin(a + 0.035) * 980]],
      'rgba(255,190,90,0.10)');
  }
  c.restore();
  // high cirrus streaks catching fire
  for (let i = 0; i < 26; i++) {
    const y = rr(18, 300), x = rr(0, W), len = rr(90, 340);
    c.fillStyle = `rgba(255,${190 + (rnd() * 40) | 0},120,${rr(0.05, 0.22)})`;
    c.beginPath(); c.ellipse(x, y, len, rr(2, 6), -0.06, 0, TAU); c.fill();
  }
  // distant birds, dark against the light
  c.strokeStyle = 'rgba(10,25,40,0.8)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = rr(560, 1240), y = rr(70, 300), s = rr(7, 15);
    c.beginPath();
    c.moveTo(x - s, y); c.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y);
    c.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y); c.stroke();
  }
}

// Three ridge layers + glittering sea floor of the frame.
export function paintLand(c, scroll, mood) {
  const layers = [
    { base: 520, amp: 90, col: '#2c5f74', par: 0.12 },
    { base: 580, amp: 80, col: '#1c4356', par: 0.3 },
    { base: 645, amp: 62, col: '#102c3d', par: 0.55 },
  ];
  for (const L of layers) {
    c.beginPath(); c.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 32) {
      const t = (x + scroll * L.par) * 0.004;
      const y = L.base - Math.abs(Math.sin(t * 1.7 + L.base)) * L.amp
        - Math.sin(t * 4.3) * L.amp * 0.22;
      c.lineTo(x, y);
    }
    c.lineTo(W + 40, H); c.closePath();
    c.fillStyle = grad(c, 0, L.base - L.amp, 0, H,
      [[0, L.col], [1, '#06141f']]);
    c.fill();
    // rim of dawn light along each ridge crest
    c.strokeStyle = 'rgba(255,180,90,0.35)'; c.lineWidth = 2.5; c.stroke();
  }
  // sea glitter path under the sun
  for (let i = 0; i < 80; i++) {
    const y = rr(624, 710), spread = 50 + (y - 624) * 2.2;
    const x = 1010 + rr(-spread, spread);
    c.fillStyle = `rgba(255,${180 + (rnd() * 60) | 0},90,${rr(0.18, 0.6)})`;
    c.fillRect(x, y, rr(10, 34), 2.2);
  }
  // lit windows in a shore town, lower right
  for (let i = 0; i < 60; i++) {
    const x = rr(760, 1260), y = rr(640, 700);
    c.fillStyle = `rgba(255,205,110,${rr(0.5, 1)})`;
    c.fillRect(x, y, 4, 5);
  }
  if (mood === 'defeat') { c.fillStyle = 'rgba(6,14,26,0.35)'; c.fillRect(0, 0, W, H); }
}

// Volumetric cloud: stacked shaded puffs, lit rim on the sun side.
export function cloud(c, x, y, s, tone) {
  const dark = tone === 'storm';
  for (let i = 0; i < 20; i++) {
    const px = x + rr(-1.15, 1.15) * s, py = y + rr(-0.3, 0.3) * s * 0.42;
    const r = s * rr(0.26, 0.48);
    const g = c.createRadialGradient(px + r * 0.4, py - r * 0.45, r * 0.1, px, py, r);
    if (dark) {
      g.addColorStop(0, '#5b7d92'); g.addColorStop(0.55, '#2c4a5e'); g.addColorStop(1, '#132635');
    } else {
      g.addColorStop(0, '#fff0d2'); g.addColorStop(0.55, '#f2b879'); g.addColorStop(1, '#8a5f52');
    }
    blob(c, px, py, r, r * 0.52, g);
  }
  // amber rim where light strikes
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    blob(c, x + s * rr(0.25, 0.95), y - s * rr(0.05, 0.4),
      s * rr(0.16, 0.3), s * 0.1, 'rgba(255,190,100,0.20)');
  }
  c.restore();
}

export function lightning(c, x, y, len) {
  c.save();
  c.shadowColor = '#ffe9a8'; c.shadowBlur = 26;
  c.strokeStyle = '#fff6cf'; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath(); let px = x, py = y; c.moveTo(px, py);
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    px += rr(-34, 34); py = y + (len * i) / steps; c.lineTo(px, py);
  }
  c.stroke();
  c.strokeStyle = 'rgba(255,220,130,0.5)'; c.lineWidth = 11; c.stroke();
  c.restore();
}

// The storm wall: a towering dark mass the hero is bursting out of.
export function stormWall(c, x, mood) {
  for (let i = 0; i < 9; i++) {
    cloud(c, x + rr(-70, 90), 60 + i * 78 + rr(-20, 20), rr(120, 190), 'storm');
  }
  lightning(c, x + 150, 150, 300);
  lightning(c, x + 60, 380, 240);
  // rain sheet slanting out of the wall
  c.strokeStyle = 'rgba(190,220,240,0.35)'; c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 170; i++) {
    const rx = x + rr(-60, 330), ry = rr(0, 660);
    c.moveTo(rx, ry); c.lineTo(rx - 13, ry + 34);
  }
  c.stroke();
  if (mood === 'defeat') lightning(c, x + 330, 90, 420);
}

// Hero biplane in profile, drawn nose-right around origin, ~460 units long.
// scale multiplies; tilt in radians; hurt flashes the hull pale.
export function heroPlane(c, x, y, scale, tilt, t, hurt) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(scale, scale);
  // slipstream ribbons trailing off both wingtips
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const wy of [-86, 66]) {
    c.beginPath();
    c.moveTo(-30, wy);
    c.bezierCurveTo(-190, wy - 14 + Math.sin(t * 6 + wy) * 9,
      -330, wy + 26, -470, wy + 6 + Math.sin(t * 4 + wy) * 16);
    c.strokeStyle = 'rgba(255,225,170,0.35)'; c.lineWidth = 7; c.stroke();
    c.strokeStyle = 'rgba(255,255,240,0.5)'; c.lineWidth = 2.4; c.stroke();
  }
  c.restore();
  // far wing (behind hull), deep teal in shadow
  poly(c, [[-58, -18], [44, -128], [92, -122], [6, -8]],
    grad(c, 0, -130, 0, 0, [[0, '#1d6f7a'], [1, '#0d3542']]));
  // tail fin + rudder with a cream stripe
  poly(c, [[-196, -6], [-238, -88], [-196, -96], [-158, -22]],
    grad(c, -240, -96, -160, 0, [[0, '#e2483a'], [1, '#8f1f1a']]));
  poly(c, [[-228, -70], [-202, -76], [-184, -34], [-206, -28]], '#ffe8bd');
  poly(c, [[-210, 8], [-262, 34], [-216, 44], [-168, 20]], '#b32d24');
  // fuselage: long tapered body, crimson shaded to near-black below
  c.beginPath();
  c.moveTo(-212, 2);
  c.bezierCurveTo(-150, -34, -40, -44, 66, -40);
  c.bezierCurveTo(150, -37, 206, -24, 228, -4);
  c.bezierCurveTo(232, 8, 214, 22, 168, 30);
  c.bezierCurveTo(60, 46, -90, 44, -168, 26);
  c.bezierCurveTo(-198, 18, -214, 12, -212, 2);
  c.closePath();
  c.fillStyle = hurt
    ? grad(c, 0, -46, 0, 48, [[0, '#ffd9c9'], [0.5, '#e88a72'], [1, '#7c2a20']])
    : grad(c, 0, -46, 0, 48, [[0, '#ff8a5c'], [0.34, '#e2483a'], [0.72, '#a3241e'], [1, '#571210']]);
  c.fill();
  // sunlit spine highlight
  c.beginPath();
  c.moveTo(-196, -8);
  c.bezierCurveTo(-90, -38, 90, -42, 196, -18);
  c.bezierCurveTo(90, -30, -90, -26, -196, -8);
  c.closePath(); c.fillStyle = 'rgba(255,214,150,0.75)'; c.fill();
  // cream cheatline + portholes
  c.fillStyle = '#ffe8bd';
  c.beginPath(); c.ellipse(10, 8, 168, 7, 0.012, 0, TAU); c.fill();
  for (let i = 0; i < 5; i++) {
    blob(c, -96 + i * 40, -12, 8.5, 8.5, '#12303f');
    blob(c, -99 + i * 40, -15, 3, 3, '#bfe6f2');
  }
  // mail satchel slung under the belly, letters peeking out
  poly(c, [[-46, 34], [26, 34], [16, 84], [-34, 84]],
    grad(c, 0, 34, 0, 84, [[0, '#8a5a2e'], [1, '#4c2f14']]));
  poly(c, [[-46, 34], [26, 34], [20, 54], [-40, 54]], '#c98d45');
  for (let i = 0; i < 3; i++) {
    c.save(); c.translate(-26 + i * 22, 30); c.rotate(-0.24 + i * 0.2);
    c.fillStyle = '#fff6dd'; c.fillRect(-13, -16, 26, 18);
    c.strokeStyle = '#c33'; c.lineWidth = 2; c.strokeRect(-13, -16, 26, 18);
    c.restore();
  }
  // cockpit: glass canopy, pilot head, streaming scarf
  c.beginPath(); c.ellipse(74, -44, 46, 24, -0.1, Math.PI, TAU);
  c.fillStyle = grad(c, 40, -70, 110, -40, [[0, '#dff6ff'], [1, '#2d6d8a']]);
  c.fill();
  blob(c, 66, -52, 15, 15, '#e8a87c');
  c.beginPath(); c.arc(66, -56, 15.5, Math.PI * 0.95, Math.PI * 2.05);
  c.lineTo(82, -50); c.lineTo(50, -50); c.closePath();
  c.fillStyle = '#5a3a1e'; c.fill();
  blob(c, 76, -52, 6, 4.6, '#1c2c38'); // goggles
  c.beginPath();
  c.moveTo(54, -44);
  c.bezierCurveTo(6, -58 + Math.sin(t * 9) * 7, -64, -34 + Math.sin(t * 7) * 10,
    -132, -48 + Math.sin(t * 8) * 13);
  c.lineTo(-126, -32 + Math.sin(t * 8) * 13);
  c.bezierCurveTo(-58, -20, 2, -40, 52, -34);
  c.closePath();
  c.fillStyle = grad(c, -132, 0, 54, 0, [[0, '#ffd166'], [1, '#f08c1e']]);
  c.fill();
  // near wing sweeping down-forward, sun-caught top face
  poly(c, [[-66, 16], [58, 96], [118, 84], [14, 2]],
    grad(c, 0, 0, 60, 96, [[0, '#ffb066'], [0.45, '#e2483a'], [1, '#7c1a14']]));
  poly(c, [[-66, 16], [58, 96], [76, 92], [-30, 8]], 'rgba(255,232,189,0.85)');
  // wing struts
  c.strokeStyle = '#3a1c10'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(30, -34); c.lineTo(66, 66);
  c.moveTo(-24, -30); c.lineTo(6, 52);
  c.moveTo(96, -30); c.lineTo(104, 72);
  c.stroke();
  // engine cowling + spinning prop disc
  blob(c, 216, -2, 30, 34, grad(c, 190, -36, 246, 32,
    [[0, '#ffe0ae'], [0.5, '#c97b3a'], [1, '#5e3410']]));
  c.save(); c.translate(248, -2);
  c.beginPath(); c.ellipse(0, 0, 13, 104, 0, 0, TAU);
  c.fillStyle = 'rgba(240,230,210,0.30)'; c.fill();
  c.rotate(t * 38);
  for (const s of [-1, 1]) {
    c.beginPath(); c.ellipse(0, s * 58, 9, 52, 0, 0, TAU);
    c.fillStyle = 'rgba(46,26,14,0.88)'; c.fill();
    c.beginPath(); c.ellipse(0, s * 96, 8, 15, 0, 0, TAU);
    c.fillStyle = '#ffd166'; c.fill();
  }
  c.restore();
  blob(c, 248, -2, 11, 11, '#2c1a0c');
  // exhaust puffs
  for (let i = 0; i < 5; i++) {
    const px = 196 - i * 34, py = 34 + Math.sin(t * 5 + i) * 5;
    blob(c, px, py, 9 + i * 4, 7 + i * 3, `rgba(230,225,215,${0.34 - i * 0.06})`);
  }
  c.restore();
}

export function goldRing(c, x, y, r, t) {
  c.save();
  c.shadowColor = '#ffbe55'; c.shadowBlur = 34;
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  c.strokeStyle = grad(c, x - r, y - r, x + r, y + r,
    [[0, '#fff0bc'], [0.5, '#ffb63e'], [1, '#c96a12']]);
  c.lineWidth = 17; c.stroke();
  c.beginPath(); c.arc(x, y, r - 12, 0, TAU);
  c.strokeStyle = 'rgba(255,246,214,0.85)'; c.lineWidth = 3.5; c.stroke();
  // sparkles riding the rim
  c.fillStyle = '#fff7d8';
  for (let i = 0; i < 8; i++) {
    const a = t * 1.6 + (i * TAU) / 8;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    c.beginPath();
    c.moveTo(px, py - 11); c.lineTo(px + 3.4, py); c.lineTo(px, py + 11);
    c.lineTo(px - 3.4, py); c.closePath(); c.fill();
  }
  c.restore();
}

export function letter(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 14; c.shadowOffsetY = 7;
  c.fillStyle = grad(c, 0, -30, 0, 30, [[0, '#fffaf0'], [1, '#ecd9ae']]);
  c.fillRect(-46, -30, 92, 60);
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = '#b3402e'; c.lineWidth = 4; c.strokeRect(-46, -30, 92, 60);
  c.beginPath();
  c.moveTo(-46, -30); c.lineTo(0, 8); c.lineTo(46, -30);
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 3.4; c.stroke();
  blob(c, 0, 6, 11, 11, '#c22f24');
  blob(c, 0, 6, 6.5, 6.5, '#e2483a');
  c.fillStyle = '#2d6d8a'; c.fillRect(26, -24, 15, 18);
  c.fillStyle = '#fff'; c.fillRect(29, -21, 9, 12);
  c.restore();
}

export function lighthouse(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // rock
  poly(c, [[-120, 210], [-60, 96], [30, 78], [104, 150], [128, 210]],
    grad(c, 0, 70, 0, 210, [[0, '#33566b'], [1, '#0a1e2c']]));
  // striped tower
  for (let i = 0; i < 5; i++) {
    const y0 = 96 - i * 52, w0 = 46 - i * 4.4, w1 = 46 - (i + 1) * 4.4;
    poly(c, [[-w0, y0], [w0, y0], [w1, y0 - 52], [-w1, y0 - 52]],
      i % 2 ? '#f3e3c2' : '#d63c2c');
  }
  c.fillStyle = '#17303f'; c.fillRect(-34, -196, 68, 16);
  blob(c, 0, -214, 27, 27, '#ffe9a8');
  poly(c, [[-36, -228], [36, -228], [0, -268]], '#8f1f1a');
  // rotating beam
  c.save(); c.globalCompositeOperation = 'lighter';
  const a = Math.sin(t * 0.7) * 0.5;
  poly(c, [[0, -214],
    [Math.cos(a - 0.09) * -560, -214 + Math.sin(a - 0.09) * -560],
    [Math.cos(a + 0.09) * -560, -214 + Math.sin(a + 0.09) * -560]],
    'rgba(255,232,160,0.30)');
  c.restore();
  // keeper cottage with lit windows
  poly(c, [[52, 150], [52, 104], [118, 104], [118, 150]], '#e8d9b8');
  poly(c, [[44, 106], [85, 76], [126, 106]], '#7c2a20');
  c.fillStyle = '#ffd166'; c.fillRect(66, 118, 13, 16); c.fillRect(94, 118, 13, 16);
  c.restore();
}

export function balloon(c, x, y, s, hue) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.ellipse(i * 17, 0, 24, 52, i * 0.12, 0, TAU);
    c.fillStyle = i % 2 ? hue : '#f3e3c2'; c.fill();
  }
  c.strokeStyle = 'rgba(20,30,40,0.7)'; c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(-30, 40); c.lineTo(-13, 74); c.moveTo(30, 40); c.lineTo(13, 74);
  c.stroke();
  c.fillStyle = '#6b4423'; c.fillRect(-16, 72, 32, 24);
  letter(c, 0, 60, 0.34, 0.1);
  c.restore();
}

export function vignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.98);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(2,8,16,0.55)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // film grain, deterministic per frame seed
  c.fillStyle = 'rgba(255,240,210,0.05)';
  for (let i = 0; i < 420; i++) c.fillRect(rr(0, W), rr(0, H), 1.6, 1.6);
}

export function bigText(c, text, x, y, size, fill, align = 'center') {
  c.save();
  c.font = `900 ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 0;
  c.shadowOffsetX = 5; c.shadowOffsetY = 6;
  c.fillStyle = '#0a1c2a'; c.fillText(text, x, y);
  c.shadowOffsetX = 0; c.shadowOffsetY = 0;
  c.fillStyle = fill; c.fillText(text, x, y);
  c.restore();
}
