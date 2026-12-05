import * as THREE from 'three';
import { createCastMember, walkPose, wavePose } from './chibiFull3d.js';
import {
  WORLD_LIGHTING_PRESETS,
  createEmberField,
} from './directorKit.js';
import {
  createPaintedMaterial,
  createSkyTexture,
  makePaintedBox,
} from './paintedTextures.js';
import { LightingRig, createVolumetricShaft } from './lighting.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (x) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

/**
 * Smooth 1-of-1 cinematic camera with dynamic FOV, gentle handheld drift, and impact shake.
 */
function setCinematicCam(camera, pos, target, opts = {}) {
  const t = opts.t ?? 0;
  const drift = opts.drift ?? 0.03;
  const shake = opts.shake ?? 0;
  const dx = Math.sin(t * 1.1) * drift + Math.sin(t * 19.0) * shake;
  const dy = Math.cos(t * 0.9) * drift * 0.7 + Math.cos(t * 23.0) * shake * 0.7;

  camera.position.set(pos[0] + dx, pos[1] + dy, pos[2]);
  camera.lookAt(target[0], target[1], target[2]);

  if (opts.fov && Math.abs(camera.fov - opts.fov) > 0.05) {
    camera.fov = opts.fov;
    camera.updateProjectionMatrix();
  }
}

/**
 * Deep charcoal-black obsidian wall with organic sparse lightning-like golden lava cracks (zero vertical stretching!).
 */
function createObsidianLavaMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1D1612';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dark stone mottling
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(10, 7, 5, 0.28)' : 'rgba(48, 35, 26, 0.2)';
    ctx.fillRect((i * 73) % 512, (i * 119) % 512, 36 + (i % 34), 28 + (i % 30));
  }

  // Sparse organic branching cracks
  const cracks = [];
  for (let c = 0; c < 10; c++) {
    const pts = [];
    let x = 40 + ((c * 97) % 430);
    let y = 20 + ((c * 131) % 380);
    pts.push([x, y]);
    for (let s = 0; s < 5; s++) {
      x += Math.sin(c * 3.1 + s * 2.4) * 32;
      y += 22 + Math.cos(c * 1.7 + s * 2.1) * 18;
      pts.push([x, y]);
    }
    cracks.push(pts);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const strokeCracks = (color, w) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    for (const pts of cracks) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  };
  strokeCracks('rgba(255, 80, 0, 0.28)', 8);
  strokeCracks('rgba(255, 138, 28, 0.85)', 2.4);
  strokeCracks('#FFE799', 1.0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#FF6A14'),
    emissiveMap: tex,
    emissiveIntensity: 0.72,
    roughness: 0.85,
  });
}

/**
 * Scorched orange desert ground with glowing lava fissure cracks near the fortress.
 */
function createScorchedGroundMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#D97B29';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(175, 80, 18, 0.2)' : 'rgba(255, 168, 72, 0.18)';
    ctx.beginPath();
    ctx.ellipse((i * 71) % 512, (i * 113) % 512, 26 + (i % 34), 14 + (i % 20), (i % 5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
}

/**
 * Checkered warm marble floor for the Palace banquet hall.
 */
function createCheckeredMarbleMaterial(gray = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const c1 = gray ? '#7A7874' : '#F4E5C2';
  const c2 = gray ? '#63615E' : '#DFC38D';
  const cell = 64;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
}

/**
 * Crisp painted Mosque sign ("MASJID AL-IKHLAS").
 */
function createMasjidSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1B6B3A';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#F5D66B';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = '#FFF9E6';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MASJID AL-IKHLAS', 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft feathery volumetric flame plume texture (white-gold core -> orange -> crimson tip, zero hard edges).
 */
function createSoftFlameTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  // Outer crimson-red wispy glow
  const g1 = ctx.createRadialGradient(128, 330, 12, 128, 260, 145);
  g1.addColorStop(0.0, 'rgba(255, 100, 10, 0.72)');
  g1.addColorStop(0.5, 'rgba(235, 36, 0, 0.42)');
  g1.addColorStop(1.0, 'rgba(180, 10, 0, 0.0)');
  ctx.fillStyle = g1;
  ctx.beginPath();
  ctx.ellipse(128, 275, 110, 215, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mid bright orange flame body
  const g2 = ctx.createRadialGradient(128, 385, 10, 128, 345, 115);
  g2.addColorStop(0.0, 'rgba(255, 235, 130, 0.92)');
  g2.addColorStop(0.45, 'rgba(255, 145, 18, 0.75)');
  g2.addColorStop(1.0, 'rgba(255, 65, 0, 0.0)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.ellipse(128, 355, 78, 135, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hot white-yellow core at the base
  const g3 = ctx.createRadialGradient(128, 425, 4, 128, 420, 56);
  g3.addColorStop(0.0, 'rgba(255, 255, 235, 0.98)');
  g3.addColorStop(0.55, 'rgba(255, 220, 95, 0.75)');
  g3.addColorStop(1.0, 'rgba(255, 160, 20, 0.0)');
  ctx.fillStyle = g3;
  ctx.beginPath();
  ctx.ellipse(128, 420, 48, 65, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Massive roaring orange-crimson flame wall filling the horizon (zero rectangular banding!).
 */
function createMassiveFireWall(width = 64, count = 22, heightScale = 1.0) {
  const g = new THREE.Group();
  const flameTex = createSoftFlameTexture();
  const flameMat = new THREE.MeshBasicMaterial({
    map: flameTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    opacity: 0.88,
  });

  const plumes = [];
  for (let i = 0; i < count; i++) {
    const x = ((i / (count - 1)) - 0.5) * width;
    const h = (14.5 + (i % 4) * 3.8) * heightScale;
    const w = (6.8 + (i % 3) * 1.6) * heightScale;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMat);
    plane.position.set(x, h * 0.44, (i % 3) * 0.45);
    g.add(plane);
    plumes.push({ mesh: plane, baseY: h * 0.44, phase: i * 1.15 });
  }

  g.userData.update = (t) => {
    for (const pl of plumes) {
      const wave = 0.92 + Math.sin(t * 3.6 + pl.phase) * 0.1 + Math.cos(t * 2.1 + pl.phase) * 0.05;
      pl.mesh.scale.set(0.96 + (wave - 1) * 0.35, wave, 1);
      pl.mesh.position.y = pl.baseY + (wave - 1) * 1.2;
    }
  };
  return g;
}

/**
 * Helper to apply articulated Full 3D poses + smooth breathing.
 */
function poseFull3D(member, pose = {}, t = 0) {
  const exprAlias = { crying: 'worried', sad: 'worried', smirk: 'determined' };
  const b = Math.sin(t * 3.2) * 0.016;
  const out = {
    ...pose,
    expression: exprAlias[pose.expression] || pose.expression || 'warmSmile',
    squashX: (pose.squashX ?? 1) - b * 0.5,
    squashY: (pose.squashY ?? 1) + b,
  };
  if (pose.armAction === 'stressHead') {
    out.armL = [-0.24, -0.38];
    out.armR = [0.24, -0.38];
  } else if (pose.armAction === 'prayHands') {
    out.armL = [-0.16, 0.08];
    out.armR = [0.16, 0.08];
  } else if (pose.armAction === 'holdForward') {
    out.armL = [-0.26, 0.02];
    out.armR = [0.26, 0.02];
  } else if (pose.armAction === 'thinkingChin') {
    out.armL = [-0.45, 0.45];
    out.armR = [0.16, -0.18];
    out.headTilt = pose.headTilt ?? 0.14;
  } else if (pose.armAction === 'pointWarn') {
    out.armL = [-0.45, 0.45];
    out.armR = [0.55, -0.45];
  }
  member.setPose(out);
}

/**
 * Builds all 4 colossal 1-of-1 Chibi Full 3D worlds matching the reference video's scale & framing!
 */
export function buildStoryWorlds(scene) {
  const lighting = new LightingRig(scene);

  // =========================================================================
  // WORLD 1: COLOSSAL 7-GATE FORTRESS OF JAHANAM + 160-PERSON CROWD
  // =========================================================================
  const jahanamWorld = new THREE.Group();

  const scorchedMat = createScorchedGroundMaterial();
  const jGround = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), scorchedMat);
  jGround.rotation.x = -Math.PI / 2;
  jGround.receiveShadow = true;
  jahanamWorld.add(jGround);

  // Colossal 7-Gate Obsidian Fortress spanning x in [-26, 26], height 15m!
  const wallMat = createObsidianLavaMaterial();
  const doorMat = createPaintedMaterial('paintedMetal', { color: '#3E2616', roughness: 0.6 });
  const ringMat = new THREE.MeshStandardMaterial({ color: '#E8A838', metalness: 0.65, roughness: 0.3 });

  const fortress = new THREE.Group();
  fortress.position.set(0, 0, -24.0);

  // Solid continuous obsidian fortress wall spanning x in [-28, 28] (zero gaps between gates!)
  const gateXs = [-21, -14, -7, 0, 7, 14, 21];
  const allGatePivots = [];
  const allGateGlows = [];

  for (let i = 0; i < gateXs.length; i++) {
    const gx = gateXs[i];
    const isCenter = i === 3;
    const gW = isCenter ? 4.2 : 2.6;
    const gH = isCenter ? 8.2 : 5.6;

    // Continuous solid wall filler between adjacent gates
    const leftFillerW = isCenter ? 3.6 : i === 4 ? 3.6 : 4.4;
    const pilX = gx - gW * 0.5 - leftFillerW * 0.5;
    const pilL = makePaintedBox(leftFillerW + 0.15, 11.5, 2.6, wallMat, false);
    pilL.position.set(pilX, 5.75, 0);
    const spireL = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.0, 4), wallMat);
    spireL.position.set(pilX, 13.5, 0);
    spireL.rotation.y = Math.PI * 0.25;
    fortress.add(pilL, spireL);

    if (i === gateXs.length - 1) {
      const pilR = makePaintedBox(4.6, 11.5, 2.6, wallMat, false);
      pilR.position.set(gx + gW * 0.5 + 2.3, 5.75, 0);
      const spireR = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.0, 4), wallMat);
      spireR.position.set(gx + gW * 0.5 + 2.3, 13.5, 0);
      spireR.rotation.y = Math.PI * 0.25;
      fortress.add(pilR, spireR);
    }

    const lintelH = 11.5 - gH;
    const lintel = makePaintedBox(gW + 0.4, lintelH, 2.4, wallMat, true);
    lintel.position.set(gx, gH + lintelH * 0.5, 0);
    fortress.add(lintel);

    // Double swinging iron doors for EVERY SINGLE ONE of the 7 gates!
    const pivL = new THREE.Group();
    pivL.position.set(gx - gW * 0.5, 0, 1.05);
    const leafL = makePaintedBox(gW * 0.49, gH, 0.3, doorMat, true);
    leafL.position.set(gW * 0.245, gH * 0.5, 0);
    pivL.add(leafL);

    const pivR = new THREE.Group();
    pivR.position.set(gx + gW * 0.5, 0, 1.05);
    const leafR = makePaintedBox(gW * 0.49, gH, 0.3, doorMat, true);
    leafR.position.set(-gW * 0.245, gH * 0.5, 0);
    pivR.add(leafR);

    if (isCenter) {
      const rL = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 12, 24), ringMat);
      rL.position.set(gW * 0.36, gH * 0.44, 0.22);
      pivL.add(rL);
      const rR = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 12, 24), ringMat);
      rR.position.set(-gW * 0.36, gH * 0.44, 0.22);
      pivR.add(rR);
    }

    // Blinding molten gold-orange furnace glow behind each gate
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(gW * 1.05, gH * 1.02),
      new THREE.MeshBasicMaterial({ color: '#FFCC44' })
    );
    glow.position.set(gx, gH * 0.5, -0.1);

    fortress.add(pivL, pivR, glow);
    allGatePivots.push({ pivL, pivR });
    allGateGlows.push(glow);
  }

  jahanamWorld.add(fortress);

  // Massive fire wall blazing above the entire 7-gate fortress!
  const fireWall = createMassiveFireWall(64, 24, 1.0);
  fireWall.position.set(0, 9.0, -27.0);
  jahanamWorld.add(fireWall);

  const emberField = createEmberField({ count: 140, spreadX: 28, spreadY: 14, spreadZ: 30, color: '#FFD066' });
  jahanamWorld.add(emberField);

  // Earthly campfire foreground prop (cylindrical logs + smooth pale stones + soft volumetric fire plume!)
  const campfire = new THREE.Group();
  const logSideMat = new THREE.MeshStandardMaterial({ color: '#7D4A22', roughness: 0.78 });
  const logEndMat = new THREE.MeshStandardMaterial({ color: '#2B1A0E', roughness: 0.9 });
  const logGeo = new THREE.CylinderGeometry(0.105, 0.115, 1.15, 16);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#C2B3A3', roughness: 0.72 });

  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(logGeo, [logSideMat, logEndMat, logEndMat]);
    log.position.set(0, 0.11, 0);
    log.rotation.z = Math.PI * 0.5;
    log.rotation.y = (i / 4) * Math.PI + 0.25;
    log.rotation.x = 0.16;
    log.castShadow = true;
    campfire.add(log);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const stone = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), stoneMat);
    stone.scale.set(1.25, 0.58, 1.0);
    stone.position.set(Math.cos(a) * 0.58, 0.08, Math.sin(a) * 0.58);
    stone.castShadow = true;
    stone.receiveShadow = true;
    campfire.add(stone);
  }

  // Soft feathery volumetric fire plume (3 crossed radial gradient sprites — ZERO egg sphere!)
  const campFireTex = createSoftFlameTexture();
  const campFireMat = new THREE.MeshBasicMaterial({
    map: campFireTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const campFlameGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.85), campFireMat);
    fp.position.y = 0.78;
    fp.rotation.y = (i / 3) * Math.PI;
    campFlameGroup.add(fp);
  }
  campfire.add(campFlameGroup);

  // Two distant dark desert rocks (matching reference midground depth!)
  const rockDarkMat = new THREE.MeshStandardMaterial({ color: '#3E2A20', roughness: 0.9 });
  const farRock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), rockDarkMat);
  farRock1.scale.set(1.3, 0.85, 1.0);
  farRock1.position.set(-4.2, 0.45, -10.5);
  const farRock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), rockDarkMat);
  farRock2.scale.set(1.4, 0.75, 1.0);
  farRock2.position.set(-2.3, 0.3, -12.5);
  campfire.add(farRock1, farRock2);

  campfire.position.set(0, 0, 12.0);
  jahanamWorld.add(campfire);

  // 160 tiny colorful humans gathered far at the foot of the fortress (keeps foreground desert clean!)
  const crowdCount = 160;
  const crowdBodyInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.21, 0.88, 14),
    new THREE.MeshStandardMaterial({ roughness: 0.75 }),
    crowdCount
  );
  const crowdHeadInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.2, 16, 12),
    createPaintedMaterial('plaster', { color: '#D9A176' }),
    crowdCount
  );
  const palette = [
    new THREE.Color('#2E74B5'), new THREE.Color('#9E3B3B'), new THREE.Color('#4B8A4E'),
    new THREE.Color('#D6C8B4'), new THREE.Color('#6C5B7B'), new THREE.Color('#C88A36'),
  ];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < crowdCount; i++) {
    const row = Math.floor(i / 25);
    const col = i % 25;
    const x = (col - 12.0) * 1.9 + Math.sin(i * 4.7) * 0.45;
    const z = -9.5 - row * 1.9 + Math.cos(i * 3.3) * 0.45;
    dummy.position.set(x, 0.44, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    crowdBodyInst.setMatrixAt(i, dummy.matrix);
    crowdBodyInst.setColorAt(i, palette[i % palette.length]);

    dummy.position.set(x, 1.08, z);
    dummy.updateMatrix();
    crowdHeadInst.setMatrixAt(i, dummy.matrix);
  }
  crowdBodyInst.instanceMatrix.needsUpdate = true;
  if (crowdBodyInst.instanceColor) crowdBodyInst.instanceColor.needsUpdate = true;
  crowdHeadInst.instanceMatrix.needsUpdate = true;
  const crowdMass = new THREE.Group();
  crowdMass.add(crowdBodyInst, crowdHeadInst);
  jahanamWorld.add(crowdMass);

  // Foreground Chibi Full 3D heroes in Jahanam
  const heroJahanam = createCastMember('suami', 'kasual');
  const sideIstri = createCastMember('istri', 'gamisMarun');
  const sideTeman = createCastMember('teman1', 'kokoZaitun');
  const sideIbu = createCastMember('ibu', 'gamisCoksu');
  jahanamWorld.add(heroJahanam.group, sideIstri.group, sideTeman.group, sideIbu.group);

  scene.add(jahanamWorld);

  // =========================================================================
  // WORLD 2: TRUE INTERLOCKING 3D BRONZE CHAINS + ANGELIC LIGHT PILLARS
  // =========================================================================
  const chainsWorld = new THREE.Group();

  const chainFloor = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), scorchedMat);
  chainFloor.rotation.x = -Math.PI / 2;
  chainsWorld.add(chainFloor);

  const chainFire = createMassiveFireWall(54, 20, 0.6);
  chainFire.position.set(0, 1.5, -24);
  chainsWorld.add(chainFire);

  const chainEmbers = createEmberField({ count: 160, spreadX: 16, spreadY: 11, spreadZ: 22, color: '#FFF2C2', size: 0.08 });
  chainsWorld.add(chainEmbers);

  // Warm metallic bronze-brown interlocking links (88 tightly hooked oval links per strand -> ZERO gaps!)
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#6E4226',
    metalness: 0.42,
    roughness: 0.38,
    emissive: new THREE.Color('#2E1406'),
    emissiveIntensity: 0.35,
  });
  const linkGeo = new THREE.TorusGeometry(0.19, 0.062, 12, 22);
  linkGeo.scale(0.82, 1.32, 0.82); // Classic oval chain link shape!

  const chainStrands = 10;
  const linksPerStrand = 88;
  const totalLinks = chainStrands * linksPerStrand;
  const chainInst = new THREE.InstancedMesh(linkGeo, ironMat, totalLinks);
  chainsWorld.add(chainInst);

  // Bright vertical white-gold angelic light pillars gripping the top link right inside the upper frame!
  const angelPillars = [];
  const beamTexCanvas = document.createElement('canvas');
  beamTexCanvas.width = 128;
  beamTexCanvas.height = 256;
  const bctx = beamTexCanvas.getContext('2d');
  const bgrad = bctx.createLinearGradient(0, 0, 128, 0);
  bgrad.addColorStop(0.0, 'rgba(255,250,220,0.0)');
  bgrad.addColorStop(0.32, 'rgba(255,244,195,0.65)');
  bgrad.addColorStop(0.5, 'rgba(255,255,255,0.98)');
  bgrad.addColorStop(0.68, 'rgba(255,244,195,0.65)');
  bgrad.addColorStop(1.0, 'rgba(255,250,220,0.0)');
  bctx.fillStyle = bgrad;
  bctx.fillRect(0, 0, 128, 256);
  const beamTex = new THREE.CanvasTexture(beamTexCanvas);
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext('2d');
  const hgrad = hctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  hgrad.addColorStop(0.0, 'rgba(255,255,250,1.0)');
  hgrad.addColorStop(0.35, 'rgba(255,235,175,0.75)');
  hgrad.addColorStop(1.0, 'rgba(255,180,80,0.0)');
  hctx.fillStyle = hgrad;
  hctx.fillRect(0, 0, 128, 128);
  const haloMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(haloCanvas),
    transparent: true,
    depthWrite: false,
  });

  for (let s = 0; s < chainStrands; s++) {
    const u = s - (chainStrands - 1) * 0.5; // -4.5 .. +4.5
    const topX = u * 1.48;
    const topY = 6.35 - Math.abs(u) * 0.22;
    const topZ = 1.6 - Math.abs(u) * 0.25;

    const pillar = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 5.5), beamMat);
    beam.position.set(topX, topY + 2.45, topZ + 0.08);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), haloMat);
    halo.position.set(topX, topY + 0.08, topZ + 0.14);
    pillar.add(beam, halo);
    chainsWorld.add(pillar);
    angelPillars.push({ u, topX, topY, topZ, pillar });
  }

  const upVec = new THREE.Vector3(0, 1, 0);
  const pCurr = new THREE.Vector3();
  const pNext = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const quatAlign = new THREE.Quaternion();
  const quatTwist = new THREE.Quaternion();

  function chainPoint(out, u, topX, topY, topZ, f, tug) {
    const botX = u * 0.35;
    const botY = 0.5;
    const botZ = -21.0;
    const sag = -Math.sin(f * Math.PI) * 1.1 + tug * Math.sin(f * Math.PI);
    out.set(
      lerp(botX, topX, f),
      lerp(botY, topY, f * f * 0.45 + f * 0.55) + sag,
      lerp(botZ, topZ, f)
    );
  }

  function updateChains(t) {
    let idx = 0;
    for (let s = 0; s < chainStrands; s++) {
      const { u, topX, topY, topZ } = angelPillars[s];
      const tug = Math.sin(t * 2.5 + s * 0.7) * 0.08;

      for (let k = 0; k < linksPerStrand; k++) {
        const f = k / (linksPerStrand - 1);
        const fNext = Math.min(1, f + 0.012);
        chainPoint(pCurr, u, topX, topY, topZ, f, tug);
        chainPoint(pNext, u, topX, topY, topZ, fNext, tug);

        tangent.subVectors(pNext, pCurr).normalize();
        quatAlign.setFromUnitVectors(upVec, tangent);
        // Alternate 90-degree twist around the chain's own tangent axis so every ring interlocks!
        quatTwist.setFromAxisAngle(tangent, (k % 2) * (Math.PI * 0.5));
        dummy.position.copy(pCurr);
        dummy.quaternion.copy(quatTwist).multiply(quatAlign);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        chainInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    chainInst.instanceMatrix.needsUpdate = true;
  }
  updateChains(0);

  scene.add(chainsWorld);

  // =========================================================================
  // WORLD 3: BRIGHT INDONESIAN WORLD (4 Flashbacks + Radiant Mosque Ending)
  // =========================================================================
  const worldScene = new THREE.Group();

  const worldSky = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 36),
    new THREE.MeshBasicMaterial({ map: createSkyTexture('golden'), depthWrite: false })
  );
  worldSky.position.set(0, 12, -22);
  worldScene.add(worldSky);

  const wGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    createPaintedMaterial('grass', { color: '#5EB840', repeat: [12, 12] })
  );
  wGrass.rotation.x = -Math.PI / 2;
  wGrass.receiveShadow = true;
  worldScene.add(wGrass);

  const road = makePaintedBox(50, 0.08, 3.6, createPaintedMaterial('asphalt', { color: '#5C5F66', repeat: [10, 1] }), false);
  road.position.set(0, 0.04, 1.6);
  worldScene.add(road);

  const sidewalk = makePaintedBox(50, 0.14, 1.6, createPaintedMaterial('stone', { color: '#E2DDD2', repeat: [12, 1] }), true);
  sidewalk.position.set(0, 0.07, -0.8);
  worldScene.add(sidewalk);

  // Indonesian Masjid Al-Ikhlas with radiant glowing doorway
  const masjid = new THREE.Group();
  const mWallMat = createPaintedMaterial('plaster', { color: '#F8F4EA' });
  const mGreenMat = createPaintedMaterial('plaster', { color: '#1E7E45' });
  const mGoldMat = new THREE.MeshStandardMaterial({ color: '#F0C040', metalness: 0.5, roughness: 0.3 });

  const mBody = makePaintedBox(7.2, 4.2, 4.6, mWallMat, true);
  mBody.position.set(0, 2.1, -4.8);
  const mRoof = makePaintedBox(7.8, 0.4, 5.2, mGreenMat, true);
  mRoof.position.set(0, 4.35, -4.8);
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(1.85, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mGreenMat);
  mDome.position.set(0, 4.5, -4.8);
  const mSign = makePaintedBox(3.6, 0.72, 0.12, new THREE.MeshStandardMaterial({ map: createMasjidSignTexture() }), true);
  mSign.position.set(0, 3.8, -2.42);
  masjid.add(mBody, mRoof, mDome, mSign);

  for (const px of [-2.8, -1.2, 1.2, 2.8]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 4.0, 18), mWallMat);
    pil.position.set(px, 2.0, -2.55);
    pil.castShadow = true;
    masjid.add(pil);
  }
  const doorArch = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.11, 14, 28, Math.PI), mGoldMat);
  doorArch.position.set(0, 2.1, -2.44);
  const doorLight = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 2.85),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
  );
  doorLight.position.set(0, 1.42, -2.46);
  const doorHalo = createVolumetricShaft({ width: 3.4, height: 6.5, color: '#FFF6D0', opacity: 0.34 });
  doorHalo.position.set(0, 2.5, -1.6);
  masjid.add(doorArch, doorLight, doorHalo);
  worldScene.add(masjid);

  // Warung Kopi (s11_fb_gossip)
  const warung = new THREE.Group();
  const woodMat = createPaintedMaterial('woodPlank', { color: '#82542E' });
  const wCounter = makePaintedBox(3.6, 1.0, 0.85, woodMat, true);
  wCounter.position.set(0, 0.5, 0);
  const wRoof = makePaintedBox(4.0, 0.2, 1.7, createPaintedMaterial('brick', { color: '#2B5B84' }), true);
  wRoof.position.set(0, 2.8, -0.1);
  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.16, 14), createPaintedMaterial('plaster', { color: '#F2E8D5' }));
  cup1.position.set(-0.55, 1.08, 0.05);
  const cup2 = cup1.clone();
  cup2.position.set(0.55, 1.08, 0.05);
  const snack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.12, 16), createPaintedMaterial('plaster', { color: '#E8B84B' }));
  snack.position.set(0, 1.06, 0.05);
  warung.add(wCounter, wRoof, cup1, cup2, snack);
  warung.position.set(0, 0, -0.5);
  worldScene.add(warung);

  const beggarBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.1, 0.14, 16),
    createPaintedMaterial('paintedMetal', { color: '#8C8E94' })
  );
  worldScene.add(beggarBowl);

  const wHero = createCastMember('suami', 'kasual');
  const wAyah = createCastMember('ayah', 'kokoPutih');
  const wBeggar = createCastMember('teman2', 'kokoZaitun');
  const wFriend = createCastMember('teman1', 'kokoSlate');
  worldScene.add(wHero.group, wAyah.group, wBeggar.group, wFriend.group);

  scene.add(worldScene);

  // =========================================================================
  // WORLD 4: WIDE REGAL BANQUET PALACE -> DESATURATED ASH GRAY (s13 & s14)
  // =========================================================================
  const palaceWorld = new THREE.Group();

  const pFloorGold = createCheckeredMarbleMaterial(false);
  const pFloorGray = createCheckeredMarbleMaterial(true);
  const pFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 28), pFloorGold);
  pFloor.rotation.x = -Math.PI / 2;
  pFloor.receiveShadow = true;
  palaceWorld.add(pFloor);

  const pWallGold = createPaintedMaterial('plaster', { color: '#F2E0B6' });
  const pWallGray = createPaintedMaterial('plaster', { color: '#6E6C68' });
  const pBackWall = makePaintedBox(18, 9.0, 0.5, pWallGold, false);
  pBackWall.position.set(0, 4.5, -5.2);
  palaceWorld.add(pBackWall);

  // 3 tall sunlit arched palace windows (exact reference look!)
  const winGlowGold = new THREE.MeshBasicMaterial({ color: '#FFF6D4' });
  const winGlowGray = new THREE.MeshBasicMaterial({ color: '#A5A4A0' });
  const winArchGold = createPaintedMaterial('plaster', { color: '#E0B243' });
  const winArchGray = createPaintedMaterial('stone', { color: '#5C5A57' });
  const palaceWindows = [];
  for (const wx of [-3.4, 0, 3.4]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 4.4), winGlowGold);
    pane.position.set(wx, 4.4, -4.9);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.12, 12, 24, Math.PI), winArchGold);
    arch.position.set(wx, 6.55, -4.85);
    palaceWorld.add(pane, arch);
    palaceWindows.push({ pane, arch });
  }

  const carpetGold = createPaintedMaterial('fabric', { color: '#C42626' });
  const carpetGray = createPaintedMaterial('fabric', { color: '#585654' });
  const carpet = makePaintedBox(3.4, 0.04, 12, carpetGold, false);
  carpet.position.set(0, 0.02, 0.8);
  palaceWorld.add(carpet);

  const tableGold = createPaintedMaterial('woodPlank', { color: '#945B2A' });
  const tableGray = createPaintedMaterial('stone', { color: '#5E5C58' });
  const feastTable = makePaintedBox(5.2, 0.95, 1.35, tableGold, true);
  feastTable.position.set(0, 0.475, 0.2);
  palaceWorld.add(feastTable);

  const throneGold = createPaintedMaterial('plaster', { color: '#E0AC34' });
  const throneGray = createPaintedMaterial('stone', { color: '#63615E' });
  const throneBack = makePaintedBox(1.65, 2.9, 0.28, throneGold, true);
  throneBack.position.set(0, 1.5, -1.35);
  palaceWorld.add(throneBack);

  // 7 colorful feast platters + golden goblets -> dull gray rocks after fire dip!
  const foodColors = ['#E64B35', '#F2C14E', '#57B847', '#FFF0C2', '#9B5DE5', '#F48C06', '#E85D75'];
  const foodGoldMats = foodColors.map((c) => createPaintedMaterial('plaster', { color: c }));
  const foodGrayMat = createPaintedMaterial('stone', { color: '#696865' });
  const foodMeshes = [];
  for (let i = 0; i < 7; i++) {
    const fx = (i - 3) * 0.7;
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), foodGoldMats[i]);
    dish.scale.set(1.2, 0.65, 1.0);
    dish.position.set(fx, 1.08, 0.25);
    palaceWorld.add(dish);
    foodMeshes.push({ mesh: dish, goldMat: foodGoldMats[i] });
  }

  const ashField = createEmberField({ count: 80, spreadX: 8, spreadY: 6, spreadZ: 8, color: '#33312E', size: 0.07 });
  palaceWorld.add(ashField);

  // Wealthy man + 2 flanking Chibi attendants (wide regal composition!)
  const richMan = createCastMember('ayah', 'kokoPutih');
  const attendL = createCastMember('teman1', 'kokoZaitun');
  const attendR = createCastMember('teman2', 'kokoSlate');
  richMan.group.position.set(0, 0.2, -0.78);
  attendL.group.position.set(-1.95, 0.1, -0.85);
  attendR.group.position.set(1.95, 0.1, -0.85);
  palaceWorld.add(richMan.group, attendL.group, attendR.group);

  scene.add(palaceWorld);

  // =========================================================================
  // FRAME UPDATE DIRECTOR (Colossal 1-of-1 Reference Framing!)
  // =========================================================================
  function update(t, shot, camera) {
    const p = shot.progress;
    const e = easeInOutCubic(p);

    jahanamWorld.visible = shot.scene === 'jahanam';
    chainsWorld.visible = shot.scene === 'chains';
    worldScene.visible = shot.scene === 'world';
    palaceWorld.visible = shot.scene === 'palace';

    const shakeIntensity =
      shot.shakeAt != null && Math.abs(t - shot.shakeAt) < 0.5
        ? (1 - Math.abs(t - shot.shakeAt) / 0.5) * 0.14
        : 0;

    if (jahanamWorld.visible) {
      fireWall.userData.update(t);
      emberField.userData.update(t);
    }
    if (chainsWorld.visible) {
      chainFire.userData.update(t);
      chainEmbers.userData.update(t);
      updateChains(t);
    }

    campfire.visible = false;
    heroJahanam.group.visible = false;
    sideIstri.group.visible = false;
    sideTeman.group.visible = false;
    sideIbu.group.visible = false;
    crowdMass.visible = true;

    masjid.visible = true;
    warung.visible = false;
    beggarBowl.visible = false;
    wHero.group.visible = false;
    wAyah.group.visible = false;
    wBeggar.group.visible = false;
    wFriend.group.visible = false;

    const setAllGates = (openAmt) => {
      for (const gp of allGatePivots) {
        gp.pivL.rotation.y = -openAmt * 1.48;
        gp.pivR.rotation.y = openAmt * 1.48;
      }
      for (const gl of allGateGlows) {
        gl.visible = openAmt > 0.01;
      }
    };

    if (shot.id === 's01_gate_intro') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      setAllGates(0);
      allGateGlows[3].visible = true; // thin golden seam on center gate

      // EPIC WIDE ESTABLISHING SHOT: Hundreds of tiny humans beneath the towering 7-gate fortress & roaring sky!
      setCinematicCam(
        camera,
        [0, lerp(6.5, 4.2, e), lerp(16.0, 2.0, e)],
        [0, lerp(5.5, 5.2, e), -24.0],
        { fov: lerp(54, 46, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's02_hear_roar') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      setAllGates(0);

      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      sideTeman.group.visible = true;
      sideIbu.group.visible = true;
      heroJahanam.group.position.set(0, 0, 8.2);
      heroJahanam.group.rotation.y = 0;
      sideIstri.group.position.set(-1.05, 0, 8.0);
      sideIstri.group.rotation.y = 0.2;
      sideTeman.group.position.set(1.05, 0, 8.0);
      sideTeman.group.rotation.y = -0.2;
      sideIbu.group.position.set(-0.6, 0, 7.2);
      sideIbu.group.rotation.y = 0;

      const shocked = p > 0.3;
      poseFull3D(heroJahanam, { expression: shocked ? 'surprised' : 'worried', emote: shocked ? 'sweat' : null }, t);
      poseFull3D(sideIstri, { expression: shocked ? 'surprised' : 'worried' }, t + 0.3);
      poseFull3D(sideTeman, { expression: shocked ? 'surprised' : 'worried' }, t + 0.6);
      poseFull3D(sideIbu, { expression: 'worried' }, t + 0.9);

      const angle = lerp(-0.45, 0.12, e);
      const rad = lerp(4.8, 3.0, e);
      setCinematicCam(
        camera,
        [Math.sin(angle) * rad, lerp(1.55, 1.18, e), 8.2 + Math.cos(angle) * rad],
        [0, 1.08, 8.0],
        { fov: lerp(44, 34, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's03_chains') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);

      // Exact reference framing: clean orange desert floor at bottom, 10 interlocking chains fanning up to bright angelic light pillars at top!
      setCinematicCam(
        camera,
        [lerp(-0.4, 0.4, e), lerp(2.6, 3.6, e), lerp(8.4, 5.2, e)],
        [0, lerp(3.1, 4.1, e), -10.0],
        { fov: lerp(52, 48, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's04_campfire') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      setAllGates(0);
      allGateGlows[3].visible = true;
      campfire.visible = true;
      const flick = 0.94 + Math.sin(t * 5.0) * 0.07;
      campFlameGroup.scale.set(1 + (flick - 1) * 0.5, flick, 1 + (flick - 1) * 0.5);

      // Exact reference framing: campfire logs/stones at bottom, vast clean orange desert in middle, ENTIRE 7-tower fiery fortress at top!
      setCinematicCam(
        camera,
        [0, lerp(0.92, 2.2, e), lerp(14.2, 16.5, e)],
        [0, lerp(1.1, 3.6, e), -24.0],
        { fov: lerp(50, 54, e), t }
      );
    } else if (shot.id === 's05_driven_groups') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      const openK = smoothstep(0.28, 0.92, p);
      setAllGates(openK);

      // Epic wide high-angle reveal of ALL 7 GATES swinging open simultaneously over the crowd!
      setCinematicCam(
        camera,
        [lerp(-1.5, 1.2, e), lerp(5.2, 8.8, e), lerp(14.5, 19.5, e)],
        [0, lerp(4.2, 5.4, e), -24.0],
        { fov: lerp(50, 56, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's06_guards_ask') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      setAllGates(1.0);

      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      sideTeman.group.visible = true;
      heroJahanam.group.position.set(0, 0, 8.0);
      heroJahanam.group.rotation.y = 0;
      sideIstri.group.position.set(-0.95, 0, 7.8);
      sideIstri.group.rotation.y = 0.2;
      sideTeman.group.position.set(0.95, 0, 7.8);
      sideTeman.group.rotation.y = -0.2;

      poseFull3D(heroJahanam, { expression: 'surprised', lookY: -0.35, emote: 'sweat' }, t);
      poseFull3D(sideIstri, { expression: 'surprised', lookY: -0.35 }, t + 0.3);
      poseFull3D(sideTeman, { expression: 'worried', lookY: -0.35 }, t + 0.6);

      const ang = lerp(-0.38, 0.38, e);
      const rad = lerp(4.5, 3.0, e);
      setCinematicCam(
        camera,
        [Math.sin(ang) * rad, lerp(0.95, 1.32, e), 8.0 + Math.cos(ang) * rad],
        [0, 1.1, 7.9],
        { fov: lerp(44, 36, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's07_admit_deny') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      setAllGates(1.0);
      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      heroJahanam.group.position.set(0, 0, 8.0);
      heroJahanam.group.rotation.y = 0;
      sideIstri.group.position.set(1.05, 0, 7.75);
      sideIstri.group.rotation.y = -0.2;

      poseFull3D(heroJahanam, { expression: 'crying', armAction: 'stressHead', slouch: 0.65, emote: 'storm' }, t);
      poseFull3D(sideIstri, { expression: 'worried', slouch: 0.5 }, t + 0.4);

      setCinematicCam(
        camera,
        [lerp(0.25, -0.08, e), lerp(1.25, 1.08, e), lerp(11.4, 10.3, e)],
        [0, 1.02, 8.0],
        { fov: lerp(38, 33, e), drift: 0.02, t }
      );
    } else if (shot.id === 's08_who_dwellers') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      setAllGates(1.0);
      heroJahanam.group.visible = true;
      heroJahanam.group.position.set(0, 0, 8.0);
      heroJahanam.group.rotation.y = 0;
      poseFull3D(heroJahanam, { expression: 'worried', slouch: 0.35 }, t);

      const ang = lerp(-0.15, 0.58, e);
      const rad = lerp(3.7, 2.55, e);
      setCinematicCam(
        camera,
        [Math.sin(ang) * rad, lerp(1.35, 1.15, e), 8.0 + Math.cos(ang) * rad],
        [0, 1.05, 8.0],
        { fov: lerp(42, 36, e), t }
      );
    } else if (shot.id === 's09_fb_no_shalat') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      doorHalo.userData.update(t);
      wHero.group.visible = true;
      wAyah.group.visible = true;
      wAyah.group.position.set(lerp(-0.6, -0.2, p), 0.14, lerp(-0.8, -2.0, p));
      wAyah.group.rotation.y = Math.PI * 0.92;
      wHero.group.position.set(lerp(0.65, 1.15, p), 0.14, -0.4);
      wHero.group.rotation.y = 0.7;

      poseFull3D(wAyah, walkPose(t, 5.2, 'warmSmile'), t);
      poseFull3D(wHero, { expression: 'tired', armAction: 'thinkingChin', slouch: 0.25 }, t);

      setCinematicCam(
        camera,
        [lerp(-0.6, 0.7, e), lerp(2.8, 1.45, e), lerp(5.6, 3.9, e)],
        [lerp(-0.1, 0.55, e), lerp(1.6, 1.05, e), -1.2],
        { fov: lerp(46, 40, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's10_fb_no_charity') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      wHero.group.visible = true;
      wBeggar.group.visible = true;
      beggarBowl.visible = true;
      wBeggar.group.position.set(-0.45, -0.25, -0.65);
      wBeggar.group.rotation.y = 0.35;
      beggarBowl.position.set(-0.1, 0.45, -0.42);
      const hx = lerp(1.35, -1.25, p);
      wHero.group.position.set(hx, 0.14 + Math.abs(Math.sin(t * 5.8)) * 0.055, -0.1);
      wHero.group.rotation.y = -Math.PI * 0.45;
      poseFull3D(wBeggar, { expression: 'worried', armAction: 'holdForward', slouch: 0.4 }, t);
      poseFull3D(wHero, walkPose(t, 5.8, 'determined'), t);

      setCinematicCam(
        camera,
        [lerp(0.6, -0.45, e), lerp(1.15, 0.95, e), lerp(4.0, 2.85, e)],
        [lerp(0.1, -0.35, e), 0.78, -0.55],
        { fov: lerp(42, 36, e), t }
      );
    } else if (shot.id === 's11_fb_gossip') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      masjid.visible = false;
      warung.visible = true;
      wHero.group.visible = true;
      wFriend.group.visible = true;
      wHero.group.position.set(-0.62, 0.1, -1.0);
      wHero.group.rotation.y = 0.35;
      wFriend.group.position.set(0.62, 0.1, -1.0);
      wFriend.group.rotation.y = -0.35;
      poseFull3D(wHero, { expression: 'happy', bodyTilt: Math.sin(t * 4.5) * 0.07, armAction: 'wave' }, t);
      poseFull3D(wFriend, { expression: 'happy', bodyTilt: -Math.sin(t * 4.5) * 0.07, armAction: 'holdForward' }, t + 0.4);

      const ang = lerp(-0.34, 0.34, e);
      setCinematicCam(
        camera,
        [Math.sin(ang) * 3.85, lerp(1.58, 1.42, e), -0.6 + Math.cos(ang) * 3.85],
        [0, 1.0, -0.6],
        { fov: 40, t }
      );
    } else if (shot.id === 's12_fb_deny_day') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      wAyah.group.visible = true;
      wHero.group.visible = true;
      wAyah.group.position.set(-0.72, 0.14, -0.5);
      wAyah.group.rotation.y = 0.65;
      wHero.group.position.set(0.72, 0.14, -0.5);
      wHero.group.rotation.y = -0.65;
      poseFull3D(wAyah, { expression: 'worried', armAction: 'pointWarn' }, t);
      poseFull3D(wHero, { expression: 'smirk', lookX: Math.sin(t * 5.2) * 0.42, bodyTilt: -0.08 }, t);

      setCinematicCam(
        camera,
        [lerp(-0.45, 0.45, e), lerp(1.48, 1.26, e), lerp(4.6, 3.25, e)],
        [lerp(0, 0.25, e), 1.02, -0.5],
        { fov: lerp(42, 36, e), t }
      );
    } else if (shot.id === 's13_palace_feast') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      pFloor.material = pFloorGold;
      pBackWall.material = pWallGold;
      carpet.material = carpetGold;
      feastTable.material = tableGold;
      throneBack.material = throneGold;
      foodMeshes.forEach((f) => (f.mesh.material = f.goldMat));
      palaceWindows.forEach((w) => {
        w.pane.material = winGlowGold;
        w.arch.material = winArchGold;
      });
      ashField.visible = false;

      richMan.group.position.set(0, 0.2, -0.78);
      richMan.group.rotation.y = 0;
      poseFull3D(richMan, { expression: 'happy', armAction: 'wave', emote: 'heart' }, t);
      poseFull3D(attendL, { expression: 'warmSmile' }, t + 0.4);
      poseFull3D(attendR, { expression: 'warmSmile' }, t + 0.8);

      // WIDE REGAL PALACE SHOT: 3 sunlit arched windows + checkered marble + red carpet + full feast table!
      setCinematicCam(
        camera,
        [lerp(-0.45, 0.45, e), lerp(2.55, 2.05, e), lerp(6.8, 5.2, e)],
        [0, 1.45, -0.5],
        { fov: lerp(50, 44, e), t }
      );
    } else if (shot.id === 's14_fire_dip_gray') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.desaturatedGray);
      pFloor.material = pFloorGray;
      pBackWall.material = pWallGray;
      carpet.material = carpetGray;
      feastTable.material = tableGray;
      throneBack.material = throneGray;
      foodMeshes.forEach((f) => (f.mesh.material = foodGrayMat));
      palaceWindows.forEach((w) => {
        w.pane.material = winGlowGray;
        w.arch.material = winArchGray;
      });
      ashField.visible = true;
      ashField.userData.update(t * 0.55);

      richMan.group.position.set(Math.sin(t * 14) * 0.012, 0.16, -0.78);
      richMan.group.rotation.y = 0;
      poseFull3D(
        richMan,
        {
          expression: p < 0.25 ? 'surprised' : 'crying',
          armAction: p < 0.25 ? 'holdForward' : 'stressHead',
          slouch: p < 0.25 ? 0.2 : 0.72,
          emote: p > 0.35 ? 'storm' : 'sweat',
        },
        t
      );
      poseFull3D(attendL, { expression: 'worried', slouch: 0.4 }, t + 0.3);
      poseFull3D(attendR, { expression: 'worried', slouch: 0.4 }, t + 0.6);

      // Slow heavy push-in from wide gray hall straight onto his devastated face
      setCinematicCam(
        camera,
        [0, lerp(2.1, 1.32, e), lerp(5.4, 2.45, e)],
        [0, lerp(1.3, 1.15, e), -0.75],
        { fov: lerp(46, 33, e), shake: shakeIntensity, drift: 0.02, t }
      );
    } else if (shot.id === 's15_gate_closes') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      crowdMass.visible = false;
      const closeK = smoothstep(0.08, 0.76, p);
      setAllGates(1.0 - closeK);
      allGateGlows[3].visible = true;

      setCinematicCam(
        camera,
        [0, lerp(4.2, 5.4, e), lerp(-7.5, -1.5, e)],
        [0, 4.8, -24.0],
        { fov: lerp(44, 52, e), shake: shakeIntensity, t }
      );
    } else if (shot.id === 's16_mosque_hope') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      doorHalo.userData.update(t);
      wHero.group.visible = true;
      const walkK = smoothstep(0.08, 0.95, p);
      const bounce = walkK > 0.02 ? Math.abs(Math.sin(t * 5.4)) * 0.055 : 0;
      wHero.group.position.set(0, 0.14 + bounce, lerp(1.1, -2.0, walkK));
      wHero.group.rotation.y = Math.PI;
      poseFull3D(wHero, walkPose(t, 5.4, 'warmSmile', { emote: p > 0.55 ? 'heart' : null }), t);

      // Poetic hopeful follow-cam gliding into the blinding white-gold open Mosque doorway!
      setCinematicCam(
        camera,
        [lerp(0.55, 0.0, e), lerp(1.45, 2.2, e), lerp(4.6, 1.4, e)],
        [0, lerp(1.3, 1.75, e), -2.5],
        { fov: lerp(44, 48, e), t }
      );
    }
  }

  return { update };
}
