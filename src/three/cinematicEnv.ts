import * as THREE from 'three';
import { addInkOutline } from './outline';
import { mulberry32 } from './textures';

let cachedTwilightSkyTex: THREE.CanvasTexture | null = null;
let cachedDirtTex: THREE.CanvasTexture | null = null;
let cachedOrnateCarpetTex: THREE.CanvasTexture | null = null;

/**
 * Deep atmospheric twilight/dusk sky dome with painted drifting cloud streaks & subtle stars.
 * Designed for warm-vs-cool cinematic contrast against campfires, lanterns, and glowing props.
 */
export function createTwilightCloudSkyTexture(): THREE.CanvasTexture {
  if (cachedTwilightSkyTex) return cachedTwilightSkyTex;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#131b2e');
  grad.addColorStop(0.32, '#22314f');
  grad.addColorStop(0.54, '#3d5170');
  grad.addColorStop(0.68, '#586982');
  grad.addColorStop(0.82, '#3a4659');
  grad.addColorStop(1.0, '#232a36');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  const rng = mulberry32(4201);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 1024;
    const y = rng() * 190;
    const r = 0.6 + rng() * 1.4;
    ctx.fillStyle = `rgba(226, 238, 255, ${0.25 + rng() * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 24; i++) {
    const cx = rng() * 1024;
    const cy = 115 + rng() * 165;
    const rx = 70 + rng() * 150;
    const ry = 10 + rng() * 22;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(182, 198, 222, 0.24)');
    g.addColorStop(0.55, 'rgba(130, 148, 178, 0.12)');
    g.addColorStop(1, 'rgba(130, 148, 178, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedTwilightSkyTex = tex;
  return tex;
}

/**
 * Rich earthy dirt ground texture with subtle tonal patches and pebbles.
 * Catches warm orange PointLight pools from campfires and lanterns cleanly.
 */
export function createEarthyDirtTexture(): THREE.CanvasTexture {
  if (cachedDirtTex) return cachedDirtTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5a4332';
  ctx.fillRect(0, 0, 512, 512);

  const rng = mulberry32(8831);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 18 + rng() * 55;
    const tone = rng() > 0.5 ? 'rgba(110, 82, 58, 0.22)' : 'rgba(42, 30, 22, 0.22)';
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, tone);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(148, 118, 86, 0.28)' : 'rgba(32, 22, 16, 0.30)';
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 512, 2 + rng() * 5, 1.5 + rng() * 3, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  cachedDirtTex = tex;
  return tex;
}

/**
 * Ornate crimson-gold Persian/Majelis medallion carpet for lived-in interior scenes.
 */
export function createOrnateMedallionCarpetTexture(): THREE.CanvasTexture {
  if (cachedOrnateCarpetTex) return cachedOrnateCarpetTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 44;
  ctx.strokeRect(22, 22, 468, 468);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 492);
  ctx.strokeRect(46, 46, 420, 420);
  ctx.strokeRect(62, 62, 388, 388);

  ctx.fillStyle = '#facc15';
  for (let i = 34; i <= 478; i += 28) {
    ctx.beginPath();
    ctx.arc(i, 28, 4.5, 0, Math.PI * 2);
    ctx.arc(i, 484, 4.5, 0, Math.PI * 2);
    ctx.arc(28, i, 4.5, 0, Math.PI * 2);
    ctx.arc(484, i, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(256, 256);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? 116 : 92;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedOrnateCarpetTex = tex;
  return tex;
}

/**
 * Fast InstancedMesh 3D tall grass tufts lining outdoor paths, fields, and village outskirts.
 */
export function createTallGrassCluster(
  centers: Array<{ x: number; z: number; radiusX: number; radiusZ: number; count: number }>,
  seed = 707
): THREE.InstancedMesh {
  const totalBlades = centers.reduce((acc, c) => acc + c.count, 0);
  const bladeGeo = new THREE.ConeGeometry(0.042, 0.78, 4);
  bladeGeo.translate(0, 0.39, 0);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x5d7244,
    roughness: 0.86,
    metalness: 0.02,
  });

  const mesh = new THREE.InstancedMesh(bladeGeo, bladeMat, totalBlades);
  mesh.receiveShadow = true;
  const rng = mulberry32(seed);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  let idx = 0;
  for (const area of centers) {
    for (let i = 0; i < area.count; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng());
      const gx = area.x + Math.cos(a) * r * area.radiusX;
      const gz = area.z + Math.sin(a) * r * area.radiusZ;
      const hScale = 0.65 + rng() * 0.85;
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set((rng() - 0.5) * 0.42, rng() * Math.PI * 2, (rng() - 0.5) * 0.42);
      dummy.scale.set(0.8 + rng() * 0.5, hScale, 0.8 + rng() * 0.5);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      color.setHSL(0.21 + (rng() - 0.5) * 0.06, 0.28 + rng() * 0.14, 0.28 + rng() * 0.14);
      mesh.setColorAt(idx, color);
      idx++;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

/**
 * Glowing charcoal brazier with warm amber PointLight for interior Majelis / tent corners.
 */
export function createGlowingBrazier(): { group: THREE.Group; light: THREE.PointLight } {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.65 });

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.24, 18), metalMat);
  bowl.position.y = 0.36;
  addInkOutline(bowl, 1.05);
  group.add(bowl);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.26, 14), metalMat);
  base.position.y = 0.13;
  addInkOutline(base, 1.05);
  group.add(base);

  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff6b00,
    emissive: 0xff4500,
    emissiveIntensity: 1.4,
    roughness: 0.7,
  });
  const embers = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 10), emberMat);
  embers.scale.set(1, 0.28, 1);
  embers.position.y = 0.46;
  group.add(embers);

  const light = new THREE.PointLight(0xff8c2b, 3.2, 8.5, 1.6);
  light.position.set(0, 0.85, 0);
  group.add(light);

  return { group, light };
}

/**
 * Adds twilight cloud sky dome, glowing full moon, distant mountain silhouettes,
 * cool moonlight + hemisphere rig, and earthy dirt ground to any Three.js scene.
 */
export function addMoonlitTwilightBackdrop(
  scene: THREE.Scene,
  moonPos: [number, number, number] = [-22, 18, -68]
): void {
  scene.background = new THREE.Color(0x28354d);
  scene.fog = new THREE.FogExp2(0x2f3e57, 0.0155);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(210, 36, 24),
    new THREE.MeshBasicMaterial({
      map: createTwilightCloudSkyTexture(),
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  scene.add(skyDome);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc, fog: false })
  );
  moonMesh.position.set(...moonPos);
  scene.add(moonMesh);

  const hillMat = new THREE.MeshBasicMaterial({ color: 0x26344d });
  const hillRng = mulberry32(5512);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const dist = 78 + hillRng() * 14;
    const h = 9 + hillRng() * 14;
    const w = 16 + hillRng() * 14;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7), hillMat);
    hill.position.set(Math.cos(a) * dist, h * 0.42, Math.sin(a) * dist);
    hill.scale.set(1.3, 1, 0.7);
    scene.add(hill);
  }

  scene.add(new THREE.HemisphereLight(0x7490ba, 0x3b2a1e, 0.75));
  const moonDir = new THREE.DirectionalLight(0xa3c4f3, 0.95);
  moonDir.position.set(-18, 28, -24);
  moonDir.castShadow = true;
  moonDir.shadow.mapSize.set(2048, 2048);
  moonDir.shadow.camera.near = 2;
  moonDir.shadow.camera.far = 90;
  moonDir.shadow.camera.left = -28;
  moonDir.shadow.camera.right = 28;
  moonDir.shadow.camera.top = 28;
  moonDir.shadow.camera.bottom = -28;
  moonDir.shadow.bias = -0.0005;
  scene.add(moonDir);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ map: createEarthyDirtTexture(), roughness: 0.94 })
  );
  ground.name = 'backdropGround';
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
}
