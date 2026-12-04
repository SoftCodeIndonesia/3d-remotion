import * as THREE from 'three';
import { createCastMember, walkPose, wavePose } from './chibiFull3d.js';
import {
  applyCameraRig,
  WORLD_LIGHTING_PRESETS,
  createEmberField,
} from './directorKit.js';
import {
  createPaintedMaterial,
  createSkyTexture,
  addInkOutline,
  makePaintedBox,
} from './paintedTextures.js';
import { LightingRig, createVolumetricShaft } from './lighting.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/**
 * Natural hand-painted brown earthen bund texture (no wooden planks!).
 */
function createEarthenBundMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich Indonesian clay-earth base
  ctx.fillStyle = '#8A5B36';
  ctx.fillRect(0, 0, 512, 512);

  // Organic painterly dirt streaks & warm highlights
  for (let i = 0; i < 240; i++) {
    const x = ((i * 73) % 512);
    const y = ((i * 137) % 512);
    const w = 16 + (i % 40);
    const h = 8 + (i % 24);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(62, 37, 18, 0.24)' : i % 3 === 1 ? 'rgba(168, 118, 72, 0.22)' : 'rgba(110, 74, 42, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, (i % 5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft mossy grass edges along left & right borders of the bund
  const gradL = ctx.createLinearGradient(0, 0, 58, 0);
  gradL.addColorStop(0, '#4E9432');
  gradL.addColorStop(1, 'rgba(78,148,50,0)');
  ctx.fillStyle = gradL;
  ctx.fillRect(0, 0, 58, 512);

  const gradR = ctx.createLinearGradient(512, 0, 454, 0);
  gradR.addColorStop(0, '#4E9432');
  gradR.addColorStop(1, 'rgba(78,148,50,0)');
  ctx.fillStyle = gradR;
  ctx.fillRect(454, 0, 58, 512);

  // Subtle pebbles
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#5C3C22' : '#B5895E';
    ctx.beginPath();
    ctx.arc(70 + ((i * 89) % 372), (i * 53) % 512, 3 + (i % 5), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.0 });
}

/**
 * Hand-painted Indonesian BPN boundary post (red top, white body with crisp "BPN" lettering).
 */
function createBpnPost() {
  const group = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F3EFE4';
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = 'rgba(130, 110, 85, 0.1)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 47) % 240, (i * 83) % 490, 28, 12);
  }
  ctx.strokeStyle = '#2B241E';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 502);
  ctx.fillStyle = '#181410';
  ctx.font = '900 96px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BPN', 128, 225);
  ctx.font = '700 30px sans-serif';
  ctx.fillStyle = '#554A3E';
  ctx.fillText('BATAS TANAH', 128, 308);

  const bpnTex = new THREE.CanvasTexture(canvas);
  bpnTex.colorSpace = THREE.SRGBColorSpace;
  const bodyMat = new THREE.MeshStandardMaterial({
    map: bpnTex,
    roughness: 0.78,
    metalness: 0.02,
  });
  const topMat = createPaintedMaterial('plaster', { color: '#D9342B', roughness: 0.62 });

  const base = makePaintedBox(0.24, 0.56, 0.24, bodyMat, true);
  base.position.y = 0.28;
  const cap = makePaintedBox(0.25, 0.24, 0.25, topMat, true);
  cap.position.y = 0.68;

  group.add(base, cap);
  return group;
}

/**
 * Hand-painted rural Indonesian house (white plaster walls, terracotta gable roof).
 */
function createVillageHouse(scale = 1, roofColor = '#C24A30') {
  const g = new THREE.Group();
  const wallMat = createPaintedMaterial('plaster', { color: '#F2EBDC' });
  const roofMat = createPaintedMaterial('brick', { color: roofColor });
  const doorMat = createPaintedMaterial('woodPlank', { color: '#6E472B' });
  const winMat = createPaintedMaterial('paintedMetal', { color: '#6AA7C8' });

  const body = makePaintedBox(2.5, 1.55, 1.9, wallMat, true);
  body.position.y = 0.775;
  g.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.2, 4), roofMat);
  roof.position.y = 2.12;
  roof.rotation.y = Math.PI * 0.25;
  roof.castShadow = true;
  roof.receiveShadow = true;
  addInkOutline(roof);
  g.add(roof);

  const door = makePaintedBox(0.48, 0.95, 0.08, doorMat, true);
  door.position.set(0, 0.475, 0.96);
  const winL = makePaintedBox(0.44, 0.44, 0.08, winMat, true);
  winL.position.set(-0.72, 0.88, 0.96);
  const winR = makePaintedBox(0.44, 0.44, 0.08, winMat, true);
  winR.position.set(0.72, 0.88, 0.96);
  g.add(door, winL, winR);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Stylized Indonesian rural palm / shade tree.
 */
function createVillageTree(scale = 1, isPalm = false) {
  const g = new THREE.Group();
  const trunkMat = createPaintedMaterial('woodPlank', { color: '#6B482C' });
  const leafMat = createPaintedMaterial('grass', { color: isPalm ? '#4C9B30' : '#3E8A32' });

  if (isPalm) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 3.2, 8), trunkMat);
    trunk.position.y = 1.6;
    trunk.rotation.z = 0.06;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.5, 4), leafMat);
      frond.position.set(Math.cos(a) * 0.55, 3.1, Math.sin(a) * 0.55);
      frond.rotation.z = -Math.cos(a) * 1.15;
      frond.rotation.x = Math.sin(a) * 1.15;
      g.add(frond);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.8, 8), trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    g.add(trunk);
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), leafMat);
    crown1.position.set(0, 2.35, 0);
    crown1.scale.set(1.25, 0.85, 1.15);
    crown1.castShadow = true;
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), leafMat);
    crown2.position.set(0.6, 2.0, 0.25);
    g.add(crown1, crown2);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Iconic Indonesian rural utility poles + sagging power lines across the sky.
 */
function createUtilityPolesAndWires() {
  const g = new THREE.Group();
  const poleMat = createPaintedMaterial('stone', { color: '#7D7B78' });
  const wireMat = new THREE.LineBasicMaterial({ color: '#1E2024', transparent: true, opacity: 0.72 });

  const polePositions = [
    [-4.8, -5.0],
    [4.8, -5.0],
    [-4.8, -12.0],
    [4.8, -12.0],
  ];
  for (const [x, z] of polePositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.4, 8), poleMat);
    pole.position.set(x, 3.2, z);
    pole.castShadow = true;
    const arm = makePaintedBox(1.1, 0.08, 0.08, poleMat, false);
    arm.position.set(x, 5.9, z);
    g.add(pole, arm);
  }

  // Sagging cables across the sky
  const addWire = (p1, p2, sag = 0.45) => {
    const mid = new THREE.Vector3(
      (p1.x + p2.x) * 0.5,
      (p1.y + p2.y) * 0.5 - sag,
      (p1.z + p2.z) * 0.5
    );
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(18));
    g.add(new THREE.Line(geo, wireMat));
  };

  addWire(new THREE.Vector3(-4.8, 5.9, -5.0), new THREE.Vector3(4.8, 5.9, -5.0), 0.52);
  addWire(new THREE.Vector3(-4.8, 5.6, -5.0), new THREE.Vector3(4.8, 5.6, -5.0), 0.62);
  addWire(new THREE.Vector3(-4.8, 5.9, -12.0), new THREE.Vector3(4.8, 5.9, -12.0), 0.5);
  addWire(new THREE.Vector3(-4.8, 5.9, -5.0), new THREE.Vector3(-4.8, 5.9, -12.0), 0.35);
  addWire(new THREE.Vector3(4.8, 5.9, -5.0), new THREE.Vector3(4.8, 5.9, -12.0), 0.35);

  return g;
}

/**
 * Drifting puffy 3D clouds.
 */
function createClouds() {
  const g = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95 });
  const clouds = [];
  const specs = [
    [-3.8, 7.8, -14.5, 1.15],
    [1.4, 8.6, -15.5, 1.35],
    [5.2, 7.2, -13.5, 0.95],
    [-1.2, 6.8, -16.2, 0.85],
  ];
  for (const [x, y, z, s] of specs) {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), cloudMat);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), cloudMat);
    p2.position.set(0.75, -0.1, 0);
    const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.64, 12, 10), cloudMat);
    p3.position.set(-0.72, -0.12, 0.05);
    cg.add(p1, p2, p3);
    cg.scale.set(s * 1.4, s * 0.65, s * 0.7);
    cg.position.set(x, y, z);
    cg.userData = { baseX: x, speed: 0.18 + s * 0.06 };
    g.add(cg);
    clouds.push(cg);
  }
  g.userData.update = (t) => {
    for (const c of clouds) {
      c.position.x = c.userData.baseX + Math.sin(t * 0.08 + c.userData.baseX) * 0.8 + t * c.userData.speed * 0.15;
    }
  };
  return g;
}

/**
 * Dense, lush multi-blade Indonesian rice paddy field using InstancedMesh for silky-fast rendering!
 */
function createLushRiceField() {
  const g = new THREE.Group();
  const bladeGeo = new THREE.ConeGeometry(0.055, 0.72, 3);
  bladeGeo.translate(0, 0.36, 0);

  const matA = createPaintedMaterial('grass', { color: '#58B632', roughness: 0.82 });
  const matB = createPaintedMaterial('grass', { color: '#3F9A26', roughness: 0.85 });

  // Build dense clusters on both sides of the earthen bund
  const transformsA = [];
  const transformsB = [];
  const dummy = new THREE.Object3D();

  for (let gx = -12; gx <= 12; gx++) {
    for (let gz = -13; gz <= 7; gz++) {
      const baseX = gx * 0.68;
      if (Math.abs(baseX) < 0.74) continue; // Keep bund clear
      const baseZ = gz * 0.68;
      const seed = gx * 19.3 + gz * 11.7;

      // 3 blades per rice clump fanning outward
      for (let b = 0; b < 3; b++) {
        const angle = (b / 3) * Math.PI * 2 + seed;
        const ox = baseX + Math.sin(seed + b) * 0.14;
        const oz = baseZ + Math.cos(seed + b * 2) * 0.14;
        const hScale = 0.78 + Math.abs(Math.sin(seed + b * 1.7)) * 0.55;
        const lean = 0.18 + (b * 0.08);
        const item = {
          x: ox,
          z: oz,
          hScale,
          rotY: angle,
          baseLean: lean,
          phase: seed + b * 0.7,
        };
        if ((gx + gz + b) % 2 === 0) transformsA.push(item);
        else transformsB.push(item);
      }
    }
  }

  const meshA = new THREE.InstancedMesh(bladeGeo, matA, transformsA.length);
  const meshB = new THREE.InstancedMesh(bladeGeo, matB, transformsB.length);
  g.add(meshA, meshB);

  const applySway = (inst, list, t) => {
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const wind = Math.sin(t * 2.1 + it.x * 0.45 + it.z * 0.35 + it.phase) * 0.11;
      dummy.position.set(it.x, 0.0, it.z);
      dummy.rotation.set(it.baseLean + wind, it.rotY, wind * 0.7);
      dummy.scale.set(1.0, it.hScale, 1.0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  applySway(meshA, transformsA, 0);
  applySway(meshB, transformsB, 0);

  g.userData.update = (t) => {
    applySway(meshA, transformsA, t);
    applySway(meshB, transformsB, t);
  };
  return g;
}

/**
 * Builds the 7 stacked tectonic earth + molten lava rings for Padang Mahsyar.
 */
function createSevenEarthRings() {
  const group = new THREE.Group();
  const rings = [];
  const layerColors = [
    { color: '#785233', emissive: '#000000', emInt: 0.0, radius: 0.44, tube: 0.095 },
    { color: '#664328', emissive: '#140500', emInt: 0.08, radius: 0.54, tube: 0.105 },
    { color: '#54351E', emissive: '#280900', emInt: 0.16, radius: 0.65, tube: 0.11 },
    { color: '#4B2A16', emissive: '#4A1400', emInt: 0.28, radius: 0.76, tube: 0.115 },
    { color: '#612510', emissive: '#882400', emInt: 0.5, radius: 0.88, tube: 0.12 },
    { color: '#B5380C', emissive: '#E04D0A', emInt: 0.8, radius: 1.01, tube: 0.13 },
    { color: '#F55E12', emissive: '#FF7018', emInt: 1.15, radius: 1.15, tube: 0.145 },
  ];

  layerColors.forEach((cfg, idx) => {
    const mat = createPaintedMaterial('cutawaySoil', {
      color: cfg.color,
      roughness: idx >= 5 ? 0.48 : 0.88,
    });
    mat.emissive = new THREE.Color(cfg.emissive);
    mat.emissiveIntensity = cfg.emInt;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 36), mat);
    ring.rotation.x = Math.PI * 0.5;
    ring.castShadow = true;
    ring.receiveShadow = true;
    const targetY = 0.85 - idx * 0.122;
    ring.position.y = targetY;
    ring.userData = { targetY, idx };
    group.add(ring);
    rings.push(ring);
  });

  group.userData.rings = rings;
  return group;
}

/**
 * Helper to apply lively breathing & optional step bounce to any Chibi cast member.
 */
function breathePose(t, basePose = {}, amp = 0.022) {
  const b = Math.sin(t * 3.4) * amp;
  return {
    ...basePose,
    squashX: (basePose.squashX ?? 1) - b * 0.7,
    squashY: (basePose.squashY ?? 1) + b,
  };
}

/**
 * Builds all 3 painted 3D worlds and returns a unified 1-of-1 director controller.
 */
export function buildStoryWorlds(scene) {
  const lighting = new LightingRig(scene);

  // =========================================================================
  // WORLD 1: INDONESIAN RICE PADDY & VILLAGE (Day, Sunset Timelapse, Night)
  // =========================================================================
  const paddyWorld = new THREE.Group();

  const skyPlaneGeo = new THREE.PlaneGeometry(58, 30);
  const skyDayMat = new THREE.MeshBasicMaterial({ map: createSkyTexture('golden'), depthWrite: false });
  const skyNightMat = new THREE.MeshBasicMaterial({ map: createSkyTexture('night'), depthWrite: false });
  const skySunsetMat = new THREE.MeshBasicMaterial({ map: createSkyTexture('sunset'), depthWrite: false });
  const skyBackdrop = new THREE.Mesh(skyPlaneGeo, skyDayMat);
  skyBackdrop.position.set(0, 10.5, -20);
  paddyWorld.add(skyBackdrop);

  // Lush painted green paddy floor
  const grassMat = createPaintedMaterial('grass', { color: '#5CB838', repeat: [10, 10] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  paddyWorld.add(ground);

  // Soft distant rolling green hills
  const hillMat = createPaintedMaterial('grass', { color: '#4DA634' });
  const hillL = new THREE.Mesh(new THREE.SphereGeometry(10, 22, 16), hillMat);
  hillL.scale.set(1.7, 0.44, 0.9);
  hillL.position.set(-8.5, -0.4, -15.5);
  const hillR = new THREE.Mesh(new THREE.SphereGeometry(9, 22, 16), hillMat);
  hillR.scale.set(1.6, 0.38, 0.9);
  hillR.position.set(8.2, -0.5, -14.5);
  const hillMid = new THREE.Mesh(new THREE.SphereGeometry(11, 22, 16), createPaintedMaterial('grass', { color: '#42942D' }));
  hillMid.scale.set(1.8, 0.32, 0.8);
  hillMid.position.set(0, -0.7, -17.5);
  paddyWorld.add(hillL, hillR, hillMid);

  // Natural brown earthen bund (pematang sawah)
  const bundMat = createEarthenBundMaterial();
  const bund = makePaintedBox(1.22, 0.24, 30, bundMat, true);
  bund.position.set(0, 0.12, -3.5);
  paddyWorld.add(bund);

  // Dense multi-blade swaying rice field
  const riceField = createLushRiceField();
  paddyWorld.add(riceField);

  // Village houses, trees, utility poles & wires, drifting clouds
  const house1 = createVillageHouse(0.95, '#C44B30');
  house1.position.set(-4.6, 0, -11.2);
  house1.rotation.y = 0.25;
  const house2 = createVillageHouse(0.9, '#B5402A');
  house2.position.set(-1.8, 0, -12.6);
  house2.rotation.y = 0.12;
  const house3 = createVillageHouse(0.92, '#C85535');
  house3.position.set(4.5, 0, -11.8);
  house3.rotation.y = -0.28;
  paddyWorld.add(house1, house2, house3);

  const palm1 = createVillageTree(1.05, true);
  palm1.position.set(-3.2, 0, -9.8);
  const palm2 = createVillageTree(0.95, true);
  palm2.position.set(3.4, 0, -10.2);
  const shade1 = createVillageTree(1.1, false);
  shade1.position.set(6.2, 0, -9.5);
  const shade2 = createVillageTree(0.95, false);
  shade2.position.set(-6.0, 0, -8.8);
  paddyWorld.add(palm1, palm2, shade1, shade2);

  const polesAndWires = createUtilityPolesAndWires();
  paddyWorld.add(polesAndWires);

  const clouds = createClouds();
  paddyWorld.add(clouds);

  // Glowing full moon (visible in night scenes)
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#FFF8DE' })
  );
  const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(2.05, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#8BB8FF', transparent: true, opacity: 0.24 })
  );
  moonGroup.add(moonMesh, moonHalo);
  moonGroup.position.set(2.0, 7.6, -13.5);
  paddyWorld.add(moonGroup);

  // Sun shaft
  const sunShaft = createVolumetricShaft({ width: 3.6, height: 7.8, color: '#FFF2C6', opacity: 0.18 });
  sunShaft.position.set(1.6, 3.6, -1.5);
  sunShaft.rotation.z = -0.25;
  paddyWorld.add(sunShaft);

  // Dig hole + dirt clods when pulling the post
  const digHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.14, 0.05, 16),
    createPaintedMaterial('stone', { color: '#241409' })
  );
  digHole.position.set(0, 0.245, 0);
  paddyWorld.add(digHole);

  const bpnPost = createBpnPost();
  bpnPost.position.set(0, 0.24, 0);
  paddyWorld.add(bpnPost);

  // Handheld flashlight + translucent warm light cone for night scenes
  const flashlightGroup = new THREE.Group();
  const flBody = makePaintedBox(0.08, 0.08, 0.22, createPaintedMaterial('paintedMetal', { color: '#2E3440' }), false);
  const flBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 12),
    new THREE.MeshBasicMaterial({ color: '#FFE48C' })
  );
  flBulb.position.z = 0.12;
  const flCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.52, 1.55, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#FFD875',
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flCone.rotation.x = -Math.PI * 0.5;
  flCone.position.z = 0.9;
  flashlightGroup.add(flBody, flBulb, flCone);
  paddyWorld.add(flashlightGroup);

  // Father's note paper prop in s14
  const notePaper = makePaintedBox(
    0.26,
    0.34,
    0.03,
    createPaintedMaterial('plaster', { color: '#FAF3DF' }),
    true
  );
  paddyWorld.add(notePaper);

  // Consistent Cast Members in Paddy World
  const pakDarto = createCastMember('suami', 'kokoZaitun');
  const pakSalim = createCastMember('ayah', 'kokoPutih');
  const anakDarto = createCastMember('teman1', 'kasual');
  paddyWorld.add(pakDarto.group, pakSalim.group, anakDarto.group);

  scene.add(paddyWorld);

  // =========================================================================
  // WORLD 2: PADANG MAHSYAR (Afterlife 7 Earths + Vast Crowd)
  // =========================================================================
  const mahsyarWorld = new THREE.Group();

  const sandMat = createPaintedMaterial('stone', { color: '#DDA25A', repeat: [12, 12] });
  const mahsyarGround = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), sandMat);
  mahsyarGround.rotation.x = -Math.PI / 2;
  mahsyarGround.receiveShadow = true;
  mahsyarWorld.add(mahsyarGround);

  const horizonGlow = createVolumetricShaft({ width: 8.5, height: 9.0, color: '#FF943A', opacity: 0.26 });
  horizonGlow.position.set(0, 4.2, -8.5);
  mahsyarWorld.add(horizonGlow);

  const emberField = createEmberField({ count: 110, spreadX: 10, spreadY: 7.0, spreadZ: 10, color: '#FFC05A' });
  mahsyarWorld.add(emberField);

  // Near tier: 12 Full 3D Chibi figurines; Far tier: 42 lightweight painted 3D silhouettes
  const crowdNear = new THREE.Group();
  const crowdRoles = ['suami', 'istri', 'ayah', 'ibu', 'teman1', 'teman2'];
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 6);
    const col = i % 6;
    const role = crowdRoles[i % crowdRoles.length];
    const m = createCastMember(role, 'kokoPutih');
    m.group.position.set(
      (col - 2.5) * 1.55 + Math.sin(i * 4.3) * 0.28,
      0,
      -3.8 - row * 1.7 + Math.cos(i * 2.9) * 0.25
    );
    m.setPose({ expression: 'worried', slouch: 0.25 });
    crowdNear.add(m.group);
  }

  const crowdFar = new THREE.Group();
  const robeMat = createPaintedMaterial('fabric', { color: '#EAE5DA' });
  const skinMat = createPaintedMaterial('plaster', { color: '#D8A47F' });
  const bodyGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.95, 8);
  const headGeo = new THREE.SphereGeometry(0.21, 10, 8);
  for (let i = 0; i < 42; i++) {
    const row = Math.floor(i / 14);
    const col = i % 14;
    const fig = new THREE.Group();
    const b = new THREE.Mesh(bodyGeo, robeMat);
    b.position.y = 0.48;
    const h = new THREE.Mesh(headGeo, skinMat);
    h.position.y = 1.12;
    fig.add(b, h);
    fig.position.set(
      (col - 6.5) * 1.45 + Math.sin(i * 3.7) * 0.35,
      0,
      -7.6 - row * 2.1 + Math.cos(i * 2.3) * 0.35
    );
    crowdFar.add(fig);
  }
  mahsyarWorld.add(crowdNear, crowdFar);

  const dartoMahsyar = createCastMember('suami', 'kokoPutih');
  dartoMahsyar.group.position.set(0, 0, 0);
  mahsyarWorld.add(dartoMahsyar.group);

  const sevenRings = createSevenEarthRings();
  sevenRings.position.set(0, 0, 0.08);
  mahsyarWorld.add(sevenRings);

  scene.add(mahsyarWorld);

  // =========================================================================
  // WORLD 3: VILLAGE GRAVEYARD (Desaturated Gray)
  // =========================================================================
  const graveWorld = new THREE.Group();

  const graveGrassMat = createPaintedMaterial('grass', { color: '#556B50', repeat: [8, 8] });
  const graveGround = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), graveGrassMat);
  graveGround.rotation.x = -Math.PI / 2;
  graveGround.receiveShadow = true;
  graveWorld.add(graveGround);

  const pathMat = createPaintedMaterial('stone', { color: '#A8A59E', repeat: [2, 8] });
  const path = makePaintedBox(1.6, 0.08, 18, pathMat, true);
  path.position.set(0, 0.04, 0);
  graveWorld.add(path);

  const moundMat = createPaintedMaterial('stone', { color: '#634A37' });
  const mound = makePaintedBox(1.2, 0.24, 2.0, moundMat, true);
  mound.position.set(0.25, 0.12, -1.55);
  graveWorld.add(mound);

  const nisanMat = createPaintedMaterial('plaster', { color: '#DDD9D0' });
  const headstone = makePaintedBox(0.32, 0.7, 0.12, nisanMat, true);
  headstone.position.set(0.25, 0.49, -2.35);
  const footstone = makePaintedBox(0.26, 0.54, 0.12, nisanMat, true);
  footstone.position.set(0.25, 0.41, -0.78);
  graveWorld.add(headstone, footstone);

  // Colorful red, yellow, white flower petals on Pak Darto's fresh grave
  const petalColors = ['#D44B4B', '#E8C547', '#F2EEE6'];
  const petalMats = petalColors.map((c) => createPaintedMaterial('plaster', { color: c }));
  for (let i = 0; i < 20; i++) {
    const petal = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.03, 0.085), petalMats[i % 3]);
    petal.position.set(
      0.25 + Math.sin(i * 4.1) * 0.42,
      0.26,
      -1.55 + Math.cos(i * 3.3) * 0.72
    );
    petal.rotation.y = i * 0.7;
    graveWorld.add(petal);
  }

  // Dense background tombstones + shady graveyard trees
  const bgGraves = [
    [-2.2, -2.6], [2.4, -2.4], [-3.0, -4.8], [1.9, -4.6], [-1.2, -5.6],
    [3.4, -5.8], [-3.6, -7.2], [0.4, -7.0], [2.8, -7.8], [-1.8, -8.2],
  ];
  for (const [gx, gz] of bgGraves) {
    const m = makePaintedBox(0.9, 0.18, 1.5, moundMat, true);
    m.position.set(gx, 0.09, gz);
    const n = makePaintedBox(0.26, 0.56, 0.1, nisanMat, true);
    n.position.set(gx, 0.37, gz - 0.55);
    graveWorld.add(m, n);
  }
  const graveTreeL = createVillageTree(1.25, false);
  graveTreeL.position.set(-4.2, 0, -6.5);
  const graveTreeR = createVillageTree(1.15, false);
  graveTreeR.position.set(4.3, 0, -7.2);
  graveWorld.add(graveTreeL, graveTreeR);

  const istriDarto = createCastMember('istri', 'gamisNavy');
  const anakGrave = createCastMember('teman1', 'kasual');
  istriDarto.group.position.set(-0.62, 0, -0.45);
  anakGrave.group.position.set(0.22, 0, -0.3);
  istriDarto.group.rotation.y = Math.PI * 0.92;
  anakGrave.group.rotation.y = Math.PI * 0.96;
  graveWorld.add(istriDarto.group, anakGrave.group);

  scene.add(graveWorld);

  // =========================================================================
  // FRAME UPDATE DIRECTOR (1-of-1 Camera + Expressive Acting)
  // =========================================================================
  function update(t, shot, camera) {
    const p = shot.progress;

    paddyWorld.visible = shot.scene === 'paddy' || shot.scene === 'night';
    mahsyarWorld.visible = shot.scene === 'mahsyar';
    graveWorld.visible = shot.scene === 'graveyard';

    let shakeIntensity =
      shot.shakeAt != null && Math.abs(t - shot.shakeAt) < 0.45
        ? (1 - Math.abs(t - shot.shakeAt) / 0.45) * 0.14
        : 0;

    pakDarto.group.visible = false;
    pakSalim.group.visible = false;
    anakDarto.group.visible = false;
    flashlightGroup.visible = false;
    notePaper.visible = false;
    moonGroup.visible = false;
    digHole.visible = false;
    sunShaft.visible = false;
    clouds.visible = shot.scene === 'paddy';

    if (paddyWorld.visible) {
      riceField.userData.update(t);
      clouds.userData.update(t);
    }

    const cardOpts = {};
    // Full 3D articulated pose mapper (maps high-level armAction & expressions to 3D joints)
    const faceChar = (member, pose = {}) => {
      const exprAlias = {
        crying: 'worried',
        sad: 'worried',
        smirk: 'determined',
      };
      const out = {
        ...pose,
        expression: exprAlias[pose.expression] || pose.expression || 'warmSmile',
      };
      if (pose.armAction === 'pullObject') {
        out.armL = [-0.26, -0.06];
        out.armR = [0.26, -0.06];
      } else if (pose.armAction === 'thinkingChin') {
        out.armL = [-0.45, 0.45];
        out.armR = [0.16, -0.18];
        out.headTilt = pose.headTilt ?? 0.14;
      } else if (pose.armAction === 'prayHands') {
        out.armL = [-0.16, 0.08];
        out.armR = [0.16, 0.08];
        out.lookY = pose.lookY ?? 0.28;
      } else if (pose.armAction === 'stressHead') {
        out.armL = [-0.24, -0.38];
        out.armR = [0.24, -0.38];
      } else if (pose.armAction === 'holdForward') {
        out.armL = pose.armL || [-0.45, 0.45];
        out.armR = [0.32, 0.04];
      } else if (pose.armAction === 'holdHeart') {
        out.armL = [-0.45, 0.45];
        out.armR = [0.15, 0.06];
      }
      member.setPose(out);
    };

    // -----------------------------------------------------------------------
    // SHOT-BY-SHOT 1-OF-1 DIRECTING
    // -----------------------------------------------------------------------
    if (shot.id === 's01_hook_patok') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t);

      bpnPost.position.set(0, 0.24, 0);
      bpnPost.rotation.set(0, 0, 0);

      // Sweeping diagonal high-to-low dolly push right into the BPN post
      const e = smoothstep(0, 1, p);
      camera.position.set(lerp(1.55, 0.18, e), lerp(2.25, 0.88, e), lerp(5.4, 1.85, e));
      camera.lookAt(0, lerp(0.4, 0.58, e), 0);
    } else if (shot.id === 's02_hook_mahsyar') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      emberField.userData.update(t);
      horizonGlow.userData.update(t);

      // 7 rings slam down ONE BY ONE with impact shake & crush squash!
      let impactPulse = 0;
      sevenRings.userData.rings.forEach((r, idx) => {
        const dropStart = 0.08 + idx * 0.085;
        const dropEnd = dropStart + 0.11;
        const k = smoothstep(dropStart, dropEnd, p);
        r.visible = p >= dropStart;
        r.position.y = lerp(3.6, r.userData.targetY, easeOutBack(k));
        r.scale.setScalar(lerp(1.22, 1.0, k));
        if (Math.abs(p - dropEnd) < 0.035) {
          impactPulse = Math.max(impactPulse, (1 - Math.abs(p - dropEnd) / 0.035) * 0.11);
        }
      });
      shakeIntensity = Math.max(shakeIntensity, impactPulse);

      const crushK = smoothstep(0.18, 0.88, p);
      const shiverX = p > 0.35 ? Math.sin(t * 36) * 0.025 : 0;
      dartoMahsyar.group.position.set(shiverX, lerp(0, -0.1, crushK), 0);
      dartoMahsyar.group.rotation.y = 0;
      faceChar(dartoMahsyar,
        {
          expression: p < 0.24 ? 'surprised' : 'crying',
          armAction: p < 0.24 ? 'holdForward' : 'stressHead',
          emote: p > 0.45 ? 'storm' : 'sweat',
          slouch: crushK * 0.8,
          squashX: 1 + impactPulse * 1.1 + crushK * 0.06,
          squashY: 1 - impactPulse * 1.2 - crushK * 0.07,
          strictFront: true,
        },
        cardOpts
      );

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.38,
        endY: 1.16,
        startZ: 4.5,
        endZ: 2.75,
        target: [0, 0.96, 0],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's03_neighbors') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t);

      bpnPost.position.set(0, 0.24, 0);
      pakDarto.group.visible = true;
      pakSalim.group.visible = true;

      // Friendly animated hop & wave toward each other
      const hopD = Math.abs(Math.sin(t * 4.2)) * 0.06;
      const hopS = Math.abs(Math.sin(t * 4.2 + 1.1)) * 0.06;
      pakDarto.group.position.set(-0.76, 0.2 + hopD, 0.1);
      pakDarto.group.rotation.y = 0.65;
      pakSalim.group.position.set(0.76, 0.2 + hopS, 0.1);
      pakSalim.group.rotation.y = -0.65;

      faceChar(pakDarto,
        breathePose(t, {
          ...wavePose(t, 'R', 'warmSmile'),
          armAction: 'wave',
          bodyTilt: Math.sin(t * 4.2) * 0.06,
        }),
        cardOpts
      );
      faceChar(pakSalim,
        breathePose(t + 0.5, {
          ...wavePose(t + 0.5, 'L', 'happy'),
          armAction: 'wave',
          bodyTilt: -Math.sin(t * 4.2) * 0.06,
        }),
        cardOpts
      );

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 5.5,
        startAngle: -0.22,
        endAngle: 0.22,
        startY: 1.55,
        endY: 1.42,
        target: [0, 0.95, 0],
      });
    } else if (shot.id === 's04_patok_aerial') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      bpnPost.position.set(0, 0.24, 0);

      // Sweeping diagonal drone flyover along the lush rice paddy bund
      const e = smoothstep(0, 1, p);
      camera.position.set(lerp(-2.2, 2.1, e), lerp(4.6, 3.3, e), lerp(6.6, 4.4, e));
      camera.lookAt(0, 0.35, lerp(-2.2, 0.4, e));
    } else if (shot.id === 's05_night_walk') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.nightFlashlight);
      skyBackdrop.material = skyNightMat;
      moonGroup.visible = true;

      bpnPost.position.set(0, 0.24, 0);
      pakDarto.group.visible = true;
      flashlightGroup.visible = true;

      // Sneaky tiptoe walk with bouncy steps + looking left/right nervously!
      const walkK = smoothstep(0, 1, p);
      const xPos = lerp(-1.5, -0.45, walkK);
      const stepBounce = Math.abs(Math.sin(t * 6.5)) * 0.08;
      pakDarto.group.position.set(xPos, 0.22 + stepBounce, 0.32);

      // Look around nervously mid-walk
      const lookAround = Math.sin(t * 3.8) * 0.45;
      pakDarto.group.rotation.y = 0.65 + lookAround;

      flashlightGroup.position.set(xPos + 0.24, 0.88 + stepBounce * 0.5, 0.56);
      flashlightGroup.rotation.y = 0.45 + Math.sin(t * 3.8) * 0.5;
      lighting.practicalA.position.set(xPos + 0.4, 1.05, 0.95);

      faceChar(pakDarto,
        {
          ...walkPose(t, 6.5, 'determined'),
          armAction: 'holdForward',
          emote: 'sweat',
          bodyTilt: 0.1 + Math.sin(t * 6.5) * 0.05,
          squashY: 1 - stepBounce * 0.5,
          squashX: 1 + stepBounce * 0.4,
        },
        cardOpts
      );

      applyCameraRig(camera, 'lateralTrack', p, {
        startX: -1.35,
        endX: -0.05,
        y: 1.42,
        z: 4.4,
        startLookX: -1.1,
        endLookX: -0.15,
        target: [0, 0.95, 0],
      });
    } else if (shot.id === 's06_night_pull') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.nightFlashlight);
      skyBackdrop.material = skyNightMat;
      moonGroup.visible = true;
      digHole.visible = true;
      pakDarto.group.visible = true;
      flashlightGroup.visible = true;

      // Phase 1 (0..0.38): Tug & yank post out of ground with strain tremor!
      // Phase 2 (0.38..0.72): Carry post 1 jengkal (+0.52m right)
      // Phase 3 (0.72..1.0): Slam/plant it firmly into neighbor's side!
      const pullK = smoothstep(0.08, 0.38, p);
      const shiftK = smoothstep(0.4, 0.72, p);
      const plantK = smoothstep(0.74, 0.92, p);

      const strainTremor = p > 0.08 && p < 0.36 ? Math.sin(t * 42) * 0.02 : 0;
      const postX = lerp(0, 0.52, shiftK) + strainTremor;
      const postY = lerp(0.24, 0.86, pullK) - lerp(0, 0.62, plantK);
      bpnPost.position.set(postX, postY, 0);
      bpnPost.rotation.z = strainTremor * 2.5;

      const dartoX = lerp(-0.56, -0.06, shiftK) + strainTremor * 0.6;
      const crouchY = p > 0.74 && p < 0.95 ? -0.08 * Math.sin(plantK * Math.PI) : 0;
      pakDarto.group.position.set(dartoX, 0.22 + crouchY, 0.14);
      pakDarto.group.rotation.y = 0.72;

      flashlightGroup.position.set(dartoX + 0.24, 0.72, 0.42);
      flashlightGroup.rotation.y = 0.55;
      lighting.practicalA.position.set(postX, 1.05, 0.95);

      const plantShake = Math.abs(p - 0.91) < 0.05 ? (1 - Math.abs(p - 0.91) / 0.05) * 0.08 : 0;

      faceChar(pakDarto,
        {
          expression: p < 0.38 ? 'angryGritted' : p < 0.74 ? 'determined' : 'smirk',
          armAction: p < 0.92 ? 'pullObject' : 'relaxed',
          emote: p < 0.7 ? 'sweat' : null,
          bodyTilt: p < 0.38 ? -0.14 : p < 0.74 ? 0.08 : 0.12 * (1 - plantK),
          squashX: p < 0.38 ? 0.95 : 1 + plantShake * 0.8,
          squashY: p < 0.38 ? 1.06 : 1 - plantShake * 0.9,
        },
        cardOpts
      );

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: -0.05,
        endX: 0.24,
        startY: 1.32,
        endY: 1.12,
        startZ: 4.3,
        endZ: 3.4,
        target: [lerp(-0.08, 0.22, shiftK), 0.85, 0],
        shakeIntensity: plantShake,
        time: t,
      });
    } else if (shot.id === 's07_night_smirk') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.nightFlashlight);
      skyBackdrop.material = skyNightMat;
      moonGroup.visible = true;
      pakDarto.group.visible = true;
      flashlightGroup.visible = true;

      bpnPost.position.set(0.52, 0.24, 0);
      pakDarto.group.position.set(0, 0.22, 0.1);
      pakDarto.group.rotation.y = Math.sin(t * 1.4) * 0.12;
      flashlightGroup.position.set(0.24, 0.76, 0.48);
      flashlightGroup.rotation.y = -0.3;
      lighting.practicalA.position.set(0.15, 0.85, 0.95);

      faceChar(pakDarto,
        breathePose(t, {
          expression: 'smirk',
          armAction: 'holdForward',
          strictFront: true,
        }),
        cardOpts
      );

      // Low-angle dramatic smirk -> smooth whip-tilt up to the silent full moon
      const tiltK = smoothstep(0.52, 0.96, p);
      camera.position.set(lerp(-0.08, 0.35, tiltK), lerp(1.05, 1.65, tiltK), lerp(2.85, 3.5, tiltK));
      camera.lookAt(lerp(0, 1.9, tiltK), lerp(1.12, 7.2, tiltK), lerp(0, -13.0, tiltK));
    } else if (shot.id === 's08_timelapse') {
      // Real day-to-sunset-to-dusk sky & lighting timelapse!
      if (p < 0.33) {
        lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
        skyBackdrop.material = skyDayMat;
      } else if (p < 0.68) {
        lighting.applyPreset('sunriseBuild');
        skyBackdrop.material = skySunsetMat;
      } else {
        lighting.applyPreset('goldenDay', {
          ...WORLD_LIGHTING_PRESETS.afterlifeEmber,
          bg: 0xc26c34,
          fogColor: 0xd98a52,
          fogDensity: 0.012,
        });
        skyBackdrop.material = skySunsetMat;
      }
      sunShaft.visible = true;
      sunShaft.userData.update(t * 3.0);

      // Post hops dramatically further right year after year
      const step = Math.floor(p * 4);
      const frac = (p * 4) % 1;
      const hopK = smoothstep(0.52, 0.92, frac);
      const postX = 0.52 + step * 0.27 + hopK * 0.27;
      bpnPost.position.set(Math.min(1.58, postX), 0.24 + Math.sin(hopK * Math.PI) * 0.34, 0);
      bpnPost.rotation.z = -Math.sin(hopK * Math.PI) * 0.16;

      applyCameraRig(camera, 'lateralTrack', p, {
        startX: 0.35,
        endX: 1.38,
        y: 1.3,
        z: 3.35,
        startLookX: 0.45,
        endLookX: 1.38,
        target: [0, 0.58, 0],
      });
    } else if (shot.id === 's09_salim_confused') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;

      bpnPost.position.set(1.45, 0.24, 0);
      pakSalim.group.visible = true;

      const walkDone = smoothstep(0, 0.44, p);
      const sx = lerp(1.15, 0.28, walkDone);
      const stepBounce = p < 0.44 ? Math.abs(Math.sin(t * 6.0)) * 0.07 : 0;
      pakSalim.group.position.set(sx, 0.22 + stepBounce, 0.2);

      // Walk in, stop, look left-right in confusion with thinkingChin!
      const lookSwing = p >= 0.44 ? Math.sin((p - 0.44) * 14) * 0.38 : 0;
      pakSalim.group.rotation.y = p < 0.44 ? -0.68 : 0.12 + lookSwing;

      faceChar(pakSalim,
        p < 0.44
          ? walkPose(t, 6.0, 'worried')
          : breathePose(t, {
              expression: 'worried',
              armAction: 'thinkingChin',
              emote: 'sweat',
              bodyTilt: lookSwing * 0.15,
            }),
        cardOpts
      );

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0.6,
        endX: 0.26,
        startY: 1.4,
        endY: 1.25,
        startZ: 4.2,
        endZ: 3.15,
        target: [sx, 1.0, 0.1],
      });
    } else if (shot.id === 's10_hadith_laknat') {
      lighting.applyPreset('sunriseBuild');
      skyBackdrop.material = skySunsetMat;
      sunShaft.visible = true;
      sunShaft.userData.setColor('#FFB95C');
      sunShaft.userData.update(t);

      bpnPost.position.set(1.0, 0.24, 0);
      bpnPost.rotation.set(0, 0, 0);

      applyCameraRig(camera, 'lowAngleAwe', p, {
        startX: 0.5,
        endX: 0.92,
        startY: 0.62,
        endY: 0.88,
        startZ: 3.3,
        endZ: 2.3,
        startLookY: 0.72,
        endLookY: 1.72,
        target: [0.98, 0.9, 0],
      });
    } else if (shot.id === 's11_hadith_seven') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      emberField.userData.update(t);
      horizonGlow.userData.update(t);

      sevenRings.userData.rings.forEach((r, idx) => {
        r.visible = true;
        r.position.y = r.userData.targetY + Math.sin(t * 2.8 + idx) * 0.015;
        r.scale.setScalar(1.0);
      });

      const tremble = Math.sin(t * 32) * 0.022;
      dartoMahsyar.group.position.set(tremble, -0.06, 0);
      dartoMahsyar.group.rotation.y = 0;
      faceChar(dartoMahsyar,
        breathePose(t, {
          expression: 'crying',
          armAction: 'stressHead',
          emote: 'storm',
          slouch: 0.65,
          strictFront: true,
        }),
        cardOpts
      );

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 5.5,
        startAngle: -0.38,
        endAngle: 0.38,
        startY: 2.25,
        endY: 1.42,
        target: [0, 0.95, 0],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's12_mahsyar_close') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      emberField.userData.update(t);
      horizonGlow.userData.update(t);

      sevenRings.userData.rings.forEach((r) => {
        r.visible = true;
        r.position.y = r.userData.targetY - p * 0.06;
        r.scale.setScalar(1.0);
      });

      const tremble = Math.sin(t * 36) * 0.026;
      dartoMahsyar.group.position.set(tremble, -0.08 - p * 0.07, 0);
      dartoMahsyar.group.rotation.y = 0;
      faceChar(dartoMahsyar,
        {
          expression: 'crying',
          armAction: 'stressHead',
          emote: 'storm',
          slouch: 0.8 + p * 0.25,
          squashX: 1.05 + p * 0.04,
          squashY: 0.94 - p * 0.04,
          strictFront: true,
        },
        cardOpts
      );

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.38,
        endY: 1.18,
        startZ: 3.15,
        endZ: 2.2,
        target: [0, 0.96, 0],
      });
    } else if (shot.id === 's13_graveyard') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.desaturatedGray);

      faceChar(istriDarto,
        breathePose(t, { expression: 'sad', armAction: 'prayHands', slouch: 0.35 }, 0.014),
        cardOpts
      );
      faceChar(anakGrave,
        breathePose(t + 0.6, { expression: 'sad', armAction: 'prayHands', slouch: 0.3 }, 0.014),
        cardOpts
      );

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: -0.42,
        endX: -0.12,
        startY: 1.72,
        endY: 1.48,
        startZ: 3.45,
        endZ: 2.45,
        target: [-0.08, 0.82, -1.2],
      });
    } else if (shot.id === 's14_son_returns') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.setColor('#FFF4D2');
      sunShaft.userData.update(t);

      anakDarto.group.visible = true;
      pakSalim.group.visible = true;

      // Phase 1 (0..0.44): Son earnestly shows father's note to Pak Salim
      // Phase 2 (0.44..0.92): Son walks & lifts BPN post back to its true center 0.0!
      const moveK = smoothstep(0.45, 0.92, p);
      const liftArc = Math.sin(moveK * Math.PI) * 0.45;
      bpnPost.position.set(lerp(1.1, 0, moveK), 0.24 + liftArc, 0);
      bpnPost.rotation.z = Math.sin(moveK * Math.PI) * 0.14;

      const walkStep = p >= 0.45 && p < 0.92 ? Math.abs(Math.sin(t * 6.5)) * 0.06 : 0;
      anakDarto.group.position.set(lerp(-0.74, -0.42, moveK), 0.22 + walkStep, 0.15);
      anakDarto.group.rotation.y = 0.6;
      pakSalim.group.position.set(0.8, 0.22, 0.15);
      pakSalim.group.rotation.y = -0.6;

      notePaper.visible = p < 0.48;
      notePaper.position.set(-0.24, 0.98 + Math.sin(t * 3) * 0.03, 0.38);
      notePaper.rotation.y = 0.35;

      faceChar(anakDarto,
        breathePose(t, {
          expression: p < 0.48 ? 'worried' : 'warmSmile',
          armAction: p < 0.45 ? 'holdForward' : p < 0.92 ? 'pullObject' : 'prayHands',
          emote: p >= 0.9 ? 'heart' : null,
          bodyTilt: p >= 0.45 && p < 0.92 ? 0.1 : 0,
        }),
        cardOpts
      );
      faceChar(pakSalim,
        breathePose(t + 0.4, {
          expression: p < 0.55 ? 'surprised' : 'happy',
          armAction: p < 0.55 ? 'thinkingChin' : 'holdHeart',
          emote: p >= 0.88 ? 'heart' : null,
        }),
        cardOpts
      );

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 5.4,
        startAngle: -0.18,
        endAngle: 0.16,
        startY: 1.48,
        endY: 1.38,
        target: [0.08, 0.92, 0],
      });
    } else if (shot.id === 's15_outro_crane') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t);

      bpnPost.position.set(0, 0.24, 0);
      bpnPost.rotation.set(0, 0, 0);
      anakDarto.group.visible = true;
      pakSalim.group.visible = true;

      anakDarto.group.position.set(-0.74, 0.22, 0.15);
      anakDarto.group.rotation.y = 0.45;
      pakSalim.group.position.set(0.74, 0.22, 0.15);
      pakSalim.group.rotation.y = -0.45;

      faceChar(anakDarto,
        breathePose(t, { expression: 'warmSmile', armAction: 'wave', emote: 'heart' }),
        cardOpts
      );
      faceChar(pakSalim,
        breathePose(t + 0.5, { expression: 'happy', armAction: 'wave' }),
        cardOpts
      );

      // Soaring cinematic drone pull-out revealing the entire village & lush rice paddies
      applyCameraRig(camera, 'cranePullOut', p, {
        startX: 0.1,
        endX: 1.85,
        startY: 1.45,
        endY: 7.4,
        startZ: 4.1,
        endZ: 12.2,
        target: [0, 0.95, -1.2],
        endTargetY: 0.2,
      });
    }
    camera.updateMatrixWorld(true);
    scene.updateMatrixWorld(true);
  }

  return { update };
}
