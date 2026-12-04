import * as THREE from 'three';
import { createCastMember } from './chibiSticker.js';

/**
 * 1-of-1 Director Kit — Additive cinematic camera rigs, dimension lighting presets,
 * floating ember particles, and crowd formation generator.
 * Designed to pair seamlessly with chibiSticker.js (2.5D standee), chibiFull3d.js, and lighting.js.
 */

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Signature 1-of-1 Camera Rigs:
 * - 'slowPushIn'   : Steady dolly-in toward focal point (builds dread/intimacy)
 * - 'cranePullOut' : Rising crane pullback for moral closure
 * - 'lowAngleAwe'  : Low-to-high tilt/push for monumental scale (gates, giant stacks)
 * - 'lateralTrack' : Smooth side-tracking shot following walking/action beats
 * - 'orbitShot'    : Smooth orbital arc around a subject (showcases 2.5D standee depth!)
 */
export function applyCameraRig(camera, rigType, progress, opts = {}) {
  const p = clamp01(progress);
  const eased = opts.linear ? p : easeInOutCubic(p);
  const target = opts.target || [0, 1.1, 0];

  if (rigType === 'slowPushIn') {
    const startZ = opts.startZ ?? 5.6;
    const endZ = opts.endZ ?? 3.4;
    const y = lerp(opts.startY ?? 1.45, opts.endY ?? 1.32, eased);
    const x = lerp(opts.startX ?? 0, opts.endX ?? 0, eased);
    camera.position.set(x, y, lerp(startZ, endZ, eased));
    camera.lookAt(target[0], target[1], target[2]);
  } else if (rigType === 'cranePullOut') {
    const e = easeOutCubic(p);
    camera.position.set(
      lerp(opts.startX ?? 0.2, opts.endX ?? 1.4, e),
      lerp(opts.startY ?? 1.6, opts.endY ?? 6.8, e),
      lerp(opts.startZ ?? 3.8, opts.endZ ?? 11.5, e)
    );
    camera.lookAt(target[0], lerp(target[1], opts.endTargetY ?? 0.4, e), target[2]);
  } else if (rigType === 'lowAngleAwe') {
    camera.position.set(
      lerp(opts.startX ?? 0, opts.endX ?? 0, eased),
      lerp(opts.startY ?? 0.65, opts.endY ?? 1.15, eased),
      lerp(opts.startZ ?? 6.2, opts.endZ ?? 4.6, eased)
    );
    camera.lookAt(
      target[0],
      lerp(opts.startLookY ?? 1.4, opts.endLookY ?? 3.6, eased),
      target[2]
    );
  } else if (rigType === 'lateralTrack') {
    const x = lerp(opts.startX ?? -2.2, opts.endX ?? 2.2, p);
    const y = opts.y ?? 1.45;
    const z = opts.z ?? 4.8;
    camera.position.set(x, y, z);
    camera.lookAt(lerp(opts.startLookX ?? -1.6, opts.endLookX ?? 1.6, p), target[1], target[2]);
  } else if (rigType === 'orbitShot') {
    const radius = opts.radius ?? 4.8;
    const startAngle = opts.startAngle ?? -0.55;
    const endAngle = opts.endAngle ?? 0.55;
    const angle = lerp(startAngle, endAngle, eased);
    const y = lerp(opts.startY ?? 1.55, opts.endY ?? 1.55, eased);
    camera.position.set(
      target[0] + Math.sin(angle) * radius,
      y,
      target[2] + Math.cos(angle) * radius
    );
    camera.lookAt(target[0], target[1], target[2]);
  }

  // Optional subtle impact shake (e.g. sub-bass drop / gate slam)
  if (opts.shakeIntensity && opts.shakeIntensity > 0) {
    const s = opts.shakeIntensity;
    const t = opts.time ?? p * 10;
    camera.position.x += Math.sin(t * 47.0) * s;
    camera.position.y += Math.cos(t * 53.0) * s * 0.7;
  }
}

/**
 * 4 Signature Dimension / Mood Lighting Overrides for LightingRig.applyPreset('goldenDay', preset)
 */
export const WORLD_LIGHTING_PRESETS = {
  dayBright: {
    bg: 0x8cc3f8,
    fogColor: 0xc8e1f8,
    fogDensity: 0.011,
    keyColor: 0xfff0d4,
    keyIntensity: 3.1,
    keyPos: [5.8, 9.0, 6.4],
    hemiSky: 0xaad4ff,
    hemiGround: 0x4f7842,
    hemiIntensity: 1.0,
    rimColor: 0xffe2a8,
    rimIntensity: 0.65,
    rimPos: [-5.5, 5.2, -5.5],
  },
  nightFlashlight: {
    bg: 0x0b1636,
    fogColor: 0x0e1c42,
    fogDensity: 0.022,
    keyColor: 0x6ea0f5,
    keyIntensity: 0.95,
    keyPos: [-4.5, 8.0, 4.0],
    hemiSky: 0x243b78,
    hemiGround: 0x0d152a,
    hemiIntensity: 0.55,
    rimColor: 0x8cb8ff,
    rimIntensity: 0.6,
    rimPos: [4.0, 6.0, -5.0],
    pA: [0xff9d2e, 7.5, [0.3, 1.15, 0.75]], // Warm handheld flashlight glow
  },
  afterlifeEmber: {
    bg: 0xd87a28,
    fogColor: 0xe6953e,
    fogDensity: 0.018,
    keyColor: 0xffb85c,
    keyIntensity: 3.2,
    keyPos: [0.0, 6.5, -8.0], // Monumental backlit horizon
    hemiSky: 0xffa042,
    hemiGround: 0x6b2608,
    hemiIntensity: 1.05,
    rimColor: 0xff621a,
    rimIntensity: 1.4,
    rimPos: [0, 3.5, -6.5],
    pA: [0xff5500, 6.5, [0, 2.2, -3.5]],
  },
  desaturatedGray: {
    bg: 0x6e6d6b,
    fogColor: 0x7c7b78,
    fogDensity: 0.024,
    keyColor: 0xd8d8d6,
    keyIntensity: 1.85,
    keyPos: [3.0, 7.5, 5.0],
    hemiSky: 0xa2a2a0,
    hemiGround: 0x454544,
    hemiIntensity: 0.85,
    rimColor: 0xc2c2c0,
    rimIntensity: 0.45,
    rimPos: [-4, 4, -4],
    pA: [0xffffff, 0, [0, 2, 0]],
  },
};

/**
 * Floating square glowing embers / ash motes (signature afterlife atmosphere).
 */
export function createEmberField(opts = {}) {
  const count = opts.count ?? 90;
  const spreadX = opts.spreadX ?? 8;
  const spreadY = opts.spreadY ?? 6;
  const spreadZ = opts.spreadZ ?? 8;
  const color = opts.color ?? '#FFB94A';
  const size = opts.size ?? 0.09;

  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(size, size);
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: opts.opacity ?? 0.85,
  });

  const particles = [];
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geo, mat);
    const seed = i * 1.6180339;
    const baseX = (Math.sin(seed * 12.9898) * 0.5) * spreadX;
    const baseY = ((i / count) * spreadY);
    const baseZ = (Math.cos(seed * 78.233) * 0.5) * spreadZ;
    mesh.position.set(baseX, baseY, baseZ);
    mesh.userData = { baseX, baseY, baseZ, speed: 0.45 + (i % 7) * 0.12, phase: seed * 3.1 };
    group.add(mesh);
    particles.push(mesh);
  }

  group.userData.update = (t) => {
    for (const m of particles) {
      const d = m.userData;
      m.position.y = (d.baseY + t * d.speed) % spreadY;
      m.position.x = d.baseX + Math.sin(t * 1.2 + d.phase) * 0.25;
      m.rotation.z = t * 0.8 + d.phase;
    }
  };

  return group;
}

/**
 * Lightweight 2.5D Crowd Generator (Padang Mahsyar / Gerbang Neraka mass formations).
 */
export function createStickerCrowd(count = 24, opts = {}) {
  const group = new THREE.Group();
  const roles = opts.roles || ['suami', 'istri', 'ayah', 'ibu', 'teman1', 'teman2'];
  const maleCostumes = ['kokoPutih', 'kokoSlate', 'kokoZaitun', 'kasual'];
  const femaleCostumes = ['gamisMarun', 'gamisSage', 'gamisNavy', 'gamisCoksu'];
  const facing = opts.facing || 'back';
  const expression = opts.expression || 'worried';
  const rows = opts.rows ?? 4;
  const cols = Math.ceil(count / rows);
  const spacingX = opts.spacingX ?? 1.25;
  const spacingZ = opts.spacingZ ?? 1.45;
  const members = [];

  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const role = roles[i % roles.length];
    const isFemale = role === 'istri' || role === 'ibu' || role === 'anakPerempuan';
    const costume = opts.uniformCostume
      ? opts.uniformCostume
      : isFemale
      ? femaleCostumes[i % femaleCostumes.length]
      : maleCostumes[i % maleCostumes.length];

    const member = createCastMember(role, costume, {
      thickness: opts.thickness ?? 0.03,
      edgeLayers: 2,
    });
    const jitterX = Math.sin(i * 4.3) * 0.28;
    const jitterZ = Math.cos(i * 2.9) * 0.25;
    member.group.position.set(
      (c - (cols - 1) * 0.5) * spacingX + jitterX,
      0,
      -r * spacingZ + jitterZ
    );
    member.setPose({ facing, expression, strictFront: facing === 'front' });
    group.add(member.group);
    members.push(member);
  }

  group.userData.members = members;
  return group;
}
