const SIZE = 1024;
const TAU = Math.PI * 2;

function createCanvas(size = SIZE) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseColor(input, fallback = [128, 128, 128]) {
  if (Array.isArray(input)) return input;
  if (typeof input !== 'string') return fallback;
  const value = input.trim();
  if (value.startsWith('#')) {
    let hex = value.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length >= 6) {
      const n = parseInt(hex.slice(0, 6), 16);
      if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  const rgb = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return fallback;
}

function rgba(color, alpha = 1) {
  const [r, g, b] = parseColor(color);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

function mix(a, b, amount = 0.5) {
  const ca = parseColor(a);
  const cb = parseColor(b);
  const t = Math.max(0, Math.min(1, amount));
  const ch = (i) => Math.round(ca[i] + (cb[i] - ca[i]) * t);
  return [ch(0), ch(1), ch(2)];
}

function softBlob(ctx, x, y, radius, color, alpha = 1) {
  const gradient = ctx.createRadialGradient(x, y, radius * 0.02, x, y, radius);
  gradient.addColorStop(0, rgba(color, alpha));
  gradient.addColorStop(0.55, rgba(color, alpha * 0.65));
  gradient.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

function spiralStroke(ctx, rand, color, alpha, width, turns = 2.1, startRadius = 0) {
  const cx = 512 + (rand() - 0.5) * 360;
  const cy = 512 + (rand() - 0.5) * 360;
  const radius = 250 + rand() * 420;
  const startAngle = rand() * TAU;
  const dir = rand() > 0.5 ? 1 : -1;
  const wobble = 12 + rand() * 34;
  const phase = rand() * TAU;
  const inner = startRadius || radius * (0.05 + rand() * 0.22);
  ctx.save();
  ctx.beginPath();
  const steps = 110;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = startAngle + dir * t * Math.PI * turns;
    const r = inner + (radius - inner) * Math.pow(t, 0.86);
    const x = cx + Math.cos(angle) * r * 1.12 + Math.sin(t * 9 + phase) * wobble * t;
    const y = cy + Math.sin(angle) * r * 0.98 + Math.cos(t * 7 + phase) * wobble * t;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawBobaDot(ctx, x, y, r, rand) {
  const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.38, r * 0.08, x, y, r * 1.05);
  g.addColorStop(0, 'rgba(132, 86, 58, 0.98)');
  g.addColorStop(0.28, 'rgba(62, 34, 22, 0.98)');
  g.addColorStop(0.8, 'rgba(24, 13, 9, 0.98)');
  g.addColorStop(1, 'rgba(10, 6, 4, 0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 238, 214, ${0.32 + rand() * 0.3})`;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.33, y - r * 0.42, r * 0.24, r * 0.14, -0.6, 0, TAU);
  ctx.fill();
}

/**
 * Marbled liquid surface for the drink inside the cup.
 * Returns a 1024x1024 HTMLCanvasElement. Caller wraps it in THREE.CanvasTexture.
 */
export function marbleLiquidTexture(primary = '#7f9c45', secondary = '#f2f4d8', accent = '#cf4058') {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(20260417);

  const base = ctx.createLinearGradient(0, 0, 1024, 1024);
  base.addColorStop(0, rgba(mix(primary, secondary, 0.18), 1));
  base.addColorStop(0.45, rgba(primary, 1));
  base.addColorStop(1, rgba(mix(primary, '#1c2512', 0.28), 1));
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 24; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 190 + rand() * 420;
    softBlob(ctx, x, y, r, i % 3 === 0 ? accent : i % 2 ? secondary : mix(primary, accent, 0.35), 0.1 + rand() * 0.22);
  }

  for (let i = 0; i < 18; i += 1) {
    const tone = i % 4 === 0 ? accent : i % 3 === 0 ? mix(primary, '#10160a', 0.3) : mix(primary, secondary, 0.25 + rand() * 0.45);
    spiralStroke(ctx, rand, tone, 0.1 + rand() * 0.17, 46 + rand() * 118, 1.1 + rand() * 1.5);
  }

  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i += 1) {
    spiralStroke(ctx, rand, secondary, 0.16 + rand() * 0.26, 10 + rand() * 34, 0.9 + rand() * 1.25);
  }
  ctx.globalCompositeOperation = 'source-over';

  // Milk streaks — long, pale ribbons feathering through the liquid.
  for (let i = 0; i < 22; i += 1) {
    const milk = i % 3 === 0 ? '#ffffff' : mix(secondary, '#ffffff', 0.55 + rand() * 0.4);
    spiralStroke(ctx, rand, milk, 0.22 + rand() * 0.36, 4 + rand() * 16, 0.75 + rand() * 0.9, 180 + rand() * 160);
  }

  // Puree streaks — saturated veins and pools.
  for (let i = 0; i < 17; i += 1) {
    const tone = i % 3 === 0 ? mix(accent, '#5b1021', 0.28) : mix(accent, primary, 0.2 + rand() * 0.3);
    spiralStroke(ctx, rand, tone, 0.24 + rand() * 0.38, 8 + rand() * 34, 0.65 + rand() * 0.95, 90 + rand() * 160);
  }

  for (let i = 0; i < 14; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 22 + rand() * 70;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, rgba(accent, 0.72));
    g.addColorStop(0.5, rgba(mix(accent, primary, 0.25), 0.42));
    g.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  // Pulp specks.
  for (let i = 0; i < 760; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 0.8 + rand() * 4.6;
    const color = rand() > 0.5 ? accent : rand() > 0.4 ? secondary : mix(primary, '#1a2110', 0.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * TAU);
    ctx.fillStyle = rgba(color, 0.14 + rand() * 0.34);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * (0.6 + rand() * 1.4), r * 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Boba dots, slightly clustered toward the edges so a few are visible around the rim.
  for (let i = 0; i < 48; i += 1) {
    const edgeBias = rand() > 0.45;
    let x = rand() * SIZE;
    let y = rand() * SIZE;
    if (edgeBias) {
      const angle = rand() * TAU;
      const radius = 280 + rand() * 250;
      x = 512 + Math.cos(angle) * radius;
      y = 512 + Math.sin(angle) * radius;
    }
    const r = 9 + rand() * 8;
    const squash = 0.7 + rand() * 0.25;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, squash);
    drawBobaDot(ctx, 0, 0, r, rand);
    ctx.restore();
  }

  const sheen = ctx.createRadialGradient(340, 280, 10, 512, 512, 700);
  sheen.addColorStop(0, 'rgba(255, 255, 230, 0.22)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(1, 'rgba(8, 12, 5, 0.34)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, SIZE, SIZE);

  return canvas;
}

/**
 * Transparent wrap label with editorial serif brand print.
 * The alpha background lets the drink show through the PET.
 */
export function cupLabelTexture(text = 'ChillChaska') {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, SIZE, SIZE);

  const ink = '#23301c';
  const softInk = 'rgba(35, 48, 28, 0.78)';
  const brand = (text || 'ChillChaska').trim();

  ctx.save();
  ctx.strokeStyle = 'rgba(35, 48, 28, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(170, 196);
  ctx.lineTo(854, 196);
  ctx.moveTo(220, 858);
  ctx.lineTo(804, 858);
  ctx.stroke();

  ctx.fillStyle = softInk;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 27px Manrope, Inter, Arial, sans-serif';
  ctx.fillText('S M A L L   B A T C H   ·   V I R A R   E A S T', 512, 156);

  // Fitted editorial wordmark.
  let fontSize = 188;
  const family = '"Instrument Serif", Georgia, "Times New Roman", serif';
  ctx.font = `italic 500 ${fontSize}px ${family}`;
  let width = ctx.measureText(brand).width;
  const maxWidth = 820;
  if (width > maxWidth) {
    fontSize = Math.max(84, Math.floor((fontSize * maxWidth) / width));
    ctx.font = `italic 500 ${fontSize}px ${family}`;
    width = ctx.measureText(brand).width;
  }

  ctx.fillStyle = ink;
  ctx.shadowColor = 'rgba(20, 26, 14, 0.18)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.fillText(brand, 512 + (width > maxWidth ? 0 : 0), 470);
  ctx.shadowColor = 'transparent';

  // Small botanical flourish either side of the wordmark.
  const leaf = (baseX, baseY, flip = 1) => {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(flip, 1);
    ctx.strokeStyle = 'rgba(35, 48, 28, 0.7)';
    ctx.fillStyle = 'rgba(35, 48, 28, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(28, -20, 54, -12, 76, -32);
    ctx.stroke();
    [[22, -16, -0.7], [42, -24, -0.45], [58, -30, -0.8]].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 6, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  };
  leaf(114, 512, 1);
  leaf(910, 512, -1);

  ctx.fillStyle = ink;
  ctx.font = '600 30px Manrope, Inter, Arial, sans-serif';
  ctx.fillText('S I P .   R E F R E S H .   R E P E A T', 512, 632);

  ctx.strokeStyle = 'rgba(35, 48, 28, 0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(512, 756, 48, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(512, 756, 39, 0, TAU);
  ctx.strokeStyle = 'rgba(35, 48, 28, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = ink;
  ctx.font = `italic 500 34px ${family}`;
  ctx.fillText('cc', 512, 756);

  ctx.fillStyle = softInk;
  ctx.font = '600 22px Manrope, Inter, Arial, sans-serif';
  ctx.fillText('E S T .   2 0 2 4   ·   # L O V E J A N A', 512, 910);

  // Tiny print marks in the corners.
  ctx.fillStyle = 'rgba(35, 48, 28, 0.45)';
  ctx.font = '500 17px Manrope, Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('No. 04', 84, 236);
  ctx.textAlign = 'right';
  ctx.fillText('04 / 12', 940, 236);
  ctx.restore();

  return canvas;
}

/**
 * Condensation bump map: raised droplets with soft highlights and dark rims.
 */
export function condensationBumpTexture() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(9091);

  ctx.fillStyle = 'rgb(108, 108, 108)';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Fine mist so the surface never reads as flat plastic.
  for (let i = 0; i < 3600; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 1 + rand() * 5;
    const v = Math.round(104 + rand() * 28);
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.34)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  const drawDrop = (x, y, r, stretch = 1, streak = 0) => {
    const ox = [0, x - SIZE, x + SIZE, x];
    const oy = [0, y - SIZE, y + SIZE, y];
    for (let ix = 0; ix < 4; ix += 1) {
      for (let iy = 0; iy < 4; iy += 1) {
        const px = ox[ix];
        const py = oy[iy];
        if (px < -r * 2 || px > SIZE + r * 2 || py < -r * 4 || py > SIZE + r * 4) continue;
        if (streak > 0) {
          const sg = ctx.createLinearGradient(px, py - r - streak, px, py + r);
          sg.addColorStop(0, 'rgba(120, 120, 120, 0)');
          sg.addColorStop(0.5, 'rgba(142, 142, 142, 0.32)');
          sg.addColorStop(1, 'rgba(120, 120, 120, 0)');
          ctx.strokeStyle = sg;
          ctx.lineWidth = Math.max(2, r * 0.55);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py - r * 1.1 - streak);
          ctx.lineTo(px, py - r * 0.4);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, stretch);
        const g = ctx.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.05, 0, 0, r * 1.14);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        g.addColorStop(0.36, 'rgba(232, 232, 232, 0.95)');
        g.addColorStop(0.68, 'rgba(154, 154, 154, 0.9)');
        g.addColorStop(0.84, 'rgba(38, 38, 38, 0.92)');
        g.addColorStop(0.93, 'rgba(92, 92, 92, 0.65)');
        g.addColorStop(1, 'rgba(108, 108, 108, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // Larger, heavier droplets with a short condensation run above some of them.
  for (let i = 0; i < 96; i += 1) {
    const x = 35 + rand() * (SIZE - 70);
    const y = 30 + rand() * (SIZE - 60);
    const r = 8 + Math.pow(rand(), 1.8) * 18;
    const streak = rand() > 0.68 ? 28 + rand() * 85 : 0;
    drawDrop(x, y, r, 1 + rand() * 0.22, streak);
  }

  // Fine droplets.
  for (let i = 0; i < 720; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 2 + Math.pow(rand(), 2) * 8;
    drawDrop(x, y, r, 1 + rand() * 0.15, 0);
  }

  return canvas;
}

/**
 * Whipped cream micro-bump: porous, buttery surface with soft piping ridges.
 */
export function creamBumpTexture() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(4411);

  ctx.fillStyle = 'rgb(128, 128, 128)';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Broad piping ridges.
  for (let i = 0; i < 28; i += 1) {
    const y0 = 80 + rand() * (SIZE - 160);
    const amp = 24 + rand() * 54;
    const freq = 0.005 + rand() * 0.008;
    const phase = rand() * TAU;
    ctx.beginPath();
    for (let x = -20; x <= SIZE + 20; x += 12) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + i) * 8;
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(206, 206, 206, ${0.07 + rand() * 0.09})`;
    ctx.lineWidth = 22 + rand() * 34;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = `rgba(68, 68, 68, ${0.06 + rand() * 0.08})`;
    ctx.lineWidth = 7 + rand() * 10;
    ctx.stroke();
  }

  // Porous peaks and dimples.
  for (let i = 0; i < 2600; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 3 + Math.pow(rand(), 1.7) * 20;
    const bright = rand() > 0.46;
    const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.05, x, y, r);
    if (bright) {
      g.addColorStop(0, `rgba(255, 255, 255, ${0.16 + rand() * 0.25})`);
      g.addColorStop(0.55, 'rgba(210, 210, 210, 0.12)');
      g.addColorStop(1, 'rgba(140, 140, 140, 0)');
    } else {
      g.addColorStop(0, `rgba(28, 28, 28, ${0.12 + rand() * 0.22})`);
      g.addColorStop(0.6, 'rgba(70, 70, 70, 0.1)');
      g.addColorStop(1, 'rgba(128, 128, 128, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.7 + rand() * 0.6), r, rand() * Math.PI, 0, TAU);
    ctx.fill();
  }

  // Tiny air pockets.
  for (let i = 0; i < 380; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 1.4 + rand() * 3.4;
    ctx.fillStyle = 'rgba(36, 36, 36, 0.32)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x - 0.6, y - 0.6, r * 0.8, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }

  return canvas;
}

/**
 * Internal ice fractures. Transparent background; crack lines are pale blue-white.
 */
export function iceCrackTexture() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(8123);

  ctx.clearRect(0, 0, SIZE, SIZE);

  const frost = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  frost.addColorStop(0, 'rgba(238, 250, 255, 0.14)');
  frost.addColorStop(0.5, 'rgba(198, 230, 248, 0.04)');
  frost.addColorStop(1, 'rgba(238, 250, 255, 0.12)');
  ctx.fillStyle = frost;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Cloudy inner planes.
  for (let i = 0; i < 16; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 80 + rand() * 260;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(240, 251, 255, ${0.04 + rand() * 0.07})`);
    g.addColorStop(0.6, 'rgba(207, 235, 250, 0.03)');
    g.addColorStop(1, 'rgba(207, 235, 250, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  const line = (x1, y1, x2, y2, width, alpha) => {
    ctx.strokeStyle = `rgba(232, 248, 255, ${alpha})`;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(174, 221, 250, 0.9)';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  const crack = (x, y, angle, length, width, depth) => {
    let px = x;
    let py = y;
    let a = angle;
    const segments = 3 + Math.floor(rand() * 5);
    const step = length / segments;
    for (let i = 0; i < segments; i += 1) {
      a += (rand() - 0.5) * 0.6;
      const nx = px + Math.cos(a) * step * (0.72 + rand() * 0.68);
      const ny = py + Math.sin(a) * step * (0.72 + rand() * 0.68);
      line(px, py, nx, ny, Math.max(1, width * (1 - i / (segments + 2))), 0.28 + rand() * 0.48);
      if (depth > 0 && rand() > 0.42) {
        const branchAngle = a + (rand() > 0.5 ? 1 : -1) * (0.42 + rand() * 0.75);
        crack(nx, ny, branchAngle, length * (0.28 + rand() * 0.36), width * 0.62, depth - 1);
      }
      px = nx;
      py = ny;
    }
  };

  for (let i = 0; i < 19; i += 1) {
    const edge = Math.floor(rand() * 4);
    let x = rand() * SIZE;
    let y = rand() * SIZE;
    if (edge === 0) y = 0;
    if (edge === 1) x = SIZE;
    if (edge === 2) y = SIZE;
    if (edge === 3) x = 0;
    const angle = Math.atan2(512 - y + (rand() - 0.5) * 360, 512 - x + (rand() - 0.5) * 360);
    crack(x, y, angle, 300 + rand() * 520, 2.2 + rand() * 4.5, 2);
  }

  for (let i = 0; i < 7; i += 1) {
    crack(160 + rand() * 700, 160 + rand() * 700, rand() * TAU, 150 + rand() * 300, 1.5 + rand() * 2.8, 2);
  }

  // Frosted bubbles and chips.
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 0.7 + Math.pow(rand(), 2.2) * 5;
    ctx.fillStyle = `rgba(238, 250, 255, ${0.06 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  return canvas;
}

/**
 * Rustic wood slab for plinth tops. Warm, plank-grain, with knots.
 */
export function woodGrainTexture() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(6661);

  const base = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  base.addColorStop(0, '#8a5c38');
  base.addColorStop(0.35, '#a37249');
  base.addColorStop(0.68, '#7d5132');
  base.addColorStop(1, '#6b4329');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const planks = 5;
  const plankH = SIZE / planks;

  for (let p = 0; p < planks; p += 1) {
    const y0 = p * plankH;
    const tone = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
    tone.addColorStop(0, `rgba(255, 220, 174, ${0.08 + rand() * 0.08})`);
    tone.addColorStop(0.5, `rgba(38, 20, 9, ${0.02 + rand() * 0.06})`);
    tone.addColorStop(1, `rgba(28, 14, 6, ${0.14 + rand() * 0.08})`);
    ctx.fillStyle = tone;
    ctx.fillRect(0, y0, SIZE, plankH);
  }

  // Long flowing grain lines.
  for (let i = 0; i < 720; i += 1) {
    const yBase = rand() * SIZE;
    const amp = 2 + rand() * 14;
    const freq = 0.004 + rand() * 0.012;
    const phase = rand() * TAU;
    const dark = rand() > 0.44;
    ctx.beginPath();
    for (let x = -16; x <= SIZE + 16; x += 16) {
      const y = yBase + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.6 + i) * amp * 0.32;
      if (x === -16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = dark
      ? `rgba(48, 25, 11, ${0.06 + rand() * 0.2})`
      : `rgba(243, 199, 144, ${0.04 + rand() * 0.14})`;
    ctx.lineWidth = 0.8 + rand() * 3.4;
    ctx.stroke();
  }

  // Knots.
  for (let k = 0; k < 9; k += 1) {
    const cx = 80 + rand() * 864;
    const cy = 50 + rand() * 924;
    const rx = 18 + rand() * 46;
    const ry = rx * (0.36 + rand() * 0.2);
    for (let ring = 5; ring >= 1; ring -= 1) {
      const f = ring / 5;
      ctx.strokeStyle = `rgba(44, 22, 9, ${0.12 + (1 - f) * 0.26})`;
      ctx.lineWidth = 1.3 + (1 - f) * 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * f * 1.5, ry * f * 1.5, 0.08, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(36, 18, 8, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.2, ry * 0.2, 0.08, 0, TAU);
    ctx.fill();
  }

  // Plank seams and nail heads.
  for (let p = 0; p <= planks; p += 1) {
    const y = p * plankH;
    ctx.fillStyle = 'rgba(26, 13, 6, 0.55)';
    ctx.fillRect(0, y - 2, SIZE, 4);
    ctx.fillStyle = 'rgba(255, 226, 184, 0.12)';
    ctx.fillRect(0, y + 2, SIZE, 2);
    if (p > 0 && p < planks) {
      [70, 512, 954].forEach((x) => {
        ctx.fillStyle = 'rgba(24, 13, 7, 0.65)';
        ctx.beginPath();
        ctx.arc(x, y + 18, 4.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(220, 190, 154, 0.3)';
        ctx.beginPath();
        ctx.arc(x - 1.1, y + 16.6, 1.5, 0, TAU);
        ctx.fill();
      });
    }
  }

  // Vertical butt joints on alternating planks.
  for (let p = 0; p < planks; p += 1) {
    const x = p % 2 === 0 ? 610 + p * 24 : 280 + p * 26;
    ctx.fillStyle = 'rgba(26, 13, 6, 0.42)';
    ctx.fillRect(x - 1.5, p * plankH + 2, 3, plankH - 4);
  }

  const vin = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  vin.addColorStop(0, 'rgba(255, 230, 190, 0.08)');
  vin.addColorStop(1, 'rgba(20, 10, 4, 0.24)');
  ctx.fillStyle = vin;
  ctx.fillRect(0, 0, SIZE, SIZE);

  return canvas;
}

/**
 * Dark stone plinth texture: charcoal slate with mottling and hairline veins.
 */
export function rockTexture() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(3307);

  const base = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  base.addColorStop(0, '#252825');
  base.addColorStop(0.45, '#1b1e1c');
  base.addColorStop(1, '#111312');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, SIZE, SIZE);

  for (let i = 0; i < 70; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 50 + rand() * 240;
    const palette = ['#343833', '#222623', '#0d0f0e', '#3c3b35', '#181b19'];
    softBlob(ctx, x, y, r, palette[Math.floor(rand() * palette.length)], 0.1 + rand() * 0.26);
  }

  // Mineral grain.
  for (let i = 0; i < 9000; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const s = 0.6 + rand() * 2.4;
    const v = rand() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, ${0.015 + rand() * 0.075})`;
    ctx.fillRect(x, y, s, s);
  }

  // Slate veins.
  for (let i = 0; i < 17; i += 1) {
    let x = rand() * SIZE;
    let y = rand() * SIZE;
    let angle = rand() * TAU;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 12 + Math.floor(rand() * 20);
    for (let s = 0; s < steps; s += 1) {
      angle += (rand() - 0.5) * 0.55;
      x += Math.cos(angle) * (18 + rand() * 46);
      y += Math.sin(angle) * (18 + rand() * 46);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(182, 184, 172, ${0.045 + rand() * 0.11})`;
    ctx.lineWidth = 1 + rand() * 2.6;
    ctx.stroke();
  }

  // Pits.
  for (let i = 0; i < 160; i += 1) {
    const x = rand() * SIZE;
    const y = rand() * SIZE;
    const r = 1.5 + rand() * 6;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  const light = ctx.createLinearGradient(0, 0, SIZE, 0);
  light.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  light.addColorStop(0.35, 'rgba(255, 255, 255, 0)');
  light.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, SIZE, SIZE);

  return canvas;
}

export const STUDIO_TEXTURE_SIZE = SIZE;

export default {
  marbleLiquidTexture,
  cupLabelTexture,
  condensationBumpTexture,
  creamBumpTexture,
  iceCrackTexture,
  woodGrainTexture,
  rockTexture,
};
