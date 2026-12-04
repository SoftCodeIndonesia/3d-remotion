import * as THREE from 'three';
import { createCastMember, walkPose, wavePose } from './chibiSticker.js';
import {
  applyCameraRig,
  WORLD_LIGHTING_PRESETS,
  createEmberField,
  createStickerCrowd,
} from './directorKit.js';
import {
  createPaintedMaterial,
  createSkyTexture,
  createSignTexture,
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

/**
 * Hand-painted Indonesian BPN boundary post (red top, white body with crisp "BPN" lettering).
 */
function createBpnPost() {
  const group = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F2ECE0';
  ctx.fillRect(0, 0, 256, 512);
  // Subtle painterly plaster strokes
  ctx.fillStyle = 'rgba(130, 110, 85, 0.09)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 47) % 240, (i * 83) % 490, 28, 12);
  }
  ctx.strokeStyle = '#2B241E';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 502);
  ctx.fillStyle = '#181410';
  ctx.font = '900 94px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BPN', 128, 220);
  ctx.font = '700 32px sans-serif';
  ctx.fillStyle = '#554A3E';
  ctx.fillText('BATAS TANAH', 128, 305);

  const bpnTex = new THREE.CanvasTexture(canvas);
  bpnTex.colorSpace = THREE.SRGBColorSpace;
  const bodyMat = new THREE.MeshStandardMaterial({
    map: bpnTex,
    roughness: 0.78,
    metalness: 0.02,
  });
  const topMat = createPaintedMaterial('plaster', { color: '#D6382E', roughness: 0.65 });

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
function createVillageHouse(scale = 1) {
  const g = new THREE.Group();
  const wallMat = createPaintedMaterial('plaster', { color: '#EFE7D6' });
  const roofMat = createPaintedMaterial('brick', { color: '#B84A32' });
  const doorMat = createPaintedMaterial('woodPlank', { color: '#6E472B' });
  const winMat = createPaintedMaterial('paintedMetal', { color: '#6AA7C8' });

  const body = makePaintedBox(2.4, 1.5, 1.8, wallMat, true);
  body.position.y = 0.75;
  g.add(body);

  const roofGeo = new THREE.ConeGeometry(1.95, 1.15, 4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 2.05;
  roof.rotation.y = Math.PI * 0.25;
  roof.castShadow = true;
  roof.receiveShadow = true;
  addInkOutline(roof);
  g.add(roof);

  const door = makePaintedBox(0.48, 0.92, 0.08, doorMat, true);
  door.position.set(0, 0.46, 0.92);
  const winL = makePaintedBox(0.42, 0.42, 0.08, winMat, true);
  winL.position.set(-0.68, 0.85, 0.92);
  const winR = makePaintedBox(0.42, 0.42, 0.08, winMat, true);
  winR.position.set(0.68, 0.85, 0.92);
  g.add(door, winL, winR);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Stylized painted rice paddy stalk clusters (instanced-feel lightweight group).
 */
function createRiceFieldTufts() {
  const g = new THREE.Group();
  const stalkMat = createPaintedMaterial('grass', { color: '#4E9A38', roughness: 0.85 });
  const bladeGeo = new THREE.ConeGeometry(0.055, 0.62, 4);

  const blades = [];
  for (let gx = -9; gx <= 9; gx++) {
    // Keep narrow earthen bund clear at x in [-0.65, 0.65]
    if (Math.abs(gx) < 1) continue;
    for (let gz = -11; gz <= 6; gz++) {
      const seed = gx * 13.7 + gz * 7.3;
      const x = gx * 0.85 + Math.sin(seed) * 0.2;
      const z = gz * 0.82 + Math.cos(seed) * 0.2;
      if (Math.abs(x) < 0.72) continue;

      const tuft = new THREE.Mesh(bladeGeo, stalkMat);
      tuft.position.set(x, 0.28, z);
      tuft.rotation.z = Math.sin(seed * 1.9) * 0.16;
      tuft.rotation.x = Math.cos(seed * 2.3) * 0.12;
      tuft.scale.set(1, 0.82 + (Math.abs(Math.sin(seed)) * 0.42), 1);
      g.add(tuft);
      blades.push({ mesh: tuft, phase: seed, baseZ: tuft.rotation.z });
    }
  }

  g.userData.update = (t) => {
    for (const b of blades) {
      b.mesh.rotation.z = b.baseZ + Math.sin(t * 1.8 + b.phase) * 0.08;
    }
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
    { color: '#6E4B2F', emissive: '#000000', emInt: 0.0, radius: 0.46, tube: 0.10 },
    { color: '#5F3F26', emissive: '#140500', emInt: 0.08, radius: 0.56, tube: 0.11 },
    { color: '#4E321D', emissive: '#280900', emInt: 0.15, radius: 0.67, tube: 0.115 },
    { color: '#472816', emissive: '#421200', emInt: 0.25, radius: 0.78, tube: 0.12 },
    { color: '#5A2410', emissive: '#7A2200', emInt: 0.45, radius: 0.90, tube: 0.125 },
    { color: '#A3340C', emissive: '#D64808', emInt: 0.72, radius: 1.02, tube: 0.135 },
    { color: '#E85A10', emissive: '#FF6A14', emInt: 1.05, radius: 1.16, tube: 0.15 },
  ];

  layerColors.forEach((cfg, idx) => {
    const mat = createPaintedMaterial('cutawaySoil', {
      color: cfg.color,
      roughness: idx >= 5 ? 0.5 : 0.9,
    });
    mat.emissive = new THREE.Color(cfg.emissive);
    mat.emissiveIntensity = cfg.emInt;

    const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 36);
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = Math.PI * 0.5;
    ring.castShadow = true;
    ring.receiveShadow = true;
    const targetY = 0.86 - idx * 0.125;
    ring.position.y = targetY;
    ring.userData = { targetY, idx };
    group.add(ring);
    rings.push(ring);
  });

  group.userData.rings = rings;
  return group;
}

/**
 * Builds all 3 painted 3D worlds and returns a unified director controller.
 */
export function buildStoryWorlds(scene) {
  const lighting = new LightingRig(scene);

  // =========================================================================
  // WORLD 1: PADDY FIELD (Day, Sunset Timelapse, Night, Outro)
  // =========================================================================
  const paddyWorld = new THREE.Group();

  // Painted sky dome backdrop
  const skyPlaneGeo = new THREE.PlaneGeometry(46, 26);
  const skyDayMat = new THREE.MeshBasicMaterial({ map: createSkyTexture('golden'), depthWrite: false });
  const skyNightMat = new THREE.MeshBasicMaterial({ map: createSkyTexture('night'), depthWrite: false });
  const skySunsetMat = new THREE.MeshBasicMaterial({ map: createSkyTexture('sunset'), depthWrite: false });
  const skyBackdrop = new THREE.Mesh(skyPlaneGeo, skyDayMat);
  skyBackdrop.position.set(0, 9.5, -18);
  paddyWorld.add(skyBackdrop);

  // Ground (lush painted green paddy)
  const grassMat = createPaintedMaterial('grass', { color: '#58A63C', repeat: [8, 8] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  paddyWorld.add(ground);

  // Painted distant rolling hills
  const hillMat = createPaintedMaterial('grass', { color: '#498E34' });
  const hillL = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 14), hillMat);
  hillL.scale.set(1.6, 0.42, 0.9);
  hillL.position.set(-7.5, -0.4, -14);
  const hillR = new THREE.Mesh(new THREE.SphereGeometry(8, 20, 14), hillMat);
  hillR.scale.set(1.5, 0.36, 0.9);
  hillR.position.set(7.2, -0.5, -13);
  paddyWorld.add(hillL, hillR);

  // Earthen bund (pematang sawah) along Z axis
  const bundMat = createPaintedMaterial('woodPlank', { color: '#7D5434', repeat: [1, 8] });
  const bund = makePaintedBox(1.15, 0.22, 26, bundMat, true);
  bund.position.set(0, 0.11, -3);
  paddyWorld.add(bund);

  // Rice stalks swaying in wind
  const riceTufts = createRiceFieldTufts();
  paddyWorld.add(riceTufts);

  // Village houses in background
  const house1 = createVillageHouse(0.95);
  house1.position.set(-4.2, 0, -10.5);
  house1.rotation.y = 0.25;
  const house2 = createVillageHouse(0.88);
  house2.position.set(4.5, 0, -11.2);
  house2.rotation.y = -0.3;
  paddyWorld.add(house1, house2);

  // Glowing full moon (visible only in night scenes)
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#FFF6D8' })
  );
  const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.85, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#9AC2FF', transparent: true, opacity: 0.22 })
  );
  moonGroup.add(moonMesh, moonHalo);
  moonGroup.position.set(2.4, 7.6, -13.5);
  paddyWorld.add(moonGroup);

  // Warm sun shaft for hopeful scenes
  const sunShaft = createVolumetricShaft({ width: 3.4, height: 7.5, color: '#FFF2C6', opacity: 0.18 });
  sunShaft.position.set(1.6, 3.6, -1.5);
  sunShaft.rotation.z = -0.25;
  paddyWorld.add(sunShaft);

  // Dig hole marker on the bund
  const holeMat = createPaintedMaterial('stone', { color: '#2B1A0E' });
  const digHole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.05, 16), holeMat);
  digHole.position.set(0, 0.225, 0);
  paddyWorld.add(digHole);

  // The iconic BPN boundary post
  const bpnPost = createBpnPost();
  bpnPost.position.set(0, 0.22, 0);
  paddyWorld.add(bpnPost);

  // Handheld lantern/flashlight prop for Pak Darto at night
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 14, 14),
    new THREE.MeshBasicMaterial({ color: '#FFE08A' })
  );
  paddyWorld.add(lantern);

  // Father's note paper prop for the son in s14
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
  // WORLD 2: PADANG MAHSYAR (Afterlife 7 Earths)
  // =========================================================================
  const mahsyarWorld = new THREE.Group();

  const sandMat = createPaintedMaterial('stone', { color: '#D9A05B', repeat: [10, 10] });
  const mahsyarGround = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), sandMat);
  mahsyarGround.rotation.x = -Math.PI / 2;
  mahsyarGround.receiveShadow = true;
  mahsyarWorld.add(mahsyarGround);

  // Glowing horizon ring
  const horizonGlow = createVolumetricShaft({ width: 7.5, height: 8.5, color: '#FF9238', opacity: 0.24 });
  horizonGlow.position.set(0, 4.0, -7.5);
  mahsyarWorld.add(horizonGlow);

  // Floating embers
  const emberField = createEmberField({ count: 95, spreadX: 9, spreadY: 6.5, spreadZ: 9, color: '#FFB84D' });
  mahsyarWorld.add(emberField);

  // Crowd in white clothes behind Pak Darto
  const crowd = createStickerCrowd(20, {
    uniformCostume: 'kokoPutih',
    facing: 'front',
    expression: 'worried',
    rows: 4,
    spacingX: 1.45,
    spacingZ: 1.6,
  });
  crowd.position.set(0, 0, -4.2);
  mahsyarWorld.add(crowd);

  // Pak Darto in white shroud-like kokoPutih
  const dartoMahsyar = createCastMember('suami', 'kokoPutih');
  dartoMahsyar.group.position.set(0, 0, 0);
  mahsyarWorld.add(dartoMahsyar.group);

  // 7 Earth + Lava rings around Pak Darto's neck
  const sevenRings = createSevenEarthRings();
  sevenRings.position.set(0, 0, 0.08);
  mahsyarWorld.add(sevenRings);

  scene.add(mahsyarWorld);

  // =========================================================================
  // WORLD 3: VILLAGE GRAVEYARD (Desaturated Gray)
  // =========================================================================
  const graveWorld = new THREE.Group();

  const graveGrassMat = createPaintedMaterial('grass', { color: '#586A54', repeat: [6, 6] });
  const graveGround = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), graveGrassMat);
  graveGround.rotation.x = -Math.PI / 2;
  graveGround.receiveShadow = true;
  graveWorld.add(graveGround);

  const pathMat = createPaintedMaterial('stone', { color: '#9E9B95', repeat: [2, 6] });
  const path = makePaintedBox(1.5, 0.08, 16, pathMat, true);
  path.position.set(0, 0.04, 0);
  graveWorld.add(path);

  // Fresh grave mound + headstones
  const moundMat = createPaintedMaterial('cutawaySoil', { color: '#634A37' });
  const mound = makePaintedBox(1.2, 0.24, 2.0, moundMat, true);
  mound.position.set(0.25, 0.12, -1.55);
  graveWorld.add(mound);

  const nisanMat = createPaintedMaterial('stone', { color: '#D6D2C9' });
  const headstone = makePaintedBox(0.32, 0.68, 0.12, nisanMat, true);
  headstone.position.set(0.25, 0.48, -2.35);
  const footstone = makePaintedBox(0.26, 0.52, 0.12, nisanMat, true);
  footstone.position.set(0.25, 0.4, -0.78);
  graveWorld.add(headstone, footstone);

  // Scattered flower petals on fresh grave
  const petalRed = createPaintedMaterial('plaster', { color: '#C94C4C' });
  const petalWhite = createPaintedMaterial('plaster', { color: '#EAE5DA' });
  for (let i = 0; i < 14; i++) {
    const petal = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.03, 0.09),
      i % 2 === 0 ? petalRed : petalWhite
    );
    petal.position.set(
      0.25 + Math.sin(i * 4.1) * 0.4,
      0.26,
      -1.55 + Math.cos(i * 3.3) * 0.68
    );
    petal.rotation.y = i * 0.7;
    graveWorld.add(petal);
  }

  // Background tombstones
  const bgGraves = [
    [-2.4, -3.2], [2.5, -2.8], [-3.2, -5.8], [1.9, -5.4], [-1.3, -6.5],
  ];
  for (const [gx, gz] of bgGraves) {
    const m = makePaintedBox(0.9, 0.18, 1.5, moundMat, true);
    m.position.set(gx, 0.09, gz);
    const n = makePaintedBox(0.26, 0.55, 0.1, nisanMat, true);
    n.position.set(gx, 0.36, gz - 0.55);
    graveWorld.add(m, n);
  }

  // Mourning wife & son
  const istriDarto = createCastMember('istri', 'gamisNavy');
  const anakGrave = createCastMember('teman1', 'kasual');
  istriDarto.group.position.set(-0.72, 0, -0.55);
  anakGrave.group.position.set(0.18, 0, -0.35);
  istriDarto.group.rotation.y = Math.PI * 0.85;
  anakGrave.group.rotation.y = Math.PI * 0.95;
  graveWorld.add(istriDarto.group, anakGrave.group);

  scene.add(graveWorld);

  // =========================================================================
  // FRAME UPDATE DIRECTOR
  // =========================================================================
  function update(t, shot, camera) {
    const p = shot.progress;
    const lt = shot.localT;

    paddyWorld.visible = shot.scene === 'paddy' || shot.scene === 'night';
    mahsyarWorld.visible = shot.scene === 'mahsyar';
    graveWorld.visible = shot.scene === 'graveyard';

    const shakeIntensity =
      shot.shakeAt != null && Math.abs(t - shot.shakeAt) < 0.45
        ? (1 - Math.abs(t - shot.shakeAt) / 0.45) * 0.14
        : 0;

    // Reset default visibility for optional props
    pakDarto.group.visible = false;
    pakSalim.group.visible = false;
    anakDarto.group.visible = false;
    lantern.visible = false;
    notePaper.visible = false;
    moonGroup.visible = false;
    digHole.visible = false;
    sunShaft.visible = false;

    riceTufts.userData.update(t);

    // -----------------------------------------------------------------------
    // SHOT-BY-SHOT DIRECTING
    // -----------------------------------------------------------------------
    if (shot.id === 's01_hook_patok') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t);

      bpnPost.position.set(0, 0.22, 0);
      bpnPost.rotation.set(0, 0, 0);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0.45,
        endX: 0.15,
        startY: 1.25,
        endY: 0.85,
        startZ: 4.2,
        endZ: 1.95,
        target: [0, 0.56, 0],
      });
    } else if (shot.id === 's02_hook_mahsyar') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      emberField.userData.update(t);
      horizonGlow.userData.update(t);

      // Animate 7 rings dropping & stacking dramatically around neck
      sevenRings.userData.rings.forEach((r, idx) => {
        const dropStart = 0.08 + idx * 0.075;
        const k = smoothstep(dropStart, dropStart + 0.16, p);
        r.visible = p >= dropStart * 0.7;
        r.position.y = lerp(3.4, r.userData.targetY, k);
        r.scale.setScalar(lerp(1.25, 1.0, k));
      });

      dartoMahsyar.group.position.set(0, lerp(0, -0.12, smoothstep(0.3, 0.9, p)), 0);
      dartoMahsyar.group.rotation.y = 0;
      dartoMahsyar.updateViewFromCamera(camera, {
        expression: p < 0.28 ? 'surprised' : 'crying',
        strictFront: true,
      });

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.35,
        endY: 1.15,
        startZ: 4.6,
        endZ: 2.85,
        target: [0, 1.05, 0],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's03_neighbors') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t);

      bpnPost.position.set(0, 0.22, 0);
      pakDarto.group.visible = true;
      pakSalim.group.visible = true;

      pakDarto.group.position.set(-0.74, 0.18, 0.1);
      pakDarto.group.rotation.y = 0.55;
      pakSalim.group.position.set(0.74, 0.18, 0.1);
      pakSalim.group.rotation.y = -0.55;

      pakDarto.updateViewFromCamera(camera, wavePose(t, 'R', 'warmSmile'));
      pakSalim.updateViewFromCamera(camera, wavePose(t + 0.4, 'L', 'happy'));

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 5.8,
        startAngle: -0.18,
        endAngle: 0.18,
        startY: 1.5,
        endY: 1.45,
        target: [0, 0.95, 0],
      });
    } else if (shot.id === 's04_patok_aerial') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      bpnPost.position.set(0, 0.22, 0);

      applyCameraRig(camera, 'lateralTrack', p, {
        startX: -1.6,
        endX: 1.6,
        y: 3.6,
        z: 5.4,
        startLookX: -0.4,
        endLookX: 0.4,
        target: [0, 0.35, 0],
      });
    } else if (shot.id === 's05_night_walk') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.nightFlashlight);
      skyBackdrop.material = skyNightMat;
      moonGroup.visible = true;

      bpnPost.position.set(0, 0.22, 0);
      pakDarto.group.visible = true;
      lantern.visible = true;

      const xPos = lerp(-1.55, -0.42, smoothstep(0, 1, p));
      pakDarto.group.position.set(xPos, 0.2, 0.35);
      pakDarto.group.rotation.y = 0.55;
      lantern.position.set(xPos + 0.32, 0.95, 0.62);
      lighting.practicalA.position.set(xPos + 0.35, 1.05, 0.85);

      pakDarto.updateViewFromCamera(camera, walkPose(t, 4.2, 'determined'));

      applyCameraRig(camera, 'lateralTrack', p, {
        startX: -1.2,
        endX: 0.1,
        y: 1.35,
        z: 4.3,
        startLookX: -0.9,
        endLookX: -0.1,
        target: [0, 0.95, 0],
      });
    } else if (shot.id === 's06_night_pull') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.nightFlashlight);
      skyBackdrop.material = skyNightMat;
      moonGroup.visible = true;
      digHole.visible = true;
      pakDarto.group.visible = true;
      lantern.visible = true;

      // Phase 1 (0..0.38): Pull post straight up
      // Phase 2 (0.38..0.72): Shift post 1 jengkal (+0.52m right)
      // Phase 3 (0.72..1.0): Plant it firmly into neighbor's side
      const pullK = smoothstep(0.08, 0.36, p);
      const shiftK = smoothstep(0.38, 0.70, p);
      const plantK = smoothstep(0.72, 0.94, p);

      const postX = lerp(0, 0.52, shiftK);
      const postY = lerp(0.22, 0.88, pullK) - lerp(0, 0.66, plantK);
      bpnPost.position.set(postX, postY, 0);

      pakDarto.group.position.set(lerp(-0.48, -0.08, shiftK), 0.2, 0.12);
      pakDarto.group.rotation.y = 0.72;
      lantern.position.set(lerp(-0.22, 0.18, shiftK), 0.78, 0.48);
      lighting.practicalA.position.set(postX, 1.1, 0.9);

      pakDarto.updateViewFromCamera(camera, {
        expression: p < 0.72 ? 'determined' : 'smirk',
        pullObject: p < 0.75,
      });

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0.05,
        endX: 0.22,
        startY: 1.25,
        endY: 1.12,
        startZ: 4.15,
        endZ: 3.45,
        target: [lerp(-0.05, 0.2, shiftK), 0.82, 0],
      });
    } else if (shot.id === 's07_night_smirk') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.nightFlashlight);
      skyBackdrop.material = skyNightMat;
      moonGroup.visible = true;
      pakDarto.group.visible = true;
      lantern.visible = true;

      bpnPost.position.set(0.52, 0.22, 0);
      pakDarto.group.position.set(0, 0.2, 0.1);
      pakDarto.group.rotation.y = 0;
      lantern.position.set(0.28, 0.85, 0.55);
      lighting.practicalA.position.set(0.22, 0.9, 0.9);

      pakDarto.updateViewFromCamera(camera, {
        expression: 'smirk',
        strictFront: true,
      });

      // First half close-up smirk, second half tilt up toward watching full moon
      const tiltK = smoothstep(0.55, 1.0, p);
      camera.position.set(lerp(0, 0.4, tiltK), lerp(1.18, 1.65, tiltK), lerp(3.0, 3.6, tiltK));
      camera.lookAt(lerp(0, 1.9, tiltK), lerp(1.15, 6.2, tiltK), lerp(0, -11.0, tiltK));
    } else if (shot.id === 's08_timelapse') {
      lighting.applyPreset('sunriseBuild');
      skyBackdrop.material = skySunsetMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t * 2.5);

      // Post jumps step-by-step further into Pak Salim's field
      const step = Math.floor(p * 4);
      const frac = (p * 4) % 1;
      const postX = 0.52 + step * 0.28 + smoothstep(0.6, 0.95, frac) * 0.28;
      bpnPost.position.set(Math.min(1.6, postX), 0.22 + Math.sin(smoothstep(0.6, 0.95, frac) * Math.PI) * 0.25, 0);

      applyCameraRig(camera, 'lateralTrack', p, {
        startX: 0.4,
        endX: 1.35,
        y: 1.25,
        z: 3.4,
        startLookX: 0.5,
        endLookX: 1.35,
        target: [0, 0.55, 0],
      });
    } else if (shot.id === 's09_salim_confused') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;

      bpnPost.position.set(1.45, 0.22, 0);
      pakSalim.group.visible = true;
      const sx = lerp(1.25, 0.35, smoothstep(0, 0.45, p));
      pakSalim.group.position.set(sx, 0.2, 0.2);
      pakSalim.group.rotation.y = p < 0.45 ? -0.7 : 0.25;

      pakSalim.updateViewFromCamera(
        camera,
        p < 0.45
          ? walkPose(t, 4.0, 'worried')
          : { expression: 'sad', thinkingChin: true }
      );

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0.65,
        endX: 0.35,
        startY: 1.35,
        endY: 1.25,
        startZ: 4.1,
        endZ: 3.1,
        target: [sx, 1.0, 0.1],
      });
    } else if (shot.id === 's10_hadith_laknat') {
      lighting.applyPreset('sunriseBuild');
      skyBackdrop.material = skySunsetMat;
      sunShaft.visible = true;
      sunShaft.userData.setColor('#FFB95C');
      sunShaft.userData.update(t);

      bpnPost.position.set(1.2, 0.22, 0);

      applyCameraRig(camera, 'lowAngleAwe', p, {
        startX: 0.65,
        endX: 1.05,
        startY: 0.62,
        endY: 0.85,
        startZ: 3.2,
        endZ: 2.35,
        startLookY: 0.72,
        endLookY: 1.65,
        target: [1.15, 0.9, 0],
      });
    } else if (shot.id === 's11_hadith_seven') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      emberField.userData.update(t);
      horizonGlow.userData.update(t);

      sevenRings.userData.rings.forEach((r, idx) => {
        r.visible = true;
        r.position.y = r.userData.targetY + Math.sin(t * 2.5 + idx) * 0.012;
        r.scale.setScalar(1.0);
      });

      dartoMahsyar.group.position.set(0, -0.1, 0);
      dartoMahsyar.group.rotation.y = 0;
      dartoMahsyar.updateViewFromCamera(camera, { expression: 'crying', strictFront: true });

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 5.4,
        startAngle: -0.35,
        endAngle: 0.35,
        startY: 2.1,
        endY: 1.45,
        target: [0, 1.0, 0],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's12_mahsyar_close') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      emberField.userData.update(t);
      horizonGlow.userData.update(t);

      sevenRings.userData.rings.forEach((r, idx) => {
        r.visible = true;
        r.position.y = r.userData.targetY - p * 0.06;
        r.scale.setScalar(1.0);
      });

      dartoMahsyar.group.position.set(0, -0.14 - p * 0.08, 0);
      dartoMahsyar.group.rotation.y = 0;
      dartoMahsyar.updateViewFromCamera(camera, { expression: 'crying', strictFront: true });

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.38,
        endY: 1.22,
        startZ: 3.1,
        endZ: 2.25,
        target: [0, 0.98, 0],
      });
    } else if (shot.id === 's13_graveyard') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.desaturatedGray);

      istriDarto.updateViewFromCamera(camera, { expression: 'sad', prayHands: true });
      anakGrave.updateViewFromCamera(camera, { expression: 'sad', prayHands: true });

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: -0.35,
        endX: -0.15,
        startY: 1.65,
        endY: 1.48,
        startZ: 3.3,
        endZ: 2.45,
        target: [-0.1, 0.85, -1.2],
      });
    } else if (shot.id === 's14_son_returns') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.setColor('#FFF4D2');
      sunShaft.userData.update(t);

      anakDarto.group.visible = true;
      pakSalim.group.visible = true;

      // Phase 1 (0..0.42): Son shows father's note to Pak Salim
      // Phase 2 (0.42..1.0): Son moves BPN post back to original 0.0 center!
      const moveK = smoothstep(0.45, 0.92, p);
      const liftArc = Math.sin(moveK * Math.PI) * 0.42;
      bpnPost.position.set(lerp(1.25, 0, moveK), 0.22 + liftArc, 0);

      anakDarto.group.position.set(lerp(-0.72, -0.35, moveK), 0.2, 0.15);
      anakDarto.group.rotation.y = 0.62;
      pakSalim.group.position.set(0.82, 0.2, 0.15);
      pakSalim.group.rotation.y = -0.62;

      notePaper.visible = p < 0.48;
      notePaper.position.set(-0.22, 0.98, 0.35);
      notePaper.rotation.y = 0.35;

      anakDarto.updateViewFromCamera(camera, {
        expression: p < 0.48 ? 'worried' : 'warmSmile',
        pullObject: p >= 0.45 && p < 0.92,
      });
      pakSalim.updateViewFromCamera(camera, {
        expression: p < 0.55 ? 'surprised' : 'warmSmile',
      });

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 5.6,
        startAngle: -0.16,
        endAngle: 0.14,
        startY: 1.45,
        endY: 1.38,
        target: [0.1, 0.9, 0],
      });
    } else if (shot.id === 's15_outro_crane') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      skyBackdrop.material = skyDayMat;
      sunShaft.visible = true;
      sunShaft.userData.update(t);

      bpnPost.position.set(0, 0.22, 0);
      anakDarto.group.visible = true;
      pakSalim.group.visible = true;

      anakDarto.group.position.set(-0.72, 0.2, 0.15);
      anakDarto.group.rotation.y = 0.5;
      pakSalim.group.position.set(0.72, 0.2, 0.15);
      pakSalim.group.rotation.y = -0.5;

      anakDarto.updateViewFromCamera(camera, { expression: 'warmSmile' });
      pakSalim.updateViewFromCamera(camera, { expression: 'happy' });

      applyCameraRig(camera, 'cranePullOut', p, {
        startX: 0.15,
        endX: 1.5,
        startY: 1.45,
        endY: 6.2,
        startZ: 4.0,
        endZ: 10.6,
        target: [0, 0.9, -0.5],
        endTargetY: 0.3,
      });
    }
  }

  return { update };
}
