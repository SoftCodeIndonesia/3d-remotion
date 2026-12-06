import * as THREE from 'three';
import { createCastMember } from './chibiFull3d.js';
import { WORLD_LIGHTING_PRESETS, createEmberField } from './directorKit.js';
import {
  addInkOutline,
  createPaintedMaterial,
  createSignTexture,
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
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

function setCinematicCam(camera, pos, target, opts = {}) {
  const t = opts.t ?? 0;
  const drift = opts.drift ?? 0.018;
  const dx = Math.sin(t * 1.05) * drift;
  const dy = Math.cos(t * 0.85) * drift * 0.7;

  camera.position.set(pos[0] + dx, pos[1] + dy, pos[2]);
  camera.lookAt(target[0], target[1], target[2]);

  if (opts.fov && Math.abs(camera.fov - opts.fov) > 0.05) {
    camera.fov = opts.fov;
    camera.updateProjectionMatrix();
  }
}

/**
 * Standing Indonesian prayer posture (sedekap: hands folded gently over chest/upper waist).
 */
function sedekapPose(expression = 'warmSmile', extra = {}) {
  return {
    expression,
    armL: [-0.16, 0.0],
    armR: [0.16, 0.0],
    legL: [-0.2, 0.95],
    legR: [0.2, 0.95],
    lookY: 0.3,
    ...extra,
  };
}

/**
 * Generates an illustrated night/celestial gradient sky dome texture.
 */
function createCelestialDomeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grd = ctx.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0.0, '#040816');
  grd.addColorStop(0.42, '#0F1B3F');
  grd.addColorStop(0.75, '#252652');
  grd.addColorStop(1.0, '#4A3442');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 1024, 512);

  const neb = ctx.createRadialGradient(512, 170, 10, 512, 170, 260);
  neb.addColorStop(0, 'rgba(255, 214, 120, 0.22)');
  neb.addColorStop(0.5, 'rgba(110, 155, 240, 0.1)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 300; i++) {
    const sx = (i * 733 + 17) % 1024;
    const sy = (i * 397 + 53) % 420;
    const r = 0.7 + (i % 4) * 0.55;
    ctx.fillStyle = i % 5 === 0
      ? 'rgba(255, 230, 160, 0.88)'
      : `rgba(235, 244, 255, ${0.35 + (i % 6) * 0.1})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Woven green mosque carpet texture with crisp cream-gold horizontal shaf lines.
 */
function createPrayerCarpetMaterial(desaturated = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = desaturated ? '#4C5150' : '#1E5B3E';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = desaturated
      ? (i % 2 === 0 ? 'rgba(95,100,98,0.18)' : 'rgba(55,58,57,0.18)')
      : (i % 2 === 0 ? 'rgba(42,118,78,0.22)' : 'rgba(18,62,40,0.22)');
    ctx.fillRect((i * 83) % 512, (i * 137) % 512, 24 + (i % 28), 10 + (i % 14));
  }

  const lineColor = desaturated ? '#B5B5B2' : '#EAD293';
  const motifColor = desaturated ? 'rgba(180,180,176,0.3)' : 'rgba(234,210,147,0.32)';
  for (let row = 0; row < 4; row++) {
    const y = row * 128 + 18;
    ctx.fillStyle = lineColor;
    ctx.fillRect(0, y, 512, 8);
    ctx.strokeStyle = motifColor;
    ctx.lineWidth = 3.5;
    for (let col = 0; col < 4; col++) {
      const cx = col * 128 + 64;
      ctx.beginPath();
      ctx.arc(cx, y + 54, 24, Math.PI, 0);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 });
}

/**
 * Icon texture for floating distraction cards in Shot 8 ("melamun").
 */
function createDistractionCardTexture(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(30, 36, 48, 0.88)';
  ctx.strokeStyle = 'rgba(185, 200, 220, 0.78)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(18, 18, 220, 220, 34);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (kind === 'phone') {
    ctx.fillStyle = '#9DB8E0';
    ctx.beginPath();
    ctx.roundRect(84, 46, 88, 156, 14);
    ctx.fill();
    ctx.fillStyle = '#1E283A';
    ctx.fillRect(94, 64, 68, 112);
    ctx.fillStyle = '#E06C6C';
    ctx.beginPath();
    ctx.arc(166, 54, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('9+', 166, 55);
  } else if (kind === 'bill') {
    ctx.fillStyle = '#E4E7EC';
    ctx.beginPath();
    ctx.roundRect(62, 48, 132, 158, 10);
    ctx.fill();
    ctx.fillStyle = '#4B5565';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(80, 74 + i * 24, 96, 10);
    }
    ctx.fillStyle = '#D9534F';
    ctx.font = '900 26px sans-serif';
    ctx.fillText('CICILAN', 128, 178);
  } else {
    ctx.fillStyle = '#C2CEE0';
    ctx.beginPath();
    ctx.roundRect(54, 64, 148, 96, 10);
    ctx.fill();
    ctx.fillStyle = '#1E283A';
    ctx.fillRect(66, 76, 124, 72);
    ctx.fillStyle = '#9AA8BC';
    ctx.beginPath();
    ctx.roundRect(38, 166, 180, 20, 8);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Respectful non-figurative sculpted angel silhouette of pure golden light (no face, zero clipping).
 */
function createAngelicLightPillar(scale = 1.0) {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffe49e,
    transparent: true,
    opacity: 0.78,
  });
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xffb84d,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Sculpted tapered robe silhouette
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.28 * scale, 0.05 * scale),
    new THREE.Vector2(0.22 * scale, 0.75 * scale),
    new THREE.Vector2(0.16 * scale, 1.45 * scale),
    new THREE.Vector2(0.18 * scale, 1.78 * scale),
    new THREE.Vector2(0.01, 1.88 * scale),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), coreMat);
  group.add(body);

  // Soft radiant crown sphere + halo ring (no face)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16 * scale, 14, 10), coreMat);
  head.position.y = 2.08 * scale;
  group.add(head);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.22 * scale, 0.022 * scale, 8, 22), coreMat);
  halo.rotation.x = Math.PI * 0.42;
  halo.position.y = 2.34 * scale;
  group.add(halo);

  // Graceful symmetrical translucent light-wings
  const wingGeo = new THREE.PlaneGeometry(0.72 * scale, 1.35 * scale);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, auraMat);
    wing.position.set(side * 0.42 * scale, 1.48 * scale, -0.08 * scale);
    wing.rotation.z = side * -0.35;
    wing.rotation.y = side * 0.2;
    group.add(wing);
  }

  group.userData.coreMat = coreMat;
  group.userData.auraMat = auraMat;
  return group;
}

export function buildStoryWorlds(scene) {
  const rig = new LightingRig(scene);

  const plasterCream = createPaintedMaterial('plaster', { color: '#F0E6D4', seed: 11 });
  const plasterGreenTrim = createPaintedMaterial('plaster', { color: '#225943', seed: 12 });
  const woodDark = createPaintedMaterial('woodPlank', { color: '#6E4527', seed: 13 });
  const brassMat = createPaintedMaterial('paintedMetal', {
    color: '#E0B24C',
    chipped: false,
    roughness: 0.38,
    metalness: 0.45,
    seed: 14,
  });
  const stoneTile = createPaintedMaterial('stone', { color: '#CBD3DC', seed: 15, repeat: [6, 6] });
  const grassMat = createPaintedMaterial('grass', { color: '#274931', seed: 16, repeat: [8, 8] });

  // =====================================================================
  // WORLD 1: MOSQUE EXTERIOR (Shots s01 & s10)
  // =====================================================================
  const mosqueExterior = new THREE.Group();
  scene.add(mosqueExterior);

  const nightSkySphere = new THREE.Mesh(
    new THREE.SphereGeometry(55, 28, 18),
    new THREE.MeshBasicMaterial({ map: createSkyTexture('night'), side: THREE.BackSide })
  );
  mosqueExterior.add(nightSkySphere);

  const extGround = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), grassMat);
  extGround.rotation.x = -Math.PI * 0.5;
  extGround.receiveShadow = true;
  mosqueExterior.add(extGround);

  const courtyard = makePaintedBox(5.2, 0.12, 9.0, stoneTile, false);
  courtyard.position.set(0, 0.06, 2.2);
  mosqueExterior.add(courtyard);

  // Mosque front wall built WITH an actual open doorway!
  const wallLeft = makePaintedBox(2.4, 4.1, 0.45, plasterCream);
  wallLeft.position.set(-2.2, 2.05, -1.15);
  const wallRight = makePaintedBox(2.4, 4.1, 0.45, plasterCream);
  wallRight.position.set(2.2, 2.05, -1.15);
  const wallTop = makePaintedBox(2.0, 1.35, 0.45, plasterCream);
  wallTop.position.set(0, 3.42, -1.15);
  const backHall = makePaintedBox(6.6, 4.1, 3.4, plasterCream);
  backHall.position.set(0, 2.05, -3.5);
  mosqueExterior.add(wallLeft, wallRight, wallTop, backHall);

  // Emerald green door frame pillars + lintel around the open entrance
  const doorPillarL = makePaintedBox(0.24, 2.75, 0.52, plasterGreenTrim);
  doorPillarL.position.set(-1.05, 1.38, -1.1);
  const doorPillarR = makePaintedBox(0.24, 2.75, 0.52, plasterGreenTrim);
  doorPillarR.position.set(1.05, 1.38, -1.1);
  const doorLintel = makePaintedBox(2.34, 0.28, 0.52, plasterGreenTrim);
  doorLintel.position.set(0, 2.75, -1.1);
  mosqueExterior.add(doorPillarL, doorPillarR, doorLintel);

  const frieze = makePaintedBox(7.0, 0.45, 4.6, plasterGreenTrim);
  frieze.position.set(0, 4.1, -3.0);
  mosqueExterior.add(frieze);

  // Main Dome & Crescent
  const domeMat = createPaintedMaterial('paintedMetal', {
    color: '#2B7252',
    chipped: false,
    roughness: 0.45,
    seed: 21,
  });
  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    domeMat
  );
  mainDome.position.set(0, 4.3, -3.0);
  mainDome.castShadow = true;
  mosqueExterior.add(mainDome);

  const domeBaseRing = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.82, 0.28, 24), brassMat);
  domeBaseRing.position.set(0, 4.38, -3.0);
  mosqueExterior.add(domeBaseRing);

  const finialPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.8, 10), brassMat);
  finialPole.position.set(0, 6.2, -3.0);
  mosqueExterior.add(finialPole);

  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 18, Math.PI * 1.45), brassMat);
  crescent.position.set(0, 6.62, -3.0);
  crescent.rotation.z = -0.45;
  mosqueExterior.add(crescent);

  // Warm illuminated prayer hall floor & backdrop visible through open doorway
  const interiorGlowBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.7),
    new THREE.MeshBasicMaterial({ color: 0xffd78e })
  );
  interiorGlowBackdrop.position.set(0, 1.45, -1.78);
  mosqueExterior.add(interiorGlowBackdrop);

  // Standing jamaah silhouettes visible inside warm open doorway (full bodies visible!)
  for (let i = -1; i <= 1; i++) {
    const ch = createCastMember(
      i === 0 ? 'suami' : i === -1 ? 'teman1' : 'ayah',
      i === 0 ? 'kokoPutih' : 'kokoSlate',
      { hatType: 'peci', hatColor: '#1E222A', height: 1.56 }
    );
    ch.group.position.set(i * 0.52, 0.22, -1.42);
    ch.setPose(sedekapPose('warmSmile', { facing: 'back' }));
    mosqueExterior.add(ch.group);
  }

  // Porch steps + neat pairs of sandals
  for (let s = 0; s < 2; s++) {
    const step = makePaintedBox(3.4 - s * 0.4, 0.14, 0.9 - s * 0.25, stoneTile, true);
    step.position.set(0, 0.14 + s * 0.14, -0.35 - s * 0.35);
    mosqueExterior.add(step);
  }

  const sandalMat = createPaintedMaterial('fabric', { color: '#2F6A82', seed: 25 });
  const sandalMat2 = createPaintedMaterial('fabric', { color: '#7A4C2E', seed: 26 });
  for (let i = 0; i < 4; i++) {
    const sx = -1.05 + i * 0.68 + (i >= 2 ? 0.15 : 0);
    const mat = i % 2 === 0 ? sandalMat : sandalMat2;
    for (const dx of [-0.07, 0.07]) {
      const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.24), mat);
      sandal.position.set(sx + dx, 0.14, 0.45 + (i % 2) * 0.12);
      sandal.rotation.y = (i - 1.5) * 0.08;
      mosqueExterior.add(sandal);
    }
  }

  // Masjid Al-Ikhlas Signboard positioned inside safe 9:16 portrait bounds
  const signTex = createSignTexture('MASJID AL-IKHLAS', 'Shalat Berjamaah', {
    bg: '#1D523D',
    fg: '#FFF7DF',
    subFg: '#FFD66B',
    border: '#E5BC5E',
    fontSize: 38,
    subFontSize: 26,
  });
  const signMesh = makePaintedBox(1.22, 0.58, 0.08, new THREE.MeshStandardMaterial({ map: signTex }));
  signMesh.position.set(-1.12, 1.5, 0.38);
  signMesh.rotation.y = 0.2;
  mosqueExterior.add(signMesh);
  const signPost = makePaintedBox(0.1, 1.55, 0.1, plasterCream);
  signPost.position.set(-1.12, 0.78, 0.36);
  mosqueExterior.add(signPost);

  // Warm wall lanterns flanking entrance
  const lanternBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe29a });
  for (const side of [-1, 1]) {
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 0.2), lanternBulbMat);
    lantern.position.set(side * 1.45, 2.45, -0.86);
    addInkOutline(lantern);
    mosqueExterior.add(lantern);
  }

  const bushMat = createPaintedMaterial('grass', { color: '#2F663C', seed: 31 });
  for (const bx of [-2.8, -2.2, 2.2, 2.8]) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), bushMat);
    bush.scale.set(1.1, 0.78, 0.9);
    bush.position.set(bx, 0.38, -0.45);
    bush.castShadow = true;
    mosqueExterior.add(bush);
  }

  // Shot 10: Soft feathered ascending beam of golden light from the mosque dome to a radiant star
  const ascBeamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color('#FFE08A') },
      uOpacity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float horiz = pow(max(0.0, sin(vUv.x * 3.14159265)), 2.2);
        float vert = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.4, vUv.y);
        gl_FragColor = vec4(uColor, horiz * vert * uOpacity);
      }
    `,
  });
  const ascBeam = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 9.2), ascBeamMat);
  ascBeam.position.set(0, 10.6, -3.0);
  mosqueExterior.add(ascBeam);

  const ascStarOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff7cf, transparent: true, opacity: 0.0 })
  );
  ascStarOrb.position.set(0, 12.2, -3.0);
  mosqueExterior.add(ascStarOrb);

  const extMotes = createEmberField({ count: 70, spreadX: 6, spreadY: 9, spreadZ: 6, color: '#FFE08A', size: 0.065 });
  extMotes.position.set(0, 0.5, -1.5);
  mosqueExterior.add(extMotes);

  // =====================================================================
  // WORLD 2: MOSQUE INTERIOR (Shots s03, s04, s08, s09)
  // =====================================================================
  const mosqueInterior = new THREE.Group();
  scene.add(mosqueInterior);

  const carpetNormalMat = createPrayerCarpetMaterial(false);
  const carpetGrayMat = createPrayerCarpetMaterial(true);

  const intFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), carpetNormalMat);
  intFloor.rotation.x = -Math.PI * 0.5;
  intFloor.receiveShadow = true;
  mosqueInterior.add(intFloor);

  const qiblaWall = makePaintedBox(12, 6.2, 0.3, plasterCream, false);
  qiblaWall.position.set(0, 3.1, -3.6);
  mosqueInterior.add(qiblaWall);

  for (const side of [-1, 1]) {
    const sideWall = makePaintedBox(0.3, 6.2, 12, plasterCream, false);
    sideWall.position.set(side * 4.5, 3.1, 1.2);
    mosqueInterior.add(sideWall);
  }

  const mihrabPanel = makePaintedBox(2.2, 3.5, 0.25, woodDark);
  mihrabPanel.position.set(0, 1.75, -3.38);
  mosqueInterior.add(mihrabPanel);

  const mihrabGoldArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.07, 8, 22, Math.PI),
    brassMat
  );
  mihrabGoldArch.position.set(0, 2.55, -3.22);
  mosqueInterior.add(mihrabGoldArch);

  const winGlassMat = new THREE.MeshBasicMaterial({ color: 0x101c3d });
  for (const wx of [-2.4, 2.4]) {
    const frame = makePaintedBox(1.1, 2.2, 0.14, woodDark);
    frame.position.set(wx, 2.5, -3.4);
    mosqueInterior.add(frame);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.9), winGlassMat);
    pane.position.set(wx, 2.5, -3.31);
    mosqueInterior.add(pane);
  }

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), brassMat);
  chain.position.set(0, 5.1, -0.3);
  mosqueInterior.add(chain);

  const chandRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.045, 8, 24), brassMat);
  chandRing.rotation.x = Math.PI * 0.5;
  chandRing.position.set(0, 4.2, -0.3);
  mosqueInterior.add(chandRing);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), lanternBulbMat);
    bulb.position.set(Math.cos(a) * 0.72, 4.28, -0.3 + Math.sin(a) * 0.72);
    mosqueInterior.add(bulb);
  }

  const intShaft = createVolumetricShaft({ width: 3.4, height: 6.4, color: '#FFE4A8', opacity: 0.16 });
  intShaft.position.set(0, 2.7, 0.1);
  mosqueInterior.add(intShaft);

  // Clean unobstructed standing shaf line along z = 0.25 + Imam ahead at z = -2.35
  const hero = createCastMember('suami', 'kokoPutih', { hatType: 'peci', hatColor: '#1E222A' });
  hero.group.position.set(0, 0, 0.25);
  mosqueInterior.add(hero.group);

  const imam = createCastMember('ayah', 'kokoPutih', { hatType: 'peci', hatColor: '#F3EFE7', height: 1.78 });
  imam.group.position.set(0, 0, -2.35);
  mosqueInterior.add(imam.group);

  const companionL = createCastMember('teman1', 'kokoSlate', { hatType: 'peci', hatColor: '#1E222A' });
  companionL.group.position.set(-1.12, 0, 0.25);
  mosqueInterior.add(companionL.group);

  const companionR = createCastMember('teman2', 'kokoZaitun', { hatType: 'peci', hatColor: '#1E222A' });
  companionR.group.position.set(1.12, 0, 0.25);
  mosqueInterior.add(companionR.group);

  const outerL = createCastMember('ayah', 'kokoZaitun', { hatType: 'peci', hatColor: '#1E222A' });
  outerL.group.position.set(-2.24, 0, 0.25);
  mosqueInterior.add(outerL.group);

  const outerR = createCastMember('teman1', 'kokoPutih', { hatType: 'peci', hatColor: '#252932' });
  outerR.group.position.set(2.24, 0, 0.25);
  mosqueInterior.add(outerR.group);

  // Shot 8: Floating Distraction Thought Cards positioned cleanly inside 9:16 safe bounds
  const distractionGroup = new THREE.Group();
  const cardKinds = ['phone', 'bill', 'work'];
  const cardOffsets = [
    [-0.68, 2.08, -0.35],
    [0.68, 2.08, -0.35],
    [0.0, 2.58, -0.55],
  ];
  const distractionCards = cardKinds.map((kind, i) => {
    const mat = new THREE.MeshBasicMaterial({
      map: createDistractionCardTexture(kind),
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), mat);
    plane.position.set(...cardOffsets[i]);
    distractionGroup.add(plane);
    return plane;
  });
  distractionGroup.visible = false;
  mosqueInterior.add(distractionGroup);

  const overheadMissedWaveMat = new THREE.MeshBasicMaterial({
    color: 0xffd269,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const overheadMissedWave = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 10, 42), overheadMissedWaveMat);
  overheadMissedWave.rotation.x = Math.PI * 0.5 - 0.35;
  overheadMissedWave.position.set(0, 2.85, -0.1);
  overheadMissedWave.visible = false;
  mosqueInterior.add(overheadMissedWave);

  const intMotes = createEmberField({ count: 55, spreadX: 4.5, spreadY: 4.2, spreadZ: 4.5, color: '#FFE499', size: 0.055 });
  mosqueInterior.add(intMotes);

  // =====================================================================
  // WORLD 3: CELESTIAL SKY & DUAL WAVES (Shots s02, s05, s06, s07)
  // =====================================================================
  const celestialSky = new THREE.Group();
  scene.add(celestialSky);

  const celDome = new THREE.Mesh(
    new THREE.SphereGeometry(60, 28, 18),
    new THREE.MeshBasicMaterial({ map: createCelestialDomeTexture(), side: THREE.BackSide })
  );
  celestialSky.add(celDome);

  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#25335E',
    emissive: '#182348',
    emissiveIntensity: 0.55,
    roughness: 0.95,
    transparent: true,
    opacity: 0.78,
  });
  for (let i = 0; i < 16; i++) {
    const cx = Math.sin(i * 2.1) * 5.2;
    const cy = 0.25 + (i % 3) * 0.5;
    const cz = -2.0 - (i % 4) * 2.4;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1.1 + (i % 3) * 0.45, 12, 10), cloudMat);
    puff.scale.set(1.8, 0.52, 1.2);
    puff.position.set(cx, cy, cz);
    celestialSky.add(puff);
  }

  const miniMosque = new THREE.Group();
  const miniBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.2, 2.2),
    createPaintedMaterial('plaster', { color: '#39476E', seed: 40 })
  );
  miniBase.position.y = 0.6;
  const miniDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({
      color: '#2B7252',
      emissive: '#FFBE4D',
      emissiveIntensity: 0.3,
      roughness: 0.5,
    })
  );
  miniDome.position.y = 1.2;
  const miniGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffcf6b,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  miniGlow.position.y = 1.3;
  miniMosque.add(miniBase, miniDome, miniGlow);
  miniMosque.position.set(0, -0.35, -1.2);
  celestialSky.add(miniMosque);

  // Respectful Non-Figurative Angelic Choir Ranks
  const angelPillars = [];
  const rows = [
    { y: 3.9, z: -2.4, count: 5, radius: 2.1, scale: 0.85 },
    { y: 5.0, z: -4.2, count: 7, radius: 3.2, scale: 1.02 },
    { y: 6.2, z: -6.0, count: 9, radius: 4.3, scale: 1.18 },
  ];
  for (const r of rows) {
    for (let i = 0; i < r.count; i++) {
      const frac = r.count === 1 ? 0.5 : i / (r.count - 1);
      const ang = lerp(-0.92, 0.92, frac);
      const px = Math.sin(ang) * r.radius;
      const pz = r.z - Math.cos(ang) * 0.9;
      const pillar = createAngelicLightPillar(r.scale);
      pillar.position.set(px, r.y, pz);
      celestialSky.add(pillar);
      angelPillars.push(pillar);
    }
  }

  // Tilted glowing Torus sound-wave rings (always read as 3D concentric rings, never flat bars!)
  const makeWaveRing = (colorHex) => {
    const g = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.032, 10, 48), ringMat);
    inner.rotation.x = Math.PI * 0.5 - 0.36;
    const outerMat = ringMat.clone();
    outerMat.opacity = 0.32;
    const outer = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.02, 8, 48), outerMat);
    outer.rotation.x = Math.PI * 0.5 - 0.36;
    g.add(inner, outer);
    g.userData.innerMat = ringMat;
    g.userData.outerMat = outerMat;
    return g;
  };

  const earthWave1 = makeWaveRing(0x7af5c0);
  const earthWave2 = makeWaveRing(0xffda75);
  const angelWave1 = makeWaveRing(0xffe99c);
  const angelWave2 = makeWaveRing(0xfff6d6);
  celestialSky.add(earthWave1, earthWave2, angelWave1, angelWave2);

  // Shot 7 Climax: Soft halo behind protagonist + expanding burst rings + dissolving dark sin wisps
  const unionOrbMat = new THREE.MeshBasicMaterial({
    color: 0xffe49c,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const unionOrb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 18), unionOrbMat);
  unionOrb.position.set(0, 3.05, -1.85);
  celestialSky.add(unionOrb);

  const unionBurstRing = makeWaveRing(0xffe694);
  unionBurstRing.position.set(0, 2.25, -1.2);
  celestialSky.add(unionBurstRing);

  const celHero = createCastMember('suami', 'kokoPutih', { hatType: 'peci', hatColor: '#1E222A' });
  celHero.group.position.set(0, 2.05, -1.2);
  celestialSky.add(celHero.group);

  const sinWisps = [];
  const wispGeo = new THREE.SphereGeometry(0.1, 10, 8);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: '#2B2B36', transparent: true, opacity: 0.85 });
    const m = new THREE.Mesh(wispGeo, mat);
    m.userData = {
      ang: (i / 16) * Math.PI * 2,
      rad: 0.72 + (i % 3) * 0.22,
      baseY: 2.25 + (i % 5) * 0.28,
      speed: 0.85 + (i % 4) * 0.25,
    };
    celestialSky.add(m);
    sinWisps.push(m);
  }

  const celMotes = createEmberField({ count: 95, spreadX: 9, spreadY: 11, spreadZ: 8, color: '#FFE499', size: 0.075 });
  celestialSky.add(celMotes);

  // =====================================================================
  // MASTER UPDATE DISPATCHER
  // =====================================================================
  function update(t, shot, camera) {
    const { id, world, progress, localT } = shot;
    const p = easeInOutCubic(progress);

    mosqueExterior.visible = world === 'mosqueExterior';
    mosqueInterior.visible = world === 'mosqueInterior';
    celestialSky.visible = world === 'celestialSky';

    extMotes.userData.update(t);
    intMotes.userData.update(t);
    celMotes.userData.update(t);
    intShaft.userData.update(t);

    if (world === 'mosqueExterior') {
      rig.applyPreset('nightClosedDoor', {
        bg: 0x080f24,
        fogColor: 0x0c1633,
        fogDensity: 0.015,
        keyColor: 0x7aa8f5,
        keyIntensity: 1.15,
        pA: [0xffb44c, 8.2, [0, 2.1, -0.45]],
        pB: [0xffd07a, 3.6, [0, 5.2, -2.5]],
      });

      if (id === 's01') {
        ascBeamMat.uniforms.uOpacity.value = 0;
        ascStarOrb.material.opacity = 0;
        setCinematicCam(
          camera,
          [lerp(-0.35, 0.0, p), lerp(2.1, 1.65, p), lerp(8.4, 5.1, p)],
          [0, lerp(2.05, 1.55, p), -1.2],
          { t, fov: lerp(44, 41, p) }
        );
      } else {
        const beamFade = smoothstep(0.08, 0.45, progress);
        ascBeamMat.uniforms.uOpacity.value = beamFade * (0.48 + 0.08 * Math.sin(t * 3.0));
        ascStarOrb.material.opacity = beamFade * 0.92;
        ascStarOrb.scale.setScalar(1.0 + 0.14 * Math.sin(t * 4.0));

        const e = easeOutCubic(progress);
        setCinematicCam(
          camera,
          [lerp(0.0, 0.55, e), lerp(2.3, 8.6, e), lerp(5.8, 12.8, e)],
          [0, lerp(2.8, 7.9, e), -3.0],
          { t, fov: lerp(42, 46, e), drift: 0.015 }
        );
      }
    } else if (world === 'mosqueInterior') {
      const isDesat = id === 's08';
      intFloor.material = isDesat ? carpetGrayMat : carpetNormalMat;
      distractionGroup.visible = isDesat;
      overheadMissedWave.visible = isDesat;
      intShaft.visible = !isDesat;

      if (isDesat) {
        rig.applyPreset('goldenDay', WORLD_LIGHTING_PRESETS.desaturatedGray);

        hero.setPose(sedekapPose('tired', {
          facing: 'front',
          lookX: 0.24 * Math.sin(localT * 0.9 + 0.6),
          lookY: -0.14,
          slouch: 0.28,
        }));
        companionL.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        companionR.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        outerL.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        outerR.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        imam.setPose(sedekapPose('warmSmile', { facing: 'back' }));

        distractionCards.forEach((c, idx) => {
          c.position.y = cardOffsets[idx][1] + Math.sin(t * 1.9 + idx * 1.4) * 0.06;
        });

        overheadMissedWave.position.y = lerp(2.65, 3.65, p);
        overheadMissedWave.scale.setScalar(lerp(0.95, 1.5, p));
        overheadMissedWaveMat.opacity = (1 - smoothstep(0.45, 0.98, progress)) * 0.55;

        setCinematicCam(
          camera,
          [0.0, 1.55, lerp(4.85, 4.15, p)],
          [0.0, 1.32, 0.1],
          { t, fov: 42 }
        );
      } else {
        rig.applyPreset('warmCafe', {
          bg: 0x16141d,
          fogColor: 0x1b1824,
          fogDensity: 0.018,
          keyColor: 0xffe2ae,
          keyIntensity: 2.35,
          pA: [0xffbe59, 5.5, [0, 3.8, -0.3]],
          pB: [0xffa43d, 2.8, [0, 2.2, -2.6]],
        });

        hero.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32, slouch: 0.04 }));
        imam.setPose(sedekapPose('warmSmile', { facing: 'back' }));
        companionL.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        companionR.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        outerL.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));
        outerR.setPose(sedekapPose('warmSmile', { facing: 'front', lookY: 0.32 }));

        if (id === 's03') {
          setCinematicCam(
            camera,
            [lerp(-1.4, 1.4, progress), 1.58, 5.45],
            [lerp(-0.9, 0.9, progress), 0.95, 0.25],
            { t, fov: 42 }
          );
        } else if (id === 's04') {
          setCinematicCam(
            camera,
            [lerp(0.95, 0.35, p), lerp(1.72, 1.48, p), lerp(5.1, 3.95, p)],
            [0.0, 1.05, lerp(-0.6, 0.2, p)],
            { t, fov: lerp(43, 40, p) }
          );
        } else {
          // s09
          hero.setPose(sedekapPose('warmSmile', {
            facing: 'front',
            lookY: 0.32,
            squashY: 1 + Math.sin(localT * 1.6) * 0.014,
          }));
          setCinematicCam(
            camera,
            [0.0, 1.48, lerp(4.5, 3.8, p)],
            [0.0, 1.08, 0.25],
            { t, fov: 41 }
          );
        }
      }
    } else {
      // WORLD 3: CELESTIAL SKY (s02, s05, s06, s07)
      rig.applyPreset('goldenFinale', {
        bg: 0x0b122b,
        fogColor: 0x161f42,
        fogDensity: 0.011,
        keyColor: 0xffe4a6,
        keyIntensity: 2.6,
        pA: [0xffce6b, 5.5, [0, 5.0, -2.5]],
        pB: [0x6fd9ff, 2.2, [0, 1.0, -1.2]],
      });

      const isAamiinPeak = id === 's05' && t >= 34.8;
      const isUnion = id === 's07';
      const unionFlash = isUnion ? smoothstep(48.3, 49.0, t) : 0;

      angelPillars.forEach((pillar, idx) => {
        const pulse = 0.85 + 0.15 * Math.sin(t * 2.2 + idx * 0.35);
        pillar.userData.coreMat.opacity = isAamiinPeak || unionFlash > 0.2 ? 0.88 : 0.65 * pulse;
        pillar.userData.auraMat.opacity = (isAamiinPeak ? 0.12 : 0.07) * pulse + unionFlash * 0.05;
      });

      celHero.group.visible = isUnion;
      sinWisps.forEach((w) => (w.visible = isUnion));
      unionOrb.visible = isUnion;
      unionBurstRing.visible = isUnion;

      if (id === 's02') {
        earthWave1.visible = false;
        earthWave2.visible = false;
        angelWave1.visible = true;
        angelWave2.visible = false;

        const wP = (localT / 3.8) % 1;
        angelWave1.position.set(0, lerp(5.4, 2.0, wP), -3.2);
        angelWave1.scale.setScalar(lerp(1.2, 2.2, wP));
        angelWave1.userData.innerMat.opacity = Math.sin(wP * Math.PI) * 0.72;

        setCinematicCam(
          camera,
          [0, lerp(0.9, 1.6, p), lerp(6.6, 5.6, p)],
          [0, lerp(2.2, 4.4, p), -3.2],
          { t, fov: 44 }
        );
      } else if (id === 's05') {
        earthWave1.visible = false;
        earthWave2.visible = false;
        angelWave1.visible = true;
        angelWave2.visible = true;

        const waveStart = Math.max(0, t - 34.8);
        const w1 = clamp01(waveStart / 2.2);
        angelWave1.position.set(0, lerp(5.4, 1.4, easeOutCubic(w1)), -2.6);
        angelWave1.scale.setScalar(lerp(1.1, 2.5, w1));
        angelWave1.userData.innerMat.opacity = w1 > 0 ? Math.sin(w1 * Math.PI) * 0.85 : 0.28;

        const w2 = (localT * 0.35) % 1;
        angelWave2.position.set(0, lerp(5.9, 2.6, w2), -3.6);
        angelWave2.scale.setScalar(lerp(1.0, 2.1, w2));
        angelWave2.userData.innerMat.opacity = Math.sin(w2 * Math.PI) * 0.45;

        setCinematicCam(
          camera,
          [lerp(-0.4, 0.25, p), lerp(1.0, 2.8, p), lerp(6.8, 5.9, p)],
          [0, lerp(1.8, 4.3, p), -3.0],
          { t, fov: lerp(45, 42, p) }
        );
      } else if (id === 's06') {
        earthWave1.visible = true;
        earthWave2.visible = true;
        angelWave1.visible = true;
        angelWave2.visible = false;

        const cyc = (localT * 0.42) % 1;
        earthWave1.position.set(0, lerp(1.1, 3.2, cyc), -1.4);
        earthWave1.scale.setScalar(lerp(0.8, 1.65, cyc));
        earthWave1.userData.innerMat.opacity = Math.sin(cyc * Math.PI) * 0.78;

        const cyc2 = (localT * 0.42 + 0.5) % 1;
        earthWave2.position.set(0, lerp(1.1, 3.2, cyc2), -1.4);
        earthWave2.scale.setScalar(lerp(0.8, 1.65, cyc2));
        earthWave2.userData.innerMat.opacity = Math.sin(cyc2 * Math.PI) * 0.6;

        angelWave1.position.set(0, lerp(5.4, 3.4, cyc), -2.4);
        angelWave1.scale.setScalar(lerp(1.4, 2.0, cyc));
        angelWave1.userData.innerMat.opacity = Math.sin(cyc * Math.PI) * 0.78;

        setCinematicCam(
          camera,
          [lerp(-0.55, 0.55, p), 2.8, lerp(6.8, 5.9, p)],
          [0, 3.15, -2.2],
          { t, fov: 44 }
        );
      } else {
        // s07: Two waves meet & fuse cleanly around celHero
        const meet = clamp01((t - 44.2) / 4.6);
        const post = clamp01((t - 48.6) / 3.8);

        earthWave1.visible = meet < 1;
        angelWave1.visible = meet < 1;
        earthWave2.visible = false;
        angelWave2.visible = false;

        earthWave1.position.set(0, lerp(1.2, 2.35, easeInOutCubic(meet)), -1.2);
        earthWave1.scale.setScalar(lerp(0.9, 1.35, meet));
        earthWave1.userData.innerMat.opacity = (1 - meet * 0.7) * 0.75;

        angelWave1.position.set(0, lerp(5.0, 2.35, easeInOutCubic(meet)), -1.2);
        angelWave1.scale.setScalar(lerp(1.5, 1.35, meet));
        angelWave1.userData.innerMat.opacity = (1 - meet * 0.7) * 0.75;

        unionBurstRing.scale.setScalar(lerp(0.75, 2.6, easeOutCubic(post)));
        unionBurstRing.userData.innerMat.opacity = post > 0 ? (1 - post) * 0.75 : 0;
        unionBurstRing.userData.outerMat.opacity = post > 0 ? (1 - post) * 0.38 : 0;

        unionOrbMat.opacity = post > 0 ? Math.sin(post * Math.PI) * 0.25 : 0.08;
        unionOrb.scale.setScalar(1 + post * 0.75);

        celHero.setPose(sedekapPose(post > 0.15 ? 'happy' : 'warmSmile', {
          facing: 'front',
          lookY: post > 0.15 ? 0.05 : 0.25,
        }));

        const cDark = new THREE.Color('#272734');
        const cGold = new THREE.Color('#FFE48A');
        sinWisps.forEach((w, idx) => {
          const d = w.userData;
          const a = d.ang + t * 0.75;
          w.position.set(
            Math.cos(a) * (d.rad + post * 0.85),
            d.baseY + post * d.speed * 1.9,
            -1.2 + Math.sin(a) * (d.rad + post * 0.85)
          );
          w.material.color.copy(cDark).lerp(cGold, clamp01(post * 1.5));
          w.material.opacity = clamp01(0.85 - post * (0.7 + (idx % 3) * 0.12));
          w.scale.setScalar(lerp(1.0, 0.35, post));
        });

        const ang = lerp(-0.48, 0.48, p);
        const rad = lerp(5.2, 4.5, p);
        setCinematicCam(
          camera,
          [Math.sin(ang) * rad, lerp(2.85, 3.15, p), -1.2 + Math.cos(ang) * rad],
          [0, 2.75, -1.2],
          { t, fov: 43 }
        );
      }
    }
  }

  return { update };
}
