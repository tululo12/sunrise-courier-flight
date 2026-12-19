// Sunrise Courier v2b — cinematic golden-hour poster.
// A dramatic dawn gradient (indigo to magenta to molten gold), a giant
// low sun with layered glowing clouds, silhouetted mountain ridges and a
// harbour town strung with lit windows, a reflective sea, and a huge
// shaded mail biplane with a golden rim light. Depth in every frame:
// glowing sky, far ridges, lit town, reflective water, hero aircraft.
export const INK = '#1b1035';
export const W = 1280;
export const H = 720;

let MOOD = 'dawn'; // dawn | victory | storm
export function setMood(m) { MOOD = m; }

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function hgrad(ctx, x0, x1, stops) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function glowDisc(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Elongated painterly cloud band: lit top, shadowed belly, no outline.
function cloudBand(ctx, x, y, w, h, lit, mid, shade, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const rnd = seeded(Math.round(x * 3 + y * 7 + w));
  const puffs = 9;
  for (let layer = 0; layer < 3; layer++) {
    const cols = [shade, mid, lit];
    ctx.fillStyle = cols[layer];
    const dy = (2 - layer) * h * 0.2;
    for (let i = 0; i < puffs; i++) {
      const px = x - w / 2 + (i + 0.5) * (w / puffs) + (rnd() - 0.5) * 26;
      const py = y + dy - layer * h * 0.14 + (rnd() - 0.5) * h * 0.35;
      const pr = h * (0.62 + rnd() * 0.55) * (1 - Math.abs(i - (puffs - 1) / 2) / puffs * 0.5) * [1, 0.94, 0.8][layer];
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 1.28, pr * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function ridge(ctx, base, amp, seed, fill, rim) {
  const rnd = seeded(seed);
  const pts = [];
  for (let x = -60; x <= W + 60; x += 54) {
    pts.push([x, base - amp * (0.45 + rnd() * 0.6)]);
  }
  ctx.beginPath();
  ctx.moveTo(-60, 640);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(W + 60, 640);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  // Golden rim light along the crest.
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = rim;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

const SUN_X = 986;
const SUN_Y = 408;

export function drawSky(ctx, t) {
  const skies = {
    dawn: [[0, '#4a2e7d'], [0.2, '#9c3d7d'], [0.42, '#e85d75'], [0.64, '#ff8c42'], [0.85, '#ffb347'], [1, '#ffe0a0']],
    victory: [[0, '#5e44a8'], [0.18, '#b84a8c'], [0.4, '#f0707d'], [0.62, '#ff9a45'], [0.84, '#ffc93c'], [1, '#fff0b8']],
    storm: [[0, '#241a45'], [0.28, '#463363'], [0.52, '#7a4468'], [0.76, '#b85c63'], [1, '#e8905e']],
  };
  ctx.fillStyle = vgrad(ctx, 0, H, skies[MOOD]);
  ctx.fillRect(0, 0, W, H);

  // Early stars fading into the dawn.
  const srnd = seeded(31);
  ctx.fillStyle = 'rgba(255,240,200,0.85)';
  for (let i = 0; i < 90; i++) {
    const sx = srnd() * W, sy = srnd() * 300;
    ctx.globalAlpha = Math.max(0, 0.9 - sy / 300) * (MOOD === 'storm' ? 0.5 : 0.8);
    ctx.beginPath();
    ctx.arc(sx, sy, srnd() * 1.8 + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Giant low sun: halo, molten disc, drifting cloud stripes across it.
  const sunR = MOOD === 'victory' ? 178 : 158;
  glowDisc(ctx, SUN_X, SUN_Y, sunR * 3.1, 'rgba(255,190,80,0.55)', 'rgba(255,140,60,0)');
  glowDisc(ctx, SUN_X, SUN_Y, sunR * 1.7, 'rgba(255,220,130,0.75)', 'rgba(255,170,70,0)');
  const disc = ctx.createRadialGradient(SUN_X, SUN_Y - 40, 10, SUN_X, SUN_Y, sunR);
  disc.addColorStop(0, '#ffffff');
  disc.addColorStop(0.5, '#fff3c4');
  disc.addColorStop(0.82, '#ffd76a');
  disc.addColorStop(1, '#ff9a3c');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(SUN_X, SUN_Y, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(SUN_X, SUN_Y, sunR - 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,240,200,0.95)';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Light rays fanning from behind the disc.
  ctx.save();
  ctx.translate(SUN_X, SUN_Y);
  ctx.rotate(t * 0.01);
  ctx.fillStyle = 'rgba(255,205,110,0.16)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(sunR * 0.7, -14);
    ctx.lineTo(sunR * 2.5, 0);
    ctx.lineTo(sunR * 0.7, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Layered dawn cloud bands, lit from below by the sun.
  const drift = (t * 6) % 1400;
  cloudBand(ctx, 240 - drift * 0.12, 108, 640, 46, '#ffd9a0', '#e87a8a', '#7a3a6d', 0.95);
  cloudBand(ctx, 860 - drift * 0.08, 168, 760, 54, '#ffe3ae', '#f08a7a', '#8c4066', 0.95);
  cloudBand(ctx, 420 - drift * 0.16, 238, 700, 44, '#ffd9a0', '#e87a8a', '#6d3463', 0.9);
  cloudBand(ctx, SUN_X, SUN_Y - 72, 420, 24, '#fff0c0', '#ffab7a', '#c95d6d', 0.8);
  cloudBand(ctx, SUN_X - 40, SUN_Y + 62, 500, 27, '#ffe3ae', '#f08a6d', '#a04a63', 0.82);
  cloudBand(ctx, 180, 330, 520, 40, '#ffd9a0', '#e87a8a', '#6d3463', 0.85);
  if (MOOD === 'storm') {
    cloudBand(ctx, 340, 92, 900, 84, '#8c7aa8', '#4a3a63', '#241a3d', 0.96);
    cloudBand(ctx, 1020, 150, 760, 76, '#7a689c', '#3d2f57', '#1d1533', 0.96);
  }

  // Silhouetted mountain ridges, far to near, gold-rimmed crests.
  ridge(ctx, 574, 104, 7, 'rgba(140,72,120,0.72)', 'rgba(255,180,110,0.55)');
  ridge(ctx, 602, 84, 13, 'rgba(84,50,110,0.88)', 'rgba(255,170,100,0.6)');
  ridge(ctx, 632, 56, 23, '#3d2457', 'rgba(255,160,90,0.65)');
}

export function drawCloud(ctx, x, y, s, tone) {
  // Painterly dawn cloud: gold-lit crown, magenta mid, purple belly.
  const stormy = tone && tone !== '#ffffff';
  if (stormy) {
    cloudBand(ctx, x, y, 268 * s, 72 * s, '#6d5a8c', '#3d2f57', '#20163a');
  } else {
    cloudBand(ctx, x, y, 300 * s, 70 * s, '#fff3d6', '#ffb08a', '#b85c7d');
    cloudBand(ctx, x - 30 * s, y - 26 * s, 200 * s, 52 * s, '#fffbe8', '#ffd9a0', '#e87a8a', 0.95);
  }
}

export function drawStorm(ctx, x, y, s, t) {
  // Dark dramatic thunderhead with a molten rim and a glowing bolt.
  cloudBand(ctx, x, y - 14 * s, 292 * s, 88 * s, '#7a689c', '#3d2f57', '#1a1230');
  cloudBand(ctx, x - 16 * s, y - 54 * s, 204 * s, 68 * s, '#8c7aa8', '#4a3a63', '#241a3d');
  // Underlit belly where the lightning brews.
  glowDisc(ctx, x, y + 34 * s, 120 * s, 'rgba(255,200,90,0.5)', 'rgba(255,160,60,0)');
  ctx.save();
  ctx.translate(x, y + 30 * s);
  ctx.scale(s, s);
  ctx.shadowColor = '#ffd23f';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-34, 74);
  ctx.lineTo(-4, 74);
  ctx.lineTo(-26, 142);
  ctx.lineTo(52, 50);
  ctx.lineTo(16, 50);
  ctx.lineTo(44, 0);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, 0, 142, [[0, '#fffbe8'], [0.5, '#ffd23f'], [1, '#ff9500']]);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,240,180,0.9)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Rain streaks catching the dawn.
  ctx.strokeStyle = 'rgba(190,220,255,0.75)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (const dx of [-88, -58, 66, 94, -118, 122]) {
    const drop = ((t * 320 + dx * 7) % 52);
    ctx.beginPath();
    ctx.moveTo(dx, 26 + drop);
    ctx.lineTo(dx - 13, 66 + drop);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSea(ctx, scroll, t) {
  // Reflective dawn sea: deep plum-teal with a molten sun path.
  ctx.fillStyle = vgrad(ctx, 600, H, [[0, '#9c4a63'], [0.25, '#5e3568'], [1, '#24355e']]);
  ctx.fillRect(0, 600, W, H - 600);
  // Sun reflection column.
  const refl = ctx.createLinearGradient(SUN_X - 190, 0, SUN_X + 190, 0);
  refl.addColorStop(0, 'rgba(255,170,70,0)');
  refl.addColorStop(0.5, 'rgba(255,190,90,0.55)');
  refl.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = refl;
  ctx.fillRect(SUN_X - 190, 600, 380, H - 600);
  // Shimmering wave dashes.
  const rnd = seeded(77);
  for (let i = 0; i < 130; i++) {
    const gx = (rnd() * 1600 - (scroll * 0.35) % 1600 + 1600) % 1600 - 160;
    const gy = 612 + rnd() * 100;
    const nearSun = Math.max(0, 1 - Math.abs(gx - SUN_X) / 320);
    ctx.fillStyle = nearSun > 0.25
      ? `rgba(255,${190 + Math.round(nearSun * 50)},110,${0.35 + nearSun * 0.6})`
      : 'rgba(255,200,170,0.28)';
    const wdt = 14 + rnd() * 34 + nearSun * 26;
    ctx.beginPath();
    ctx.ellipse(gx, gy, wdt, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bright horizon line where sea meets sky.
  ctx.fillStyle = 'rgba(255,215,140,0.85)';
  ctx.fillRect(0, 604, W, 3);
}

const ROOF_DARK = ['#2a183f', '#331d47', '#241436'];
function litWindows(ctx, x, base, w, h, seed) {
  const rnd = seeded(seed);
  for (let wy = base - h + 16; wy < base - 14; wy += 24) {
    for (let wx = x - w / 2 + 12; wx < x + w / 2 - 10; wx += 24) {
      if (rnd() < 0.42) continue;
      ctx.fillStyle = rnd() < 0.75 ? '#ffd76a' : '#fff3c4';
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 9;
      ctx.fillRect(wx, wy, 10, 13);
      ctx.shadowBlur = 0;
    }
  }
}

export function drawHouse(ctx, x, base, w, h, i) {
  // Silhouette harbour house, windows glowing against the dawn.
  ctx.fillStyle = vgrad(ctx, base - h, base, [[0, '#3d2457'], [1, '#1d1233']]);
  ctx.fillRect(x - w / 2, base - h, w, h);
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 13, base - h);
  ctx.lineTo(x, base - h - w * 0.54);
  ctx.lineTo(x + w / 2 + 13, base - h);
  ctx.closePath();
  ctx.fillStyle = ROOF_DARK[i % ROOF_DARK.length];
  ctx.fill();
  // Gold rim on the roof's sunward slope.
  ctx.beginPath();
  ctx.moveTo(x, base - h - w * 0.54);
  ctx.lineTo(x + w / 2 + 13, base - h);
  ctx.strokeStyle = 'rgba(255,170,90,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#241436';
  ctx.fillRect(x + w / 4, base - h - w * 0.42, 13, 30);
  litWindows(ctx, x, base, w, h, 500 + i * 37 + Math.round(x));
  // Doorway spilling warm light.
  ctx.fillStyle = '#ffb347';
  ctx.shadowColor = '#ff9500';
  ctx.shadowBlur = 12;
  ctx.fillRect(x - 9, base - 36, 18, 36);
  ctx.shadowBlur = 0;
}

// Harbour town strung along the shore: silhouetted houses, a clock tower,
// festoon lights between rooftops, sailboats on the reflective water.
export function drawHarbour(ctx, cam, t) {
  const spacing = 216;
  const off = -((cam * 0.45) % spacing);
  const start = Math.floor(cam * 0.45 / spacing);
  for (let k = -1; k < 9; k++) {
    const i = start + k;
    const x = off + k * spacing + 84;
    const rnd = seeded(1000 + ((i % 97) + 97) % 97);
    const w = 86 + rnd() * 36;
    const h = 58 + rnd() * 48;
    if (((i % 7) + 7) % 7 === 3) {
      ctx.fillStyle = vgrad(ctx, 612 - 216, 612, [[0, '#452a63'], [1, '#1d1233']]);
      ctx.fillRect(x - 33, 612 - 154, 66, 154);
      ctx.beginPath();
      ctx.moveTo(x - 46, 612 - 154);
      ctx.lineTo(x, 612 - 222);
      ctx.lineTo(x + 46, 612 - 154);
      ctx.closePath();
      ctx.fillStyle = '#241436';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, 612 - 222);
      ctx.lineTo(x + 46, 612 - 154);
      ctx.strokeStyle = 'rgba(255,170,90,0.85)';
      ctx.lineWidth = 3;
      ctx.stroke();
      glowDisc(ctx, x, 612 - 120, 40, 'rgba(255,215,120,0.8)', 'rgba(255,170,70,0)');
      ctx.beginPath();
      ctx.arc(x, 612 - 120, 23, 0, Math.PI * 2);
      ctx.fillStyle = '#fff3c4';
      ctx.fill();
      ctx.strokeStyle = '#33204f';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, 612 - 120);
      ctx.lineTo(x, 612 - 136);
      ctx.moveTo(x, 612 - 120);
      ctx.lineTo(x + 13, 612 - 113);
      ctx.stroke();
      litWindows(ctx, x, 612, 60, 92, 900 + i);
    } else {
      drawHouse(ctx, x, 612, w, h, ((i % 11) + 11) % 11);
    }
    // Festoon string lights sagging between rooftops.
    ctx.strokeStyle = 'rgba(20,10,40,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, 612 - h - 4);
    ctx.quadraticCurveTo(x + spacing / 2, 612 - h + 30, x + spacing - w / 2, 612 - h - 4);
    ctx.stroke();
    const bulbCols = ['#ffd76a', '#ff8fab', '#7ae0d4', '#ffb347', '#ff6b6b'];
    for (let f = 0; f < 7; f++) {
      const u = (f + 0.5) / 7;
      const fx = x + w / 2 + u * (spacing - w);
      const fy = 612 - h - 4 + Math.sin(u * Math.PI) * 26 + 7;
      const c = bulbCols[(f + ((i % 5) + 5)) % bulbCols.length];
      glowDisc(ctx, fx, fy, 13, c, 'rgba(255,200,100,0)');
      ctx.beginPath();
      ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fffbe8';
      ctx.fill();
    }
  }
  // Sailboats: dark hulls, dawn-lit sails, reflections below.
  for (let k = 0; k < 4; k++) {
    const bx = ((k * 430 + 180 - cam * 0.55) % 1720 + 1720) % 1720 - 220;
    const by = 664 + (k % 2) * 24 + Math.sin(t * 2 + k * 2) * 4;
    ctx.save();
    ctx.translate(bx, by);
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.quadraticCurveTo(30, -44, 50, -8);
    ctx.lineTo(0, -8);
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, -80, -8, [[0, '#fff6e0'], [1, '#ffb08a']]);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -68);
    ctx.quadraticCurveTo(-28, -38, -42, -8);
    ctx.lineTo(-6, -8);
    ctx.closePath();
    ctx.fillStyle = k % 2 ? '#ff8fab' : '#7ae0d4';
    ctx.fill();
    ctx.strokeStyle = '#1d1233';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.lineTo(0, -4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-56, 0);
    ctx.lineTo(62, 0);
    ctx.lineTo(40, 24);
    ctx.lineTo(-36, 24);
    ctx.closePath();
    ctx.fillStyle = '#1d1233';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,190,110,0.5)';
    ctx.fillRect(-40, 28, 84, 3);
    ctx.restore();
  }
}

export function drawBalloon(ctx, x, y, s, i, t) {
  const bob = Math.sin(t * 1.4 + i * 1.7) * 8;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  const palettes = [
    ['#e01e37', '#ffd23f'], ['#0e7c86', '#fff3d6'],
    ['#7a2e8c', '#ff8fab'], ['#ff7a45', '#fff3d6'],
  ];
  const [a, b] = palettes[i % palettes.length];
  glowDisc(ctx, 0, 0, 96, 'rgba(255,200,110,0.35)', 'rgba(255,170,70,0)');
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 68, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = a;
  ctx.fillRect(-60, -70, 120, 140);
  ctx.fillStyle = b;
  ctx.fillRect(-20, -70, 40, 140);
  ctx.fillRect(-60, -70, 15, 140);
  ctx.fillRect(45, -70, 15, 140);
  // Cylindrical shading + sunward highlight.
  ctx.fillStyle = hgrad(ctx, -58, 58, [
    [0, 'rgba(20,8,40,0.55)'], [0.35, 'rgba(20,8,40,0)'],
    [0.72, 'rgba(255,230,170,0.35)'], [1, 'rgba(120,30,40,0.45)'],
  ]);
  ctx.fillRect(-60, -70, 120, 140);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 68, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(27,16,53,0.85)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.strokeStyle = '#2a183f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 54); ctx.lineTo(-16, 90);
  ctx.moveTo(30, 54); ctx.lineTo(16, 90);
  ctx.stroke();
  ctx.fillStyle = vgrad(ctx, 90, 124, [[0, '#8c5a2b'], [1, '#4a2c14']]);
  ctx.fillRect(-23, 90, 46, 34);
  ctx.strokeStyle = 'rgba(27,16,53,0.8)';
  ctx.strokeRect(-23, 90, 46, 34);
  ctx.fillStyle = '#fff6e0';
  ctx.fillRect(-13, 74, 26, 18);
  ctx.strokeRect(-13, 74, 26, 18);
  ctx.restore();
}

// The destination: a giant shaded lighthouse on a dark point, its lamp
// sweeping twin beams through the dawn.
export function drawLighthouse(ctx, x, base, s, t) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(s, s);
  // Dark headland with a gold-rimmed crest.
  ctx.beginPath();
  ctx.moveTo(-196, 14);
  ctx.quadraticCurveTo(-90, -96, 8, -100);
  ctx.quadraticCurveTo(118, -102, 196, 14);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -100, 14, [[0, '#3d2457'], [1, '#170d2b']]);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-196, 14);
  ctx.quadraticCurveTo(-90, -96, 8, -100);
  ctx.quadraticCurveTo(118, -102, 196, 14);
  ctx.strokeStyle = 'rgba(255,170,90,0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  drawHouse(ctx, -122, -36, 94, 76, 1);
  // Tower: five shaded bands, cylindrical light from the sun side.
  const bands = 5, bh = 64;
  for (let i = 0; i < bands; i++) {
    const wBot = 100 - i * 7, wTop = 100 - (i + 1) * 7;
    const yBot = -72 - i * bh, yTop = yBot - bh;
    ctx.beginPath();
    ctx.moveTo(-wBot / 2, yBot);
    ctx.lineTo(wBot / 2, yBot);
    ctx.lineTo(wTop / 2, yTop);
    ctx.lineTo(-wTop / 2, yTop);
    ctx.closePath();
    ctx.fillStyle = i % 2
      ? hgrad(ctx, -wBot / 2, wBot / 2, [[0, '#7a0c2e'], [0.45, '#e01e37'], [0.8, '#ff7a6b'], [1, '#a4133c']])
      : hgrad(ctx, -wBot / 2, wBot / 2, [[0, '#b8a8c8'], [0.45, '#fff6e0'], [0.8, '#ffffff'], [1, '#e8c8a8']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(27,16,53,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.fillStyle = '#ffd76a';
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 12;
      ctx.fillRect(-12, yTop + 20, 24, 30);
      ctx.shadowBlur = 0;
      ctx.strokeRect(-12, yTop + 20, 24, 30);
    }
  }
  const topY = -72 - bands * bh;
  // Gallery, glowing lamp room, dark roof.
  ctx.fillStyle = '#241436';
  ctx.fillRect(-54, topY - 16, 108, 18);
  glowDisc(ctx, 0, topY - 54, 110, 'rgba(255,220,130,0.85)', 'rgba(255,170,70,0)');
  ctx.beginPath();
  ctx.arc(0, topY - 54, 39, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, topY - 93, topY - 15, [[0, '#fffbe8'], [1, '#ffb347']]);
  ctx.fill();
  ctx.strokeStyle = '#241436';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, topY - 93); ctx.lineTo(0, topY - 15);
  ctx.moveTo(-39, topY - 54); ctx.lineTo(39, topY - 54);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-54, topY - 84);
  ctx.lineTo(0, topY - 146);
  ctx.lineTo(54, topY - 84);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, topY - 146, topY - 84, [[0, '#a4133c'], [1, '#4a0c24']]);
  ctx.fill();
  ctx.stroke();
  // Sweeping beacon beams.
  ctx.save();
  ctx.globalAlpha = 0.5 + Math.sin(t * 3) * 0.14;
  for (const dir of [-1, 1]) {
    const bg = ctx.createLinearGradient(0, topY - 54, dir * 360, topY - 54);
    bg.addColorStop(0, 'rgba(255,235,170,0.85)');
    bg.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, topY - 54);
    ctx.lineTo(dir * 360, topY - 168);
    ctx.lineTo(dir * 360, topY + 44);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

export function drawIsland(ctx, x, kind, scale = 1) {
  const base = 624;
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-182, 10);
  ctx.quadraticCurveTo(-80, -118, 6, -122);
  ctx.quadraticCurveTo(108, -124, 184, 10);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -122, 10, [[0, '#3d2457'], [1, '#170d2b']]);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-182, 10);
  ctx.quadraticCurveTo(-80, -118, 6, -122);
  ctx.quadraticCurveTo(108, -124, 184, 10);
  ctx.strokeStyle = 'rgba(255,170,90,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (kind === 'village') {
    drawHouse(ctx, -104, -46, 96, 84, 0);
    drawHouse(ctx, 0, -72, 108, 104, 2);
    drawHouse(ctx, 104, -42, 92, 78, 3);
  } else {
    // Palm silhouettes with ember-lit frond edges.
    for (const px of [-92, 2, 96]) {
      ctx.strokeStyle = '#170d2b';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, -32);
      ctx.quadraticCurveTo(px + 14, -100, px + 34, -140);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = -0.15 - i * 0.52;
        ctx.strokeStyle = '#1d1233';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(px + 34, -140);
        ctx.quadraticCurveTo(
          px + 34 + Math.cos(a) * 50, -140 + Math.sin(a) * 50 - 18,
          px + 34 + Math.cos(a) * 88, -140 + Math.sin(a) * 88 + 16,
        );
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,150,90,0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px + 34, -143);
        ctx.quadraticCurveTo(
          px + 34 + Math.cos(a) * 50, -143 + Math.sin(a) * 50 - 18,
          px + 34 + Math.cos(a) * 88, -143 + Math.sin(a) * 88 + 16,
        );
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawRing(ctx, x, y, r, done, t) {
  // Molten-gold torus with a halo and orbiting sparkles.
  const pulse = 1 + Math.sin(t * 4 + x * 0.01) * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  glowDisc(ctx, 0, 0, r * 1.75, done ? 'rgba(80,255,190,0.4)' : 'rgba(255,195,80,0.5)', 'rgba(255,170,70,0)');
  ctx.shadowColor = done ? '#2ee6a8' : '#ffb347';
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.lineWidth = 26;
  if (ctx.createConicGradient) {
    const cg = ctx.createConicGradient(t * 0.9, 0, 0);
    if (done) {
      cg.addColorStop(0, '#0e9c6e'); cg.addColorStop(0.3, '#7dffd4');
      cg.addColorStop(0.55, '#0e9c6e'); cg.addColorStop(0.8, '#c8ffe9');
      cg.addColorStop(1, '#0e9c6e');
    } else {
      cg.addColorStop(0, '#b8640a'); cg.addColorStop(0.28, '#ffd76a');
      cg.addColorStop(0.5, '#ff9500'); cg.addColorStop(0.78, '#fff3c4');
      cg.addColorStop(1, '#b8640a');
    }
    ctx.strokeStyle = cg;
  } else {
    ctx.strokeStyle = done ? '#2ee6a8' : '#ffb347';
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Bright inner rim.
  ctx.beginPath();
  ctx.arc(0, 0, r - 14, 0, Math.PI * 2);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(255,246,220,0.95)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(120,60,10,0.65)';
  ctx.stroke();
  // Sparkles riding the ring.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.9;
    const sx = Math.cos(a) * r, sy = Math.sin(a) * r;
    glowDisc(ctx, sx, sy, 17, 'rgba(255,240,190,0.95)', 'rgba(255,200,100,0)');
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawLetter(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3 + x * 0.02) * 7);
  ctx.rotate(Math.sin(t * 2.2 + x * 0.01) * 0.14);
  ctx.scale(s, s);
  glowDisc(ctx, 0, 0, 86, 'rgba(255,215,140,0.55)', 'rgba(255,190,100,0)');
  ctx.shadowColor = 'rgba(20,8,40,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = vgrad(ctx, -34, 34, [[0, '#fffdf4'], [1, '#ffe3b8']]);
  ctx.beginPath();
  ctx.roundRect(-50, -34, 100, 68, 7);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // Airmail border stripes.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-50, -34, 100, 68, 7);
  ctx.clip();
  for (let i = -6; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#e01e37' : '#1d4e9c';
    ctx.save();
    ctx.translate(i * 17, -40);
    ctx.rotate(0.6);
    ctx.fillRect(-5, 0, 10, 16);
    ctx.fillRect(-5, 68, 10, 16);
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,50,20,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-50, -34, 100, 68, 7);
  ctx.stroke();
  // Flap fold lines.
  ctx.beginPath();
  ctx.moveTo(-50, -34);
  ctx.lineTo(0, 12);
  ctx.lineTo(50, -34);
  ctx.moveTo(-50, 34);
  ctx.lineTo(-8, 2);
  ctx.moveTo(50, 34);
  ctx.lineTo(8, 2);
  ctx.strokeStyle = 'rgba(150,100,60,0.7)';
  ctx.stroke();
  // Glowing wax seal.
  glowDisc(ctx, 0, 4, 30, 'rgba(255,90,90,0.7)', 'rgba(255,90,90,0)');
  ctx.beginPath();
  ctx.arc(0, 4, 15, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -11, 19, [[0, '#ff5964'], [1, '#a4133c']]);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 0, 5);
  ctx.restore();
}

export function drawBird(ctx, x, y, s, t) {
  const flap = Math.sin(t * 9 + x * 0.05) * 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#170d2b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, flap);
  ctx.quadraticCurveTo(-14, -14, 0, 0);
  ctx.quadraticCurveTo(14, -14, 38, flap);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,170,90,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-38, flap - 3);
  ctx.quadraticCurveTo(-14, -17, 0, -3);
  ctx.quadraticCurveTo(14, -17, 38, flap - 3);
  ctx.stroke();
  ctx.restore();
}

// The hero: a huge metallic-red mail biplane caught in golden rim light —
// shaded fuselage with panel lines and rivets, ribbed cream wings, a
// streaming scarf, leather satchel, glass-goggled pilot and a
// motion-blurred propeller.
export function drawPlane(ctx, x, y, tilt, t, hurt = false, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  if (hurt && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.55;

  // Warm halo so the aircraft lifts off the sky.
  glowDisc(ctx, 0, -10, 330, 'rgba(255,205,120,0.34)', 'rgba(255,170,80,0)');

  // Tail fin and rear wing, gold-tipped.
  ctx.beginPath();
  ctx.moveTo(-196, -4);
  ctx.lineTo(-248, -106);
  ctx.lineTo(-178, -110);
  ctx.lineTo(-136, -16);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -110, -4, [[0, '#ff5964'], [1, '#8c0f2e']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,8,30,0.7)';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-248, -106);
  ctx.lineTo(-178, -110);
  ctx.lineTo(-188, -82);
  ctx.lineTo(-234, -78);
  ctx.closePath();
  ctx.fillStyle = '#ffd23f';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-192, 18, 66, 18, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, 0, 36, [[0, '#fff6e0'], [1, '#e8a87a']]);
  ctx.fill();
  ctx.stroke();

  // Fuselage: metallic red, molten highlight along the spine.
  const body = new Path2D();
  body.moveTo(-222, 6);
  body.quadraticCurveTo(-122, -58, 30, -62);
  body.quadraticCurveTo(172, -60, 212, -6);
  body.quadraticCurveTo(220, 36, 152, 56);
  body.quadraticCurveTo(0, 80, -152, 52);
  body.quadraticCurveTo(-218, 36, -222, 6);
  body.closePath();
  ctx.fillStyle = vgrad(ctx, -62, 80, [
    [0, '#ff9a6b'], [0.28, '#f43f4e'], [0.62, '#c9184a'], [1, '#5e0a2e'],
  ]);
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  // Specular spine streak.
  ctx.fillStyle = 'rgba(255,235,200,0.55)';
  ctx.beginPath();
  ctx.ellipse(10, -44, 190, 17, -0.03, 0, Math.PI * 2);
  ctx.fill();
  // Cream belly band with a gold pinstripe.
  ctx.beginPath();
  ctx.moveTo(-210, 34);
  ctx.quadraticCurveTo(0, 74, 196, 28);
  ctx.lineTo(196, 84);
  ctx.lineTo(-210, 84);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, 28, 84, [[0, '#fff6e0'], [1, '#e8b88a']]);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-210, 34);
  ctx.quadraticCurveTo(0, 74, 196, 28);
  ctx.stroke();
  // Panel lines and rivets.
  ctx.strokeStyle = 'rgba(70,8,32,0.5)';
  ctx.lineWidth = 2.5;
  for (const px of [-150, -70, 30, 118]) {
    ctx.beginPath();
    ctx.moveTo(px, -56);
    ctx.quadraticCurveTo(px + 12, 0, px, 62);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.8)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(-190 + i * 25, 22 + Math.sin(i) * 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,8,30,0.75)';
  ctx.lineWidth = 3.5;
  ctx.stroke(body);
  // Golden rim light on the spine.
  ctx.beginPath();
  ctx.moveTo(-218, 2);
  ctx.quadraticCurveTo(-122, -58, 30, -62);
  ctx.quadraticCurveTo(172, -60, 212, -6);
  ctx.strokeStyle = 'rgba(255,215,140,0.95)';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Roundel: gold star on deep navy.
  ctx.save();
  ctx.translate(100, -8);
  ctx.beginPath();
  ctx.arc(0, 0, 37, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -37, 37, [[0, '#2a3a7d'], [1, '#101a45']]);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? 13 : 29;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -29, 29, [[0, '#ffe98f'], [1, '#ff9500']]);
  ctx.fill();
  ctx.restore();

  // Leather mail satchel, letters poking out.
  ctx.save();
  ctx.translate(-104, 30);
  ctx.scale(0.82, 0.82);
  ctx.rotate(0.06);
  ctx.fillStyle = '#fff6e0';
  ctx.fillRect(-36, -58, 42, 34);
  ctx.strokeStyle = 'rgba(90,50,20,0.7)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-36, -58, 42, 34);
  ctx.fillStyle = '#ffe3ec';
  ctx.fillRect(2, -64, 40, 36);
  ctx.strokeRect(2, -64, 40, 36);
  ctx.beginPath();
  ctx.roundRect(-56, -32, 112, 82, 17);
  ctx.fillStyle = vgrad(ctx, -32, 50, [[0, '#b07a3f'], [0.5, '#8c5a2b'], [1, '#4a2c14']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.8)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = vgrad(ctx, -32, -6, [[0, '#c98f4e'], [1, '#7a4a20']]);
  ctx.beginPath();
  ctx.roundRect(-56, -32, 112, 27, 13);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 9, 14, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -5, 23, [[0, '#ffe98f'], [1, '#ff9500']]);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Lower wing, struts, big upper wing — ribbed, shaded, red-tipped.
  function wing(cx, cy, rx, ry, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = vgrad(ctx, -ry, ry, [[0, '#fffbe8'], [0.55, '#ffe3b8'], [1, '#e89a6b']]);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(160,90,50,0.28)';
    ctx.lineWidth = 3;
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo(i * rx / 7.5, -ry);
      ctx.lineTo(i * rx / 7.5, ry);
      ctx.stroke();
    }
    ctx.fillStyle = vgrad(ctx, -rx, rx, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,170,90,0.35)']]);
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(90,40,20,0.65)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }
  wing(54, 78, 148, 28, 0.05);
  ctx.strokeStyle = '#2a183f';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const sx of [-26, 120]) {
    for (const [y0, y1] of [[-102, -50], [40, 68]]) {
      ctx.beginPath();
      ctx.moveTo(sx - 8 + (y0 + 102) * 0.05, y0);
      ctx.lineTo(sx - 8 + (y1 + 102) * 0.05, y1);
      ctx.stroke();
    }
  }
  wing(46, -118, 190, 32, -0.03);
  // Streaming scarf with folded shading.
  const wave = Math.sin(t * 11) * 13;
  ctx.beginPath();
  ctx.moveTo(-56, -64);
  ctx.quadraticCurveTo(-150, -84 + wave, -224, -72 + wave * 1.7);
  ctx.lineTo(-216, -52 + wave * 1.7);
  ctx.quadraticCurveTo(-140, -54 + wave, -54, -46);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -96, -28, [[0, '#ffb347'], [0.55, '#ff7a45'], [1, '#c94b2e']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,20,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-62, -61);
  ctx.quadraticCurveTo(-148, -81 + wave, -216, -65 + wave * 1.7);
  ctx.stroke();


  // Pilot: leather helmet, reflective goggles, determined grin.
  ctx.beginPath();
  ctx.arc(-34, -64, 42, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -106, -22, [[0, '#ffd9b0'], [1, '#e89a6b']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,20,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-34, -80, 43, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(-34, -72, -76, -82);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -119, -52, [[0, '#a06838'], [1, '#5e3a18']]);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#3d2410';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-76, -72);
  ctx.lineTo(8, -72);
  ctx.stroke();
  for (const gx of [-17, 17]) {
    ctx.beginPath();
    ctx.arc(-34 + gx, -68, 16, 0, Math.PI * 2);
    const glass = ctx.createRadialGradient(-40 + gx, -76, 2, -34 + gx, -68, 16);
    glass.addColorStop(0, '#fffbe8');
    glass.addColorStop(0.45, '#7ae0d4');
    glass.addColorStop(1, '#1d4e7d');
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = '#3d2410';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-24, -40, 14, 0.12 * Math.PI, 0.8 * Math.PI);
  ctx.strokeStyle = '#7a3a20';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  glowDisc(ctx, 4, -46, 13, 'rgba(255,110,110,0.65)', 'rgba(255,110,110,0)');

  // Gold cowling and motion-blurred propeller.
  ctx.beginPath();
  ctx.ellipse(202, 0, 37, 55, 0, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -55, 55, [[0, '#ffe98f'], [0.5, '#ffb347'], [1, '#b8640a']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,45,5,0.7)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.save();
  ctx.translate(242, 0);
  glowDisc(ctx, 0, 0, 138, 'rgba(255,230,190,0.28)', 'rgba(255,210,160,0)');
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 128, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,240,215,0.34)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,180,0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();
  const spin = t * 42;
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.rotate(spin + k * 0.5);
    ctx.globalAlpha = 0.32 - k * 0.09;
    for (const off of [0, Math.PI]) {
      ctx.save();
      ctx.rotate(off);
      ctx.beginPath();
      ctx.ellipse(0, -80, 16, 56, 0, 0, Math.PI * 2);
      ctx.fillStyle = vgrad(ctx, -136, -24, [[0, '#8c5a2b'], [1, '#4a2c14']]);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -18, 18, [[0, '#ff5964'], [1, '#8c0f2e']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,8,30,0.7)';
  ctx.stroke();
  glowDisc(ctx, -6, -7, 10, 'rgba(255,240,210,0.9)', 'rgba(255,240,210,0)');
  ctx.restore();

  // Landing gear.
  ctx.strokeStyle = '#2a183f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(68, 92);
  ctx.lineTo(98, 132);
  ctx.moveTo(144, 86);
  ctx.lineTo(114, 132);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(106, 144, 28, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, 116, 172, [[0, '#3d2f57'], [1, '#120a24']]);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(106, 144, 13, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, 131, 157, [[0, '#ffe98f'], [1, '#ff9500']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,45,5,0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

// Premium cockpit-instrument panel: dark translucent glass, gold rim.
export function pill(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,4,30,0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(h / 2, 26));
  ctx.fillStyle = vgrad(ctx, y, y + h, [
    [0, 'rgba(38,24,74,0.92)'], [0.5, 'rgba(22,13,48,0.9)'], [1, 'rgba(13,7,32,0.94)'],
  ]);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,195,90,0.95)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h * 0.42, Math.min(h / 2, 22));
  ctx.fillStyle = 'rgba(255,235,200,0.13)';
  ctx.fill();
  ctx.restore();
}

export function bigText(ctx, text, x, y, size, fill, align = 'center') {
  ctx.save();
  ctx.font = `900 ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(10,4,30,0.75)';
  ctx.shadowBlur = Math.max(4, size / 9);
  ctx.shadowOffsetY = Math.max(2, size / 18);
  ctx.lineWidth = Math.max(3, size / 14);
  ctx.strokeStyle = 'rgba(18,8,40,0.92)';
  ctx.strokeText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (fill === '#ffd23f' || fill === '#ffe98f') {
    ctx.fillStyle = vgrad(ctx, y - size / 2, y + size / 2, [
      [0, '#fffbe8'], [0.45, '#ffd76a'], [0.75, '#ffb347'], [1, '#ff8c42'],
    ]);
  } else {
    ctx.fillStyle = fill;
  }
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Poster title: molten-gold gradient lettering with a deep drop shadow.
export function posterText(ctx, text, x, y, size, tone = 'gold') {
  ctx.save();
  ctx.font = `900 ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(12,4,36,0.85)';
  ctx.shadowBlur = size / 7;
  ctx.shadowOffsetY = size / 14;
  ctx.lineWidth = size / 11;
  ctx.strokeStyle = '#2a1040';
  ctx.strokeText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const stops = tone === 'gold'
    ? [[0, '#fffbe8'], [0.38, '#ffd76a'], [0.68, '#ff9a3c'], [1, '#e85d2e']]
    : [[0, '#ffe3ec'], [0.4, '#ff8fab'], [0.72, '#f43f6e'], [1, '#a4133c']];
  ctx.fillStyle = vgrad(ctx, y - size / 2, y + size / 2, stops);
  ctx.fillText(text, x, y);
  // Bright top sheen.
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = vgrad(ctx, y - size / 2, y - size / 8, [
    [0, 'rgba(255,255,255,0.95)'], [1, 'rgba(255,255,255,0)'],
  ]);
  ctx.fillText(text, x, y);
  ctx.restore();
}
