// Sunrise Courier — all scenery and actors are drawn with thick navy
// outlines and saturated dawn colours so every shape reads at a glance,
// even shrunk to a thumbnail.
export const INK = '#1d4e79';
export const W = 1280;
export const H = 720;

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function outline(ctx, width = 6) {
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fffef4');
  g.addColorStop(0.45, '#fffdf2');
  g.addColorStop(0.78, '#f2fcf6');
  g.addColorStop(1, '#e4faf3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Rising sun with fat rays, top right.
  const sx = 1090, sy = 138;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(t * 0.02);
  ctx.fillStyle = '#ffd23f';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(86, -17);
    ctx.lineTo(152, 0);
    ctx.lineTo(86, 17);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(sx, sy, 88, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  outline(ctx, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx, sy, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0a6';
  ctx.fill();
}

export function drawCloud(ctx, x, y, s, tone = '#ffffff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(-52, 14, 38, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(-18, -16, 44, Math.PI * 0.95, Math.PI * 1.95);
  ctx.arc(34, -8, 40, Math.PI * 1.1, Math.PI * 2.05);
  ctx.arc(58, 16, 32, Math.PI * 1.45, Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = tone;
  ctx.fill();
  outline(ctx, 6);
  ctx.stroke();
  ctx.restore();
}

export function drawStorm(ctx, x, y, s, t) {
  drawCloud(ctx, x, y, s, '#eae5fc');
  ctx.save();
  ctx.translate(x, y + 34 * s);
  ctx.scale(s, s);
  // Lightning bolt, big and unmistakable.
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(-22, 52);
  ctx.lineTo(-2, 52);
  ctx.lineTo(-16, 96);
  ctx.lineTo(30, 38);
  ctx.lineTo(8, 38);
  ctx.lineTo(28, 0);
  ctx.closePath();
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  outline(ctx, 5);
  ctx.stroke();
  // Rain streaks.
  ctx.strokeStyle = '#3a86ff';
  ctx.lineWidth = 6;
  for (const dx of [-56, -34, 44, 64]) {
    const drop = ((t * 260 + dx * 7) % 44);
    ctx.beginPath();
    ctx.moveTo(dx, 26 + drop);
    ctx.lineTo(dx - 10, 58 + drop);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSea(ctx, scroll, t) {
  ctx.fillStyle = '#b8f7ee';
  ctx.fillRect(0, 612, W, H - 612);
  ctx.beginPath();
  ctx.moveTo(0, 612);
  for (let x = 0; x <= W; x += 32) {
    ctx.lineTo(x, 612 + Math.sin((x + scroll * 0.6) / 46 + t * 1.6) * 7);
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fillStyle = '#cdfaf2';
  ctx.fill();
  outline(ctx, 5);
  ctx.beginPath();
  ctx.moveTo(0, 614);
  for (let x = 0; x <= W; x += 32) {
    ctx.lineTo(x, 614 + Math.sin((x + scroll * 0.6) / 46 + t * 1.6) * 7);
  }
  ctx.stroke();
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const rnd = seeded(77);
  for (let i = 0; i < 46; i++) {
    const gx = (rnd() * 1600 - (scroll * 0.35) % 1600 + 1600) % 1600 - 160;
    const gy = 636 + rnd() * 66;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 16 + rnd() * 20, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawIsland(ctx, x, kind) {
  const base = 624;
  ctx.save();
  ctx.translate(x, base);
  // Sandy shore then a fat green hill.
  ctx.beginPath();
  ctx.ellipse(0, 8, 190, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffedbe';
  ctx.fill();
  outline(ctx, 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-160, 6);
  ctx.quadraticCurveTo(-70, -104, 6, -108);
  ctx.quadraticCurveTo(96, -110, 162, 6);
  ctx.closePath();
  ctx.fillStyle = '#c2f2b4';
  ctx.fill();
  ctx.stroke();

  if (kind === 'lighthouse') {
    ctx.translate(16, -96);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#ff6b8a';
      ctx.fillRect(-26 + i * 2, -i * 44 - 44, 52 - i * 4, 44);
      outline(ctx, 5);
      ctx.strokeRect(-26 + i * 2, -i * 44 - 44, 52 - i * 4, 44);
    }
    ctx.beginPath();
    ctx.moveTo(-34, -176);
    ctx.lineTo(0, -222);
    ctx.lineTo(34, -176);
    ctx.closePath();
    ctx.fillStyle = '#1d4e79';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -162, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe66d';
    ctx.fill();
    outline(ctx, 5);
    ctx.stroke();
  } else if (kind === 'village') {
    const houses = [[-96, -58, '#ff8fa3'], [-22, -84, '#ffd166'], [58, -62, '#7bdff2']];
    for (const [hx, hy, wall] of houses) {
      ctx.fillStyle = wall;
      ctx.fillRect(hx - 34, hy, 68, 54);
      outline(ctx, 5);
      ctx.strokeRect(hx - 34, hy, 68, 54);
      ctx.beginPath();
      ctx.moveTo(hx - 44, hy);
      ctx.lineTo(hx, hy - 38);
      ctx.lineTo(hx + 44, hy);
      ctx.closePath();
      ctx.fillStyle = '#f2545f';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hx - 11, hy + 18, 22, 36);
      ctx.strokeRect(hx - 11, hy + 18, 22, 36);
    }
  } else {
    // Palm trees.
    for (const px of [-84, 4, 88]) {
      ctx.strokeStyle = '#b07d52';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(px, -30);
      ctx.quadraticCurveTo(px + 14, -92, px + 30, -128);
      ctx.stroke();
      ctx.strokeStyle = '#43b96f';
      ctx.lineWidth = 11;
      for (let i = 0; i < 5; i++) {
        const a = -0.25 - i * 0.55;
        ctx.beginPath();
        ctx.moveTo(px + 30, -128);
        ctx.quadraticCurveTo(
          px + 30 + Math.cos(a) * 46, -128 + Math.sin(a) * 46 - 16,
          px + 30 + Math.cos(a) * 78, -128 + Math.sin(a) * 78 + 12,
        );
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawRing(ctx, x, y, r, done, t) {
  const pulse = 1 + Math.sin(t * 4 + x * 0.01) * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.lineWidth = 26;
  ctx.strokeStyle = done ? '#2ee6b5' : '#ffd23f';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
  outline(ctx, 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r - 14, 0, Math.PI * 2);
  ctx.stroke();
  // Sparkle studs around the hoop.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.7;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 7, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLetter(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3 + x * 0.02) * 7);
  ctx.rotate(Math.sin(t * 2.2 + x * 0.01) * 0.14);
  ctx.scale(s, s);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-46, -30, 92, 60);
  outline(ctx, 6);
  ctx.strokeRect(-46, -30, 92, 60);
  ctx.beginPath();
  ctx.moveTo(-46, -30);
  ctx.lineTo(0, 10);
  ctx.lineTo(46, -30);
  ctx.stroke();
  // Red stamp with a tiny sun.
  ctx.fillStyle = '#ff6b8a';
  ctx.fillRect(22, -24, 18, 18);
  outline(ctx, 3);
  ctx.strokeRect(22, -24, 18, 18);
  ctx.beginPath();
  ctx.arc(31, -15, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe66d';
  ctx.fill();
  ctx.restore();
}

export function drawBird(ctx, x, y, s, t) {
  const flap = Math.sin(t * 9 + x * 0.05) * 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-34, flap);
  ctx.quadraticCurveTo(-12, -12, 0, 0);
  ctx.quadraticCurveTo(12, -12, 34, flap);
  ctx.stroke();
  ctx.restore();
}

// The hero: a huge red mail biplane, roughly 460px nose to tail, so the
// pilot, scarf, mail satchel and spinning propeller all stay readable.
export function drawPlane(ctx, x, y, tilt, t, hurt = false, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  if (hurt && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.55;

  // Streaming scarf behind the pilot.
  ctx.beginPath();
  const wave = Math.sin(t * 11) * 12;
  ctx.moveTo(-58, -64);
  ctx.quadraticCurveTo(-150, -84 + wave, -216, -58 + wave * 1.6);
  ctx.lineTo(-208, -30 + wave * 1.6);
  ctx.quadraticCurveTo(-140, -48 + wave, -56, -38);
  ctx.closePath();
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  outline(ctx, 6);
  ctx.stroke();

  // Tail fin and rear wing.
  ctx.beginPath();
  ctx.moveTo(-196, -6);
  ctx.lineTo(-238, -96);
  ctx.lineTo(-176, -100);
  ctx.lineTo(-138, -18);
  ctx.closePath();
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-188, 16, 62, 17, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.stroke();

  // Fuselage: fat red body tapering to the tail.
  ctx.beginPath();
  ctx.moveTo(-218, 6);
  ctx.quadraticCurveTo(-120, -52, 30, -56);
  ctx.quadraticCurveTo(168, -54, 206, -6);
  ctx.quadraticCurveTo(214, 34, 150, 52);
  ctx.quadraticCurveTo(0, 76, -150, 48);
  ctx.quadraticCurveTo(-214, 34, -218, 6);
  ctx.closePath();
  ctx.fillStyle = '#f2545f';
  ctx.fill();
  outline(ctx, 8);
  ctx.stroke();
  // Cream belly stripe.
  ctx.beginPath();
  ctx.moveTo(-196, 30);
  ctx.quadraticCurveTo(0, 66, 176, 26);
  ctx.quadraticCurveTo(120, 56, -40, 62);
  ctx.quadraticCurveTo(-160, 54, -196, 30);
  ctx.closePath();
  ctx.fillStyle = '#fff3d6';
  ctx.fill();

  // Mail satchel with letters poking out, strapped to the side.
  ctx.save();
  ctx.translate(-96, 22);
  ctx.rotate(0.06);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-34, -52, 40, 30);
  outline(ctx, 5);
  ctx.strokeRect(-34, -52, 40, 30);
  ctx.fillStyle = '#ffe9ec';
  ctx.fillRect(2, -58, 38, 32);
  ctx.strokeRect(2, -58, 38, 32);
  ctx.beginPath();
  ctx.roundRect(-52, -30, 104, 76, 16);
  ctx.fillStyle = '#b07d52';
  ctx.fill();
  outline(ctx, 7);
  ctx.stroke();
  ctx.fillStyle = '#96684a';
  ctx.fillRect(-52, -30, 104, 24);
  ctx.strokeRect(-52, -30, 104, 24);
  ctx.beginPath();
  ctx.arc(0, 8, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  outline(ctx, 4);
  ctx.stroke();
  ctx.restore();

  // Lower wing, then struts, then the big upper wing.
  ctx.beginPath();
  ctx.ellipse(52, 74, 138, 26, 0.05, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  outline(ctx, 7);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  for (const sx of [-24, 118]) {
    ctx.beginPath();
    ctx.moveTo(sx, 58);
    ctx.lineTo(sx - 8, -96);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(44, -112, 176, 30, -0.03, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  outline(ctx, 8);
  ctx.stroke();
  // Red wing tips.
  for (const tx of [-118, 204]) {
    ctx.beginPath();
    ctx.ellipse(tx, -114, 26, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f2545f';
    ctx.fill();
    outline(ctx, 5);
    ctx.stroke();
  }

  // Pilot: helmet, goggles, grin.
  ctx.beginPath();
  ctx.arc(-34, -62, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#ffcf9f';
  ctx.fill();
  outline(ctx, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-34, -74, 41, Math.PI * 0.95, Math.PI * 2.02);
  ctx.quadraticCurveTo(-34, -52, -75, -66);
  ctx.closePath();
  ctx.fillStyle = '#b07d52';
  ctx.fill();
  ctx.stroke();
  for (const gx of [-16, 16]) {
    ctx.beginPath();
    ctx.arc(-34 + gx, -66, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#bdf0e8';
    ctx.fill();
    outline(ctx, 5);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-26, -40, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  outline(ctx, 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2, -44, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#ff8fa3';
  ctx.fill();

  // Nose cowling and the spinning propeller disc.
  ctx.beginPath();
  ctx.ellipse(196, 0, 34, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  outline(ctx, 7);
  ctx.stroke();
  ctx.save();
  ctx.translate(232, 0);
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 118, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
  outline(ctx, 5);
  ctx.stroke();
  const spin = t * 42;
  for (const off of [0, Math.PI]) {
    ctx.save();
    ctx.rotate(spin + off);
    ctx.beginPath();
    ctx.ellipse(0, -74, 15, 52, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#b07d52';
    ctx.fill();
    outline(ctx, 4);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#f2545f';
  ctx.fill();
  outline(ctx, 5);
  ctx.stroke();
  ctx.restore();

  // Landing gear.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(66, 88);
  ctx.lineTo(96, 128);
  ctx.moveTo(140, 82);
  ctx.lineTo(112, 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(104, 140, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#1d4e79';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(104, 140, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  outline(ctx, 4);
  ctx.stroke();
  ctx.restore();
}

export function pill(ctx, x, y, w, h, fill = '#ffffff') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(h / 2, 30));
  ctx.fillStyle = fill;
  ctx.fill();
  outline(ctx, 5);
  ctx.stroke();
}

export function bigText(ctx, text, x, y, size, fill, align = 'center') {
  ctx.save();
  ctx.font = `900 ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  // Dark letters on a light pill get a white halo (invisible on the pill,
  // so the glyph stays crisp); bright letters get the navy cartoon edge.
  const dark = [INK, '#e07b00', '#06a67e', '#c9184a'].includes(fill);
  ctx.lineWidth = dark ? 3 : Math.max(5, size / 11);
  ctx.strokeStyle = dark ? '#ffffff' : INK;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}
