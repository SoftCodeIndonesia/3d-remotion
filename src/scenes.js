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

/**
 * Hand-painted dark obsidian wall with glowing molten lava cracks.
 */
function createObsidianLavaMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#241812';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dark rock texture
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(12, 8, 6, 0.35)' : 'rgba(58, 36, 24, 0.25)';
    ctx.fillRect((i * 67) % 512, (i * 97) % 512, 30 + (i % 40), 20 + (i % 35));
  }
  // Glowing jagged lava veins
  for (let c = 0; c < 18; c++) {
    let x = (c * 93) % 512;
    let y = (c * 59) % 512;
    ctx.strokeStyle = c % 2 === 0 ? '#FF6A14' : '#FFB833';
    ctx.lineWidth = 3 + (c % 3);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += Math.sin(c * 2.1 + s * 1.7) * 38;
      y += 28 + Math.cos(c + s) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#FF4E00'),
    emissiveMap: tex,
    emissiveIntensity: 0.45,
    roughness: 0.85,
  });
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
 * Animated roaring flame pillar cluster.
 */
function createFireWall(width = 24, count = 16) {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({ color: '#FF4E00', transparent: true, opacity: 0.88 });
  const innerMat = new THREE.MeshBasicMaterial({ color: '#FFB82E', transparent: true, opacity: 0.92 });
  const flames = [];

  for (let i = 0; i < count; i++) {
    const x = ((i / (count - 1)) - 0.5) * width;
    const h = 5.5 + (i % 4) * 2.2;
    const fOut = new THREE.Mesh(new THREE.ConeGeometry(1.45, h, 7), outerMat);
    fOut.position.set(x, h * 0.5, 0);
    const fIn = new THREE.Mesh(new THREE.ConeGeometry(0.85, h * 0.72, 6), innerMat);
    fIn.position.set(x, h * 0.36, 0.25);
    g.add(fOut, fIn);
    flames.push({ fOut, fIn, baseH: h, phase: i * 1.3 });
  }

  g.userData.update = (t) => {
    for (const fl of flames) {
      const flick = 0.86 + Math.sin(t * 9.5 + fl.phase) * 0.16 + Math.cos(t * 14.0 + fl.phase) * 0.08;
      fl.fOut.scale.set(1, flick, 1);
      fl.fIn.scale.set(1, flick * 1.06, 1);
    }
  };
  return g;
}

/**
 * Helper to apply articulated Full 3D poses + breathing.
 */
function poseFull3D(member, pose = {}, t = 0) {
  const exprAlias = { crying: 'worried', sad: 'worried', smirk: 'determined' };
  const b = Math.sin(t * 3.2) * 0.018;
  const out = {
    ...pose,
    expression: exprAlias[pose.expression] || pose.expression || 'warmSmile',
    squashX: (pose.squashX ?? 1) - b * 0.6,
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
 * Builds all 4 Chibi Full 3D worlds for "Hari Pertama di Neraka Jahanam".
 */
export function buildStoryWorlds(scene) {
  const lighting = new LightingRig(scene);

  // =========================================================================
  // WORLD 1: GERBANG NERAKA JAHANAM (7 Gates, Fire Wall, Crowd, Campfire)
  // =========================================================================
  const jahanamWorld = new THREE.Group();

  const scorchedMat = createPaintedMaterial('stone', { color: '#C86D28', repeat: [12, 12] });
  const jGround = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), scorchedMat);
  jGround.rotation.x = -Math.PI / 2;
  jGround.receiveShadow = true;
  jahanamWorld.add(jGround);

  // Monumental obsidian fortress wall with 7 spiked towers
  const wallMat = createObsidianLavaMaterial();
  const fortress = new THREE.Group();
  fortress.position.set(0, 0, -11.5);

  const wallL = makePaintedBox(11.0, 7.6, 1.8, wallMat, true);
  wallL.position.set(-7.1, 3.8, 0);
  const wallR = makePaintedBox(11.0, 7.6, 1.8, wallMat, true);
  wallR.position.set(7.1, 3.8, 0);
  const wallTop = makePaintedBox(3.4, 2.6, 1.8, wallMat, true);
  wallTop.position.set(0, 6.4, 0);
  fortress.add(wallL, wallR, wallTop);

  // 7 towering spiked obsidian spires along the wall
  const spireXs = [-10.5, -7.2, -4.0, -1.7, 1.7, 4.0, 7.2, 10.5];
  for (const sx of spireXs) {
    const tower = makePaintedBox(0.9, 9.2, 2.0, wallMat, true);
    tower.position.set(sx, 4.6, 0.1);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.4, 4), wallMat);
    spike.position.set(sx, 10.4, 0.1);
    spike.rotation.y = Math.PI * 0.25;
    fortress.add(tower, spike);
  }

  // Main central double doors (swing open/closed!)
  const doorMat = createPaintedMaterial('paintedMetal', { color: '#3B2518', roughness: 0.65 });
  const ringMat = new THREE.MeshStandardMaterial({ color: '#D99B38', metalness: 0.6, roughness: 0.35 });

  const gatePivotL = new THREE.Group();
  gatePivotL.position.set(-1.6, 0, 0.75);
  const gateLeafL = makePaintedBox(1.58, 5.1, 0.26, doorMat, true);
  gateLeafL.position.set(0.79, 2.55, 0);
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 20), ringMat);
  ringL.position.set(1.2, 2.4, 0.18);
  gatePivotL.add(gateLeafL, ringL);

  const gatePivotR = new THREE.Group();
  gatePivotR.position.set(1.6, 0, 0.75);
  const gateLeafR = makePaintedBox(1.58, 5.1, 0.26, doorMat, true);
  gateLeafR.position.set(-0.79, 2.55, 0);
  const ringR = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 20), ringMat);
  ringR.position.set(-1.2, 2.4, 0.18);
  gatePivotR.add(gateLeafR, ringR);

  // Blinding inner furnace glow behind the main gate
  const gateGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 5.4),
    new THREE.MeshBasicMaterial({ color: '#FFB833' })
  );
  gateGlow.position.set(0, 2.6, -0.2);

  // Side glowing gate slits (representing the 7 gates opening)
  const sideGateGlows = [];
  for (const gx of [-8.8, -5.6, -3.0, 3.0, 5.6, 8.8]) {
    const sg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 3.4),
      new THREE.MeshBasicMaterial({ color: '#FF7B1A' })
    );
    sg.position.set(gx, 1.7, 0.96);
    fortress.add(sg);
    sideGateGlows.push(sg);
  }

  fortress.add(gatePivotL, gatePivotR, gateGlow);
  jahanamWorld.add(fortress);

  // Roaring fire wall rising above and behind the fortress
  const fireWall = createFireWall(26, 18);
  fireWall.position.set(0, 4.2, -13.2);
  jahanamWorld.add(fireWall);

  // Rising glowing embers
  const emberField = createEmberField({ count: 120, spreadX: 12, spreadY: 8, spreadZ: 14, color: '#FFC252' });
  jahanamWorld.add(emberField);

  // Small earthly campfire (for s04 1/70th heat contrast!)
  const campfire = new THREE.Group();
  const logMat = createPaintedMaterial('woodPlank', { color: '#59361C' });
  const rockMat = createPaintedMaterial('stone', { color: '#78726B' });
  for (let i = 0; i < 4; i++) {
    const log = makePaintedBox(0.16, 0.16, 0.95, logMat, true);
    log.position.set(0, 0.12, 0);
    log.rotation.y = (i / 4) * Math.PI;
    log.rotation.x = 0.25;
    campfire.add(log);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), rockMat);
    stone.scale.set(1.2, 0.7, 1.0);
    stone.position.set(Math.cos(a) * 0.52, 0.08, Math.sin(a) * 0.52);
    campfire.add(stone);
  }
  const campFlameOut = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.85, 7),
    new THREE.MeshBasicMaterial({ color: '#FF5A00', transparent: true, opacity: 0.9 })
  );
  campFlameOut.position.y = 0.48;
  const campFlameIn = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.52, 6),
    new THREE.MeshBasicMaterial({ color: '#FFE066' })
  );
  campFlameIn.position.y = 0.34;
  campfire.add(campFlameOut, campFlameIn);
  campfire.position.set(0, 0, 1.2);
  jahanamWorld.add(campfire);

  // Protagonist + Full 3D crowd in Jahanam
  const heroJahanam = createCastMember('suami', 'kasual');
  const sideIstri = createCastMember('istri', 'gamisMarun');
  const sideTeman = createCastMember('teman1', 'kokoZaitun');
  const sideIbu = createCastMember('ibu', 'gamisCoksu');
  const sideAyah = createCastMember('ayah', 'kokoSlate');
  jahanamWorld.add(heroJahanam.group, sideIstri.group, sideTeman.group, sideIbu.group, sideAyah.group);

  // Vast crowd of 48 lightweight 3D figures stretching toward the fortress
  const crowdMass = new THREE.Group();
  const crowdColors = ['#3B6EA5', '#8C3B3B', '#587A50', '#B08968', '#5E548E', '#D4C5B0'];
  const cBodyGeo = new THREE.CylinderGeometry(0.17, 0.22, 0.92, 8);
  const cHeadGeo = new THREE.SphereGeometry(0.2, 10, 8);
  const cSkinMat = createPaintedMaterial('plaster', { color: '#D8A27A' });
  const cMats = crowdColors.map((c) => createPaintedMaterial('fabric', { color: c }));
  for (let i = 0; i < 48; i++) {
    const row = Math.floor(i / 12);
    const col = i % 12;
    const fg = new THREE.Group();
    const b = new THREE.Mesh(cBodyGeo, cMats[i % cMats.length]);
    b.position.y = 0.46;
    const h = new THREE.Mesh(cHeadGeo, cSkinMat);
    h.position.y = 1.1;
    fg.add(b, h);
    fg.position.set(
      (col - 5.5) * 1.4 + Math.sin(i * 3.1) * 0.3,
      0,
      -2.2 - row * 1.85 + Math.cos(i * 2.7) * 0.3
    );
    crowdMass.add(fg);
  }
  jahanamWorld.add(crowdMass);

  scene.add(jahanamWorld);

  // =========================================================================
  // WORLD 2: 70,000 CHAINS PULLED BY ANGELIC LIGHT BEAMS (s03_chains)
  // =========================================================================
  const chainsWorld = new THREE.Group();

  const chainFloor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), scorchedMat);
  chainFloor.rotation.x = -Math.PI / 2;
  chainsWorld.add(chainFloor);

  const chainFire = createFireWall(28, 16);
  chainFire.position.set(0, 1.5, -16);
  chainsWorld.add(chainFire);

  const chainEmbers = createEmberField({ count: 100, spreadX: 12, spreadY: 9, spreadZ: 14, color: '#FFD980' });
  chainsWorld.add(chainEmbers);

  // 9 radiating colossal iron chains stretching up to angelic shafts of light!
  const ironMat = createPaintedMaterial('paintedMetal', { color: '#3E2B22', roughness: 0.55 });
  const linkGeo = new THREE.TorusGeometry(0.22, 0.075, 8, 16);
  const chainGroups = [];

  for (let c = -4; c <= 4; c++) {
    const cg = new THREE.Group();
    const spreadX = c * 1.15;
    for (let k = 0; k < 18; k++) {
      const frac = k / 17;
      const link = new THREE.Mesh(linkGeo, ironMat);
      link.position.set(
        lerp(spreadX * 0.25, spreadX * 1.55, frac),
        lerp(0.6, 7.6, frac),
        lerp(-14.5, 2.2, frac)
      );
      link.rotation.y = k % 2 === 0 ? 0.2 : Math.PI * 0.5;
      link.rotation.x = 0.4;
      cg.add(link);
    }
    // Glowing angelic light beam pulling the top of each chain
    const angelBeam = createVolumetricShaft({ width: 0.75, height: 5.5, color: '#FFF4C8', opacity: 0.35, motes: 8 });
    angelBeam.position.set(spreadX * 1.55, 8.8, 2.2);
    cg.add(angelBeam);

    chainsWorld.add(cg);
    chainGroups.push({ cg, angelBeam, idx: c });
  }

  scene.add(chainsWorld);

  // =========================================================================
  // WORLD 3: INDONESIAN WORLD FLASHBACKS & HOPEFUL MOSQUE ENDING (world)
  // =========================================================================
  const worldScene = new THREE.Group();

  const worldSky = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 28),
    new THREE.MeshBasicMaterial({ map: createSkyTexture('golden'), depthWrite: false })
  );
  worldSky.position.set(0, 10, -18);
  worldScene.add(worldSky);

  const wGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    createPaintedMaterial('grass', { color: '#5AA83C', repeat: [10, 10] })
  );
  wGrass.rotation.x = -Math.PI / 2;
  wGrass.receiveShadow = true;
  worldScene.add(wGrass);

  const road = makePaintedBox(44, 0.08, 3.2, createPaintedMaterial('asphalt', { color: '#585A60', repeat: [10, 1] }), false);
  road.position.set(0, 0.04, 1.4);
  worldScene.add(road);

  const sidewalk = makePaintedBox(44, 0.14, 1.5, createPaintedMaterial('stone', { color: '#D8D2C5', repeat: [12, 1] }), true);
  sidewalk.position.set(0, 0.07, -0.8);
  worldScene.add(sidewalk);

  // Indonesian Masjid Al-Ikhlas
  const masjid = new THREE.Group();
  const mWallMat = createPaintedMaterial('plaster', { color: '#F5EFE2' });
  const mGreenMat = createPaintedMaterial('plaster', { color: '#1F7A42' });
  const mGoldMat = new THREE.MeshStandardMaterial({ color: '#E8BA3C', metalness: 0.45, roughness: 0.35 });

  const mBody = makePaintedBox(6.4, 3.8, 4.2, mWallMat, true);
  mBody.position.set(0, 1.9, -4.6);
  const mRoof = makePaintedBox(7.0, 0.36, 4.8, mGreenMat, true);
  mRoof.position.set(0, 3.95, -4.6);
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mGreenMat);
  mDome.position.set(0, 4.1, -4.6);
  const mSign = makePaintedBox(3.4, 0.68, 0.12, new THREE.MeshStandardMaterial({ map: createMasjidSignTexture() }), true);
  mSign.position.set(0, 3.5, -2.42);
  masjid.add(mBody, mRoof, mDome, mSign);

  // Pillars + radiant open golden-arched doorway
  for (const px of [-2.4, -1.0, 1.0, 2.4]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.6, 12), mWallMat);
    pil.position.set(px, 1.8, -2.55);
    pil.castShadow = true;
    masjid.add(pil);
  }
  const doorArch = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 10, 24, Math.PI), mGoldMat);
  doorArch.position.set(0, 1.85, -2.45);
  const doorLight = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 2.35),
    new THREE.MeshBasicMaterial({ color: '#FFFBE6' })
  );
  doorLight.position.set(0, 1.18, -2.47);
  masjid.add(doorArch, doorLight);

  const masjidShaft = createVolumetricShaft({ width: 2.8, height: 6.5, color: '#FFF3C4', opacity: 0.25 });
  masjidShaft.position.set(0, 2.6, -1.5);
  masjid.add(masjidShaft);
  worldScene.add(masjid);

  // Warung Kopi counter (for s11_fb_gossip)
  const warung = new THREE.Group();
  const woodMat = createPaintedMaterial('woodPlank', { color: '#7D512D' });
  const wCounter = makePaintedBox(3.4, 1.0, 0.85, woodMat, true);
  wCounter.position.set(0, 0.5, 0);
  const wRoof = makePaintedBox(3.8, 0.18, 1.6, createPaintedMaterial('brick', { color: '#2B5B84' }), true);
  wRoof.position.set(0, 2.75, -0.1);
  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.16, 10), createPaintedMaterial('plaster', { color: '#F2E8D5' }));
  cup1.position.set(-0.55, 1.08, 0.05);
  const cup2 = cup1.clone();
  cup2.position.set(0.55, 1.08, 0.05);
  const snack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.12, 12), createPaintedMaterial('plaster', { color: '#E8B84B' }));
  snack.position.set(0, 1.06, 0.05);
  warung.add(wCounter, wRoof, cup1, cup2, snack);
  warung.position.set(0, 0, -0.5);
  worldScene.add(warung);

  // Beggar's bowl prop (for s10_fb_no_charity)
  const beggarBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.1, 0.14, 12),
    createPaintedMaterial('paintedMetal', { color: '#8C8E94' })
  );
  worldScene.add(beggarBowl);

  // Cast in World Scene
  const wHero = createCastMember('suami', 'kasual');
  const wAyah = createCastMember('ayah', 'kokoPutih');
  const wBeggar = createCastMember('teman2', 'kokoZaitun');
  const wFriend = createCastMember('teman1', 'kokoSlate');
  worldScene.add(wHero.group, wAyah.group, wBeggar.group, wFriend.group);

  scene.add(worldScene);

  // =========================================================================
  // WORLD 4: GOLDEN PALACE FEAST -> DESATURATED ASH GRAY (palace)
  // =========================================================================
  const palaceWorld = new THREE.Group();

  const pFloorGold = createPaintedMaterial('stone', { color: '#E8D2A6', repeat: [6, 6] });
  const pFloorGray = createPaintedMaterial('stone', { color: '#787672', repeat: [6, 6] });
  const pFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), pFloorGold);
  pFloor.rotation.x = -Math.PI / 2;
  pFloor.receiveShadow = true;
  palaceWorld.add(pFloor);

  const pWallGold = createPaintedMaterial('plaster', { color: '#F0DFB8' });
  const pWallGray = createPaintedMaterial('plaster', { color: '#6E6C68' });
  const pBackWall = makePaintedBox(14, 7.5, 0.5, pWallGold, false);
  pBackWall.position.set(0, 3.75, -4.5);
  palaceWorld.add(pBackWall);

  const carpetGold = createPaintedMaterial('fabric', { color: '#B82828' });
  const carpetGray = createPaintedMaterial('fabric', { color: '#585654' });
  const carpet = makePaintedBox(2.8, 0.04, 10, carpetGold, false);
  carpet.position.set(0, 0.02, 0.5);
  palaceWorld.add(carpet);

  const tableGold = createPaintedMaterial('woodPlank', { color: '#8F5A2B' });
  const tableGray = createPaintedMaterial('stone', { color: '#5E5C58' });
  const feastTable = makePaintedBox(3.6, 0.92, 1.15, tableGold, true);
  feastTable.position.set(0, 0.46, 0.15);
  palaceWorld.add(feastTable);

  const throneGold = createPaintedMaterial('plaster', { color: '#D9A434' });
  const throneGray = createPaintedMaterial('stone', { color: '#63615E' });
  const throneBack = makePaintedBox(1.4, 2.3, 0.25, throneGold, true);
  throneBack.position.set(0, 1.25, -1.15);
  palaceWorld.add(throneBack);

  // Feast platters (colorful fruits/feast -> dull gray rocks after fire dip!)
  const foodColors = ['#E64B35', '#F2C14E', '#57B847', '#9B5DE5', '#F48C06'];
  const foodGoldMats = foodColors.map((c) => createPaintedMaterial('plaster', { color: c }));
  const foodGrayMat = createPaintedMaterial('stone', { color: '#696865' });
  const foodMeshes = [];
  for (let i = 0; i < 5; i++) {
    const fx = (i - 2) * 0.68;
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), foodGoldMats[i]);
    dish.scale.set(1.15, 0.68, 1.0);
    dish.position.set(fx, 1.05, 0.15);
    palaceWorld.add(dish);
    foodMeshes.push({ mesh: dish, goldMat: foodGoldMats[i] });
  }

  // Falling dark ash particles (visible in s14 gray state)
  const ashField = createEmberField({ count: 70, spreadX: 6, spreadY: 5, spreadZ: 6, color: '#33312E', size: 0.07 });
  palaceWorld.add(ashField);

  const richMan = createCastMember('ayah', 'kokoPutih');
  richMan.group.position.set(0, 0.1, -0.65);
  palaceWorld.add(richMan.group);

  scene.add(palaceWorld);

  // =========================================================================
  // FRAME UPDATE DIRECTOR (16 Cinematic 1-of-1 Shots)
  // =========================================================================
  function update(t, shot, camera) {
    const p = shot.progress;

    jahanamWorld.visible = shot.scene === 'jahanam';
    chainsWorld.visible = shot.scene === 'chains';
    worldScene.visible = shot.scene === 'world';
    palaceWorld.visible = shot.scene === 'palace';

    const shakeIntensity =
      shot.shakeAt != null && Math.abs(t - shot.shakeAt) < 0.5
        ? (1 - Math.abs(t - shot.shakeAt) / 0.5) * 0.15
        : 0;

    if (jahanamWorld.visible) {
      fireWall.userData.update(t);
      emberField.userData.update(t);
    }
    if (chainsWorld.visible) {
      chainFire.userData.update(t);
      chainEmbers.userData.update(t);
    }

    // Default prop visibility
    campfire.visible = false;
    heroJahanam.group.visible = false;
    sideIstri.group.visible = false;
    sideTeman.group.visible = false;
    sideIbu.group.visible = false;
    sideAyah.group.visible = false;
    crowdMass.visible = true;

    masjid.visible = true;
    warung.visible = false;
    beggarBowl.visible = false;
    wHero.group.visible = false;
    wAyah.group.visible = false;
    wBeggar.group.visible = false;
    wFriend.group.visible = false;

    // -----------------------------------------------------------------------
    // SHOT-BY-SHOT DIRECTING
    // -----------------------------------------------------------------------
    if (shot.id === 's01_gate_intro') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      gatePivotL.rotation.y = 0;
      gatePivotR.rotation.y = 0;
      sideGateGlows.forEach((s) => (s.visible = false));

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 3.4,
        endY: 2.8,
        startZ: 4.5,
        endZ: -3.2,
        target: [0, 3.2, -11.5],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's02_hear_roar') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      gatePivotL.rotation.y = 0;
      gatePivotR.rotation.y = 0;

      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      sideTeman.group.visible = true;
      sideIbu.group.visible = true;

      heroJahanam.group.position.set(0, 0, 1.2);
      heroJahanam.group.rotation.y = 0;
      sideIstri.group.position.set(-1.05, 0, 1.0);
      sideIstri.group.rotation.y = 0.25;
      sideTeman.group.position.set(1.05, 0, 1.0);
      sideTeman.group.rotation.y = -0.25;
      sideIbu.group.position.set(-0.6, 0, 0.2);
      sideIbu.group.rotation.y = 0;

      const shocked = p > 0.32;
      const tremble = shocked ? Math.sin(t * 32) * 0.02 : 0;
      heroJahanam.group.position.x = tremble;

      poseFull3D(heroJahanam, { expression: shocked ? 'surprised' : 'worried', emote: shocked ? 'sweat' : null }, t);
      poseFull3D(sideIstri, { expression: shocked ? 'surprised' : 'worried' }, t + 0.3);
      poseFull3D(sideTeman, { expression: shocked ? 'surprised' : 'worried' }, t + 0.6);
      poseFull3D(sideIbu, { expression: 'worried' }, t + 0.9);

      if (p < 0.65) {
        applyCameraRig(camera, 'slowPushIn', p / 0.65, {
          startX: 0,
          endX: 0,
          startY: 1.35,
          endY: 1.25,
          startZ: 4.8,
          endZ: 3.4,
          target: [0, 1.0, 1.0],
          shakeIntensity,
          time: t,
        });
      } else {
        // Cut to over-shoulder view of the roaring fiery fortress wall
        const k = (p - 0.65) / 0.35;
        camera.position.set(0, lerp(2.1, 2.8, k), lerp(4.2, 1.2, k));
        camera.lookAt(0, 3.6, -11.5);
      }
    } else if (shot.id === 's03_chains') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      for (const ch of chainGroups) {
        ch.cg.position.y = Math.sin(t * 4.5 + ch.idx) * 0.14;
        ch.angelBeam.userData.update(t);
      }

      applyCameraRig(camera, 'lowAngleAwe', p, {
        startX: -0.6,
        endX: 0.6,
        startY: 1.4,
        endY: 3.4,
        startZ: 5.5,
        endZ: 2.2,
        startLookY: 2.8,
        endLookY: 5.8,
        target: [0, 4.5, -6.0],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's04_campfire') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      campfire.visible = true;
      const flick = 0.88 + Math.sin(t * 14) * 0.14;
      campFlameOut.scale.set(1, flick, 1);
      campFlameIn.scale.set(1, flick * 1.1, 1);

      // Start tight on small campfire -> pull back & tilt up to massive Jahanam fire wall
      const e = smoothstep(0, 1, p);
      camera.position.set(0, lerp(0.85, 2.35, e), lerp(2.9, 5.2, e));
      camera.lookAt(0, lerp(0.5, 4.4, e), lerp(1.0, -11.5, e));
    } else if (shot.id === 's05_driven_groups') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      sideTeman.group.visible = true;

      // 7 gates swing open dramatically in the second half!
      const openK = smoothstep(0.45, 0.92, p);
      gatePivotL.rotation.y = -openK * 1.45;
      gatePivotR.rotation.y = openK * 1.45;
      sideGateGlows.forEach((s) => (s.visible = openK > 0.15));

      const walkZ = lerp(2.8, -0.8, p);
      const bounce = Math.abs(Math.sin(t * 5.5)) * 0.06;
      heroJahanam.group.position.set(0, bounce, walkZ);
      heroJahanam.group.rotation.y = Math.PI;
      sideIstri.group.position.set(-0.95, bounce, walkZ + 0.3);
      sideIstri.group.rotation.y = Math.PI;
      sideTeman.group.position.set(0.95, bounce, walkZ + 0.2);
      sideTeman.group.rotation.y = Math.PI;

      poseFull3D(heroJahanam, walkPose(t, 5.5, 'worried', { slouch: 0.4 }), t);
      poseFull3D(sideIstri, walkPose(t + 0.4, 5.5, 'worried', { slouch: 0.35 }), t);
      poseFull3D(sideTeman, walkPose(t + 0.8, 5.5, 'worried', { slouch: 0.4 }), t);

      if (p < 0.45) {
        camera.position.set(0, 1.5, walkZ + 3.8);
        camera.lookAt(0, 1.0, walkZ);
      } else {
        const k = (p - 0.45) / 0.55;
        camera.position.set(0, lerp(3.4, 5.2, k), lerp(2.5, 6.2, k));
        camera.lookAt(0, 2.8, -11.5);
      }
    } else if (shot.id === 's06_guards_ask') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      gatePivotL.rotation.y = -1.45;
      gatePivotR.rotation.y = 1.45;
      sideGateGlows.forEach((s) => (s.visible = true));

      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      sideTeman.group.visible = true;
      heroJahanam.group.position.set(0, 0, 1.0);
      heroJahanam.group.rotation.y = 0;
      sideIstri.group.position.set(-0.95, 0, 0.8);
      sideIstri.group.rotation.y = 0.2;
      sideTeman.group.position.set(0.95, 0, 0.8);
      sideTeman.group.rotation.y = -0.2;

      poseFull3D(heroJahanam, { expression: 'surprised', lookY: -0.35, emote: 'sweat' }, t);
      poseFull3D(sideIstri, { expression: 'surprised', lookY: -0.35 }, t + 0.3);
      poseFull3D(sideTeman, { expression: 'worried', lookY: -0.35 }, t + 0.6);

      if (p < 0.45) {
        applyCameraRig(camera, 'lowAngleAwe', p / 0.45, {
          startX: 0,
          endX: 0,
          startY: 1.1,
          endY: 2.2,
          startZ: -2.2,
          endZ: -4.2,
          startLookY: 2.5,
          endLookY: 5.5,
          target: [0, 3.5, -11.5],
          shakeIntensity,
          time: t,
        });
      } else {
        applyCameraRig(camera, 'slowPushIn', (p - 0.45) / 0.55, {
          startX: 0,
          endX: 0,
          startY: 1.25,
          endY: 1.15,
          startZ: 4.4,
          endZ: 3.1,
          target: [0, 1.05, 0.9],
        });
      }
    } else if (shot.id === 's07_admit_deny') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      gatePivotL.rotation.y = -1.45;
      gatePivotR.rotation.y = 1.45;

      heroJahanam.group.visible = true;
      sideIstri.group.visible = true;
      heroJahanam.group.position.set(0, 0, 1.0);
      heroJahanam.group.rotation.y = 0;
      sideIstri.group.position.set(1.05, 0, 0.75);
      sideIstri.group.rotation.y = -0.2;

      poseFull3D(
        heroJahanam,
        { expression: 'crying', armAction: 'stressHead', slouch: 0.65, emote: 'storm' },
        t
      );
      poseFull3D(sideIstri, { expression: 'worried', slouch: 0.5 }, t + 0.4);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.25,
        endY: 1.1,
        startZ: 3.4,
        endZ: 2.35,
        target: [0, 1.02, 1.0],
      });
    } else if (shot.id === 's08_who_dwellers') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      gatePivotL.rotation.y = -1.45;
      gatePivotR.rotation.y = 1.45;
      heroJahanam.group.visible = true;
      heroJahanam.group.position.set(0, 0, 1.0);
      heroJahanam.group.rotation.y = 0;
      poseFull3D(heroJahanam, { expression: 'worried', slouch: 0.35 }, t);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.35,
        endY: 1.15,
        startZ: 4.1,
        endZ: 2.2,
        target: [0, 1.05, 1.0],
      });
    } else if (shot.id === 's09_fb_no_shalat') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      masjidShaft.userData.update(t);

      wHero.group.visible = true;
      wAyah.group.visible = true;

      // Pious neighbor walks toward Masjid while hero lazily turns away
      wAyah.group.position.set(lerp(-0.6, -0.2, p), 0.14, lerp(-0.8, -2.0, p));
      wAyah.group.rotation.y = Math.PI * 0.92;
      wHero.group.position.set(lerp(0.65, 1.15, p), 0.14, -0.4);
      wHero.group.rotation.y = 0.7;

      poseFull3D(wAyah, walkPose(t, 5.2, 'warmSmile'), t);
      poseFull3D(wHero, { expression: 'tired', armAction: 'thinkingChin', slouch: 0.25 }, t);

      applyCameraRig(camera, 'lateralTrack', p, {
        startX: -0.2,
        endX: 0.55,
        y: 1.55,
        z: 4.2,
        startLookX: 0.0,
        endLookX: 0.55,
        target: [0, 1.05, -1.2],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's10_fb_no_charity') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      wHero.group.visible = true;
      wBeggar.group.visible = true;
      beggarBowl.visible = true;

      wBeggar.group.position.set(-0.45, -0.25, -0.65);
      wBeggar.group.rotation.y = 0.35;
      beggarBowl.position.set(-0.1, 0.45, -0.42);

      const hx = lerp(1.35, -1.25, p);
      wHero.group.position.set(hx, 0.14 + Math.abs(Math.sin(t * 6)) * 0.06, -0.1);
      wHero.group.rotation.y = -Math.PI * 0.45;

      poseFull3D(wBeggar, { expression: 'worried', armAction: 'holdForward', slouch: 0.4 }, t);
      poseFull3D(wHero, walkPose(t, 6.0, 'determined'), t);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0.2,
        endX: -0.25,
        startY: 1.35,
        endY: 1.2,
        startZ: 3.9,
        endZ: 3.1,
        target: [-0.2, 0.85, -0.5],
      });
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

      poseFull3D(wHero, { expression: 'happy', bodyTilt: Math.sin(t * 6) * 0.08, armAction: 'wave' }, t);
      poseFull3D(wFriend, { expression: 'happy', bodyTilt: -Math.sin(t * 6) * 0.08, armAction: 'holdForward' }, t + 0.4);

      applyCameraRig(camera, 'orbitShot', p, {
        radius: 3.9,
        startAngle: -0.18,
        endAngle: 0.18,
        startY: 1.55,
        endY: 1.48,
        target: [0, 1.0, -0.6],
      });
    } else if (shot.id === 's12_fb_deny_day') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      wAyah.group.visible = true;
      wHero.group.visible = true;

      wAyah.group.position.set(-0.72, 0.14, -0.5);
      wAyah.group.rotation.y = 0.65;
      wHero.group.position.set(0.72, 0.14, -0.5);
      wHero.group.rotation.y = -0.65;

      poseFull3D(wAyah, { expression: 'worried', armAction: 'pointWarn' }, t);
      poseFull3D(wHero, { expression: 'smirk', lookX: Math.sin(t * 7) * 0.45, bodyTilt: -0.08 }, t);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0.15,
        startY: 1.4,
        endY: 1.32,
        startZ: 4.5,
        endZ: 3.5,
        target: [0, 1.0, -0.5],
      });
    } else if (shot.id === 's13_palace_feast') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      pFloor.material = pFloorGold;
      pBackWall.material = pWallGold;
      carpet.material = carpetGold;
      feastTable.material = tableGold;
      throneBack.material = throneGold;
      foodMeshes.forEach((f) => (f.mesh.material = f.goldMat));
      ashField.visible = false;

      richMan.group.position.set(0, 0.1, -0.65);
      richMan.group.rotation.y = 0;
      poseFull3D(richMan, { expression: 'happy', armAction: 'wave', emote: 'heart' }, t);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.75,
        endY: 1.45,
        startZ: 4.6,
        endZ: 3.4,
        target: [0, 1.05, -0.3],
      });
    } else if (shot.id === 's14_fire_dip_gray') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.desaturatedGray);
      pFloor.material = pFloorGray;
      pBackWall.material = pWallGray;
      carpet.material = carpetGray;
      feastTable.material = tableGray;
      throneBack.material = throneGray;
      foodMeshes.forEach((f) => (f.mesh.material = foodGrayMat));
      ashField.visible = true;
      ashField.userData.update(t * 0.6);

      const tremble = Math.sin(t * 28) * 0.018;
      richMan.group.position.set(tremble, 0.08, -0.65);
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

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.5,
        endY: 1.25,
        startZ: 3.8,
        endZ: 2.45,
        target: [0, 1.08, -0.55],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's15_gate_closes') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.afterlifeEmber);
      crowdMass.visible = false;

      // Massive gate slams shut!
      const closeK = smoothstep(0.1, 0.78, p);
      gatePivotL.rotation.y = lerp(-1.35, 0, closeK);
      gatePivotR.rotation.y = lerp(1.35, 0, closeK);
      sideGateGlows.forEach((s) => (s.visible = closeK < 0.7));

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 2.8,
        endY: 2.5,
        startZ: -1.8,
        endZ: -3.6,
        target: [0, 2.8, -11.5],
        shakeIntensity,
        time: t,
      });
    } else if (shot.id === 's16_mosque_hope') {
      lighting.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.dayBright);
      masjidShaft.userData.update(t);

      wHero.group.visible = true;
      const walkK = smoothstep(0.12, 0.95, p);
      const bounce = walkK > 0.02 ? Math.abs(Math.sin(t * 5.8)) * 0.06 : 0;
      wHero.group.position.set(0, 0.14 + bounce, lerp(0.5, -2.0, walkK));
      wHero.group.rotation.y = Math.PI;

      poseFull3D(wHero, walkPose(t, 5.8, 'warmSmile', { emote: p > 0.55 ? 'heart' : null }), t);

      applyCameraRig(camera, 'slowPushIn', p, {
        startX: 0,
        endX: 0,
        startY: 1.55,
        endY: 1.45,
        startZ: 4.1,
        endZ: 1.4,
        target: [0, 1.25, -2.5],
      });
    }
  }

  return { update };
}
