import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shiftColor(rgb, delta, alpha = 1) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgba(${clamp(rgb.r + delta)},${clamp(rgb.g + delta)},${clamp(rgb.b + delta)},${alpha})`;
}

const cache = new Map();

/**
 * Generates hand-painted gouache/illustrated procedural textures (albedo + bump)
 * so every 3D wall, floor, prop, and cutaway diorama looks painterly, never flat plastic.
 */
export function createPaintedTexture(type, opts = {}) {
  const key = JSON.stringify({ type, opts });
  if (cache.has(key)) return cache.get(key);

  const size = opts.size || 512;
  const seed = opts.seed || 1337;
  const rng = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const paintDabs = (baseHex, count = 240, variance = 22, minW = 16, maxW = 70) => {
    const rgb = hexToRgb(baseHex);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < count; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const w = minW + rng() * (maxW - minW);
      const h = (minW * 0.4) + rng() * (maxW * 0.55);
      const angle = (rng() - 0.5) * 0.6;
      const delta = (rng() - 0.5) * variance * 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = shiftColor(rgb, delta, 0.28 + rng() * 0.25);
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.35);
      ctx.fill();
      ctx.restore();

      const bVal = Math.round(128 + delta * 1.4);
      bctx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.18)`;
      bctx.fillRect(x - w / 2, y - h / 2, w, h);
    }
  };

  if (type === 'plaster') {
    const base = opts.color || '#EFE5D5';
    paintDabs(base, 320, 18, 22, 95);
    // Subtle baseboard grime gradient
    const grd = ctx.createLinearGradient(0, size * 0.72, 0, size);
    grd.addColorStop(0, 'rgba(42,32,26,0)');
    grd.addColorStop(1, 'rgba(42,32,26,0.22)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, size, size);
    // Faint vertical painterly strokes
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      const x = rng() * size;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (rng() - 0.5) * 18, size);
      ctx.stroke();
    }
  } else if (type === 'woodPlank') {
    const base = opts.color || '#9A6B43';
    const rgb = hexToRgb(base);
    paintDabs(base, 180, 16, 40, 130);
    const planks = opts.planks || 6;
    const ph = size / planks;
    for (let p = 0; p < planks; p++) {
      const y0 = p * ph;
      const tone = (rng() - 0.5) * 28;
      ctx.fillStyle = shiftColor(rgb, tone, 0.38);
      ctx.fillRect(0, y0, size, ph);
      // Hand-painted wood grain lines
      for (let g = 0; g < 9; g++) {
        ctx.strokeStyle = shiftColor(rgb, -28 + rng() * 14, 0.25);
        ctx.lineWidth = 1.5 + rng() * 2;
        ctx.beginPath();
        const gy = y0 + rng() * ph;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(size * 0.33, gy + (rng() - 0.5) * 8, size * 0.66, gy + (rng() - 0.5) * 8, size, gy);
        ctx.stroke();
      }
      // Crisp plank groove
      ctx.strokeStyle = 'rgba(26,16,10,0.68)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.lineTo(size, y0);
      ctx.stroke();

      bctx.strokeStyle = '#202020';
      bctx.lineWidth = 4;
      bctx.beginPath();
      bctx.moveTo(0, y0);
      bctx.lineTo(size, y0);
      bctx.stroke();

      // Staggered vertical joint
      const jx = ((p * 173 + 90) % (size - 80)) + 40;
      ctx.beginPath();
      ctx.moveTo(jx, y0);
      ctx.lineTo(jx, y0 + ph);
      ctx.stroke();
    }
  } else if (type === 'brick') {
    const base = opts.color || '#B85C46';
    const mortar = opts.mortar || '#D9CFC1';
    const rgb = hexToRgb(base);
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, size, size);
    const rows = 8;
    const cols = 4;
    const rh = size / rows;
    const cw = size / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + offset + 3;
        const by = r * rh + 3;
        const bw = cw - 6;
        const bh = rh - 6;
        const delta = (rng() - 0.5) * 38;
        ctx.fillStyle = shiftColor(rgb, delta, 1);
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 4);
        ctx.fill();
        // Painterly highlight dab on brick
        ctx.fillStyle = shiftColor(rgb, delta + 20, 0.28);
        ctx.fillRect(bx + 5, by + 4, bw * 0.65, bh * 0.35);
        // Thin dark edge ink
        ctx.strokeStyle = 'rgba(30,18,14,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        bctx.fillStyle = '#c8c8c8';
        bctx.fillRect(bx, by, bw, bh);
      }
    }
  } else if (type === 'paintedMetal') {
    const base = opts.color || '#3A586E';
    paintDabs(base, 220, 18, 20, 80);
    // Panel seam border
    ctx.strokeStyle = 'rgba(14,18,26,0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, size - 8, size - 8);
    // Corner rivets
    const rivets = [
      [22, 22], [size - 22, 22], [22, size - 22], [size - 22, size - 22],
      [size / 2, 22], [size / 2, size - 22],
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.arc(rx - 1, ry - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(15,20,28,0.6)';
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Chipped paint / rust specks along edges
    if (opts.chipped !== false) {
      for (let i = 0; i < 24; i++) {
        const edge = rng() < 0.5 ? rng() * 30 : size - rng() * 30;
        const along = rng() * size;
        const cx = rng() < 0.5 ? edge : along;
        const cy = rng() < 0.5 ? along : edge;
        ctx.fillStyle = 'rgba(72,38,24,0.52)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 4 + rng() * 14, 3 + rng() * 8, rng() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (type === 'checkered') {
    const c1 = opts.c1 || '#EFECE4';
    const c2 = opts.c2 || '#232836';
    const cells = opts.cells || 6;
    const cs = size / cells;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        const base = (x + y) % 2 === 0 ? c1 : c2;
        const rgb = hexToRgb(base);
        ctx.fillStyle = shiftColor(rgb, (rng() - 0.5) * 14, 1);
        ctx.fillRect(x * cs, y * cs, cs, cs);
        // Subtle painterly scuff
        ctx.fillStyle = shiftColor(rgb, (rng() - 0.5) * 26, 0.16);
        ctx.beginPath();
        ctx.arc(x * cs + rng() * cs, y * cs + rng() * cs, cs * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(10,12,18,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x * cs, y * cs, cs, cs);
      }
    }
  } else if (type === 'asphalt') {
    paintDabs(opts.color || '#3D4452', 360, 20, 10, 52);
    // Scuff speckles
    for (let i = 0; i < 280; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(10,12,18,0.18)';
      ctx.fillRect(rng() * size, rng() * size, 3 + rng() * 4, 3 + rng() * 4);
    }
    if (opts.dashedLine) {
      ctx.fillStyle = '#F2C94C';
      for (let y = 20; y < size; y += 96) {
        ctx.fillRect(size * 0.47, y, size * 0.06, 52);
      }
      ctx.fillStyle = 'rgba(240,242,248,0.65)';
      ctx.fillRect(16, 0, 10, size);
      ctx.fillRect(size - 26, 0, 10, size);
    }
  } else if (type === 'grass') {
    paintDabs(opts.color || '#6EA052', 340, 24, 14, 60);
    // Little painted grass blades
    for (let i = 0; i < 160; i++) {
      const gx = rng() * size;
      const gy = rng() * size;
      ctx.strokeStyle = rng() < 0.5 ? 'rgba(42,84,32,0.4)' : 'rgba(176,214,104,0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + (rng() - 0.5) * 10, gy - 8 - rng() * 12);
      ctx.stroke();
    }
  } else if (type === 'cutawaySoil') {
    // Signature Ricks-Clips stratified soil cutaway!
    const bands = [
      { y: 0.0, h: 0.07, color: '#6E9B4C' },
      { y: 0.07, h: 0.14, color: '#8B5A3C' },
      { y: 0.21, h: 0.24, color: '#D48D4A' },
      { y: 0.45, h: 0.20, color: '#ECD59F' },
      { y: 0.65, h: 0.20, color: '#C86D4B' },
      { y: 0.85, h: 0.15, color: '#6E667A' },
    ];
    for (const b of bands) {
      const rgb = hexToRgb(b.color);
      ctx.fillStyle = b.color;
      ctx.fillRect(0, b.y * size, size, b.h * size + 4);
      for (let i = 0; i < 45; i++) {
        ctx.fillStyle = shiftColor(rgb, (rng() - 0.5) * 24, 0.35);
        ctx.beginPath();
        ctx.ellipse(rng() * size, (b.y + rng() * b.h) * size, 12 + rng() * 34, 6 + rng() * 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crisp ink wavy strata divider
      ctx.strokeStyle = '#1E1A22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const wy = b.y * size + Math.sin(x * 0.025 + b.y * 12) * 5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    // Scattered painted white/grey pebbles in clay layer
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = '#F2EDE2';
      ctx.strokeStyle = '#221E24';
      ctx.lineWidth = 2;
      const px = rng() * size;
      const py = size * (0.22 + rng() * 0.42);
      ctx.beginPath();
      ctx.ellipse(px, py, 4 + rng() * 9, 3 + rng() * 6, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'stone') {
    paintDabs(opts.color || '#7B777D', 300, 26, 16, 72);
    // Subtle cracks
    ctx.strokeStyle = 'rgba(20,18,24,0.45)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 10; i++) {
      let cx = rng() * size;
      let cy = rng() * size;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (rng() - 0.5) * 60;
        cy += (rng() - 0.5) * 60;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  } else if (type === 'fabric') {
    paintDabs(opts.color || '#3E7A7F', 260, 18, 12, 46);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    for (let i = 0; i < size; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  } else {
    paintDabs(opts.color || '#D8CBB8', 220, 20, 18, 70);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) map.repeat.set(opts.repeat[0], opts.repeat[1]);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) bumpMap.repeat.set(opts.repeat[0], opts.repeat[1]);

  const result = { map, bumpMap };
  cache.set(key, result);
  return result;
}

export function createPaintedMaterial(type, opts = {}) {
  const { map, bumpMap } = createPaintedTexture(type, opts);
  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: opts.bumpScale ?? 0.035,
    roughness: opts.roughness ?? 0.82,
    metalness: opts.metalness ?? 0.04,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

/**
 * Painterly illustrated sky dome texture (day, golden hour, dusk, or night)
 */
export function createSkyTexture(mood = 'golden') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(mood.length * 911 + 42);

  const grd = ctx.createLinearGradient(0, 0, 0, 512);
  if (mood === 'day') {
    grd.addColorStop(0, '#4E8FE0');
    grd.addColorStop(0.55, '#8BC0F7');
    grd.addColorStop(1, '#E6F1FC');
  } else if (mood === 'golden') {
    grd.addColorStop(0, '#3C5F9E');
    grd.addColorStop(0.45, '#8BA4C9');
    grd.addColorStop(0.76, '#F4B97A');
    grd.addColorStop(1, '#FFE3B0');
  } else if (mood === 'sunrise') {
    grd.addColorStop(0, '#2B4278');
    grd.addColorStop(0.42, '#737CA8');
    grd.addColorStop(0.72, '#F09D6C');
    grd.addColorStop(1, '#FFE09E');
  } else {
    grd.addColorStop(0, '#070C1E');
    grd.addColorStop(0.6, '#121E44');
    grd.addColorStop(1, '#1E2F5C');
  }
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 1024, 512);

  if (mood === 'night') {
    // Twinkling painted stars
    for (let i = 0; i < 240; i++) {
      const sx = rng() * 1024;
      const sy = rng() * 340;
      const sr = 0.8 + rng() * 2.2;
      ctx.fillStyle = `rgba(255,250,235,${0.35 + rng() * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Painterly puffy illustrated clouds
    const cloudColor = mood === 'day' ? 'rgba(255,255,255,0.78)' : 'rgba(255,238,214,0.68)';
    for (let c = 0; c < 18; c++) {
      const cx = rng() * 1024;
      const cy = 90 + rng() * 210;
      const puffs = 4 + Math.floor(rng() * 5);
      ctx.fillStyle = cloudColor;
      for (let p = 0; p < puffs; p++) {
        ctx.beginPath();
        ctx.ellipse(
          cx + (p - puffs / 2) * 28,
          cy + (rng() - 0.5) * 18,
          28 + rng() * 34,
          14 + rng() * 16,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp diegetic graphic signage / label / screen texture
 */
export function createSignTexture(title, subtitle = '', opts = {}) {
  const w = opts.width || 512;
  const h = opts.height || 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = opts.bg || '#1C2230';
  ctx.fillRect(0, 0, w, h);

  if (opts.hazardBorder) {
    ctx.save();
    ctx.strokeStyle = '#F5B82E';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.restore();
  } else {
    ctx.strokeStyle = opts.border || '#111318';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, w - 12, h - 12);
  }

  ctx.fillStyle = opts.fg || '#FFF8EC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${opts.fontSize || 58}px "Arial Black", Impact, sans-serif`;
  ctx.fillText(title, w / 2, subtitle ? h * 0.4 : h * 0.52);

  if (subtitle) {
    ctx.fillStyle = opts.subFg || '#F5C45E';
    ctx.font = `700 ${opts.subFontSize || 30}px system-ui, sans-serif`;
    ctx.fillText(subtitle, w / 2, h * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Adds a crisp subtle 1-2px dark ink crease outline to a 3D mesh (thinner than 2D stickmen!)
 */
export function addInkOutline(mesh, opts = {}) {
  const threshold = opts.threshold ?? 28;
  const color = opts.color ?? 0x14161e;
  const opacity = opts.opacity ?? 0.72;
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })
  );
  line.renderOrder = 1;
  mesh.add(line);
  return line;
}

/**
 * Helper to create a shadow-casting painted 3D box with subtle dark ink outline
 */
export function makePaintedBox(w, h, d, material, outline = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (outline) addInkOutline(mesh);
  return mesh;
}
