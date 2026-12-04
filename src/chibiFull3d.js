import * as THREE from 'three';
import { createPaintedMaterial } from './paintedTextures.js';

/**
 * LOCKED CHARACTER IDENTITY TEMPLATES
 * Preserves identical face proportions, skin tone, hair/hijab silhouette, glasses/mustache,
 * and stature across EVERY future video — only costumes change!
 */
export const CHARACTER_TEMPLATES = {
  suami: {
    name: 'suami',
    gender: 'male',
    height: 1.76,
    skinColor: '#E5B48A',
    hairColor: '#2C211B',
    hatType: 'none',
    buttons: true,
    defaultCostume: 'kokoSlate',
  },
  istri: {
    name: 'istri',
    gender: 'female',
    height: 1.68,
    skinColor: '#E8BC94',
    hatType: 'hijab',
    buttons: true,
    defaultCostume: 'gamisMarun',
  },
  ayah: {
    name: 'ayah',
    gender: 'male',
    height: 1.72,
    skinColor: '#DFB086',
    hairColor: '#B5BBC4',
    hatType: 'peci',
    hatColor: '#23262E',
    mustache: true,
    buttons: true,
    defaultCostume: 'kokoZaitun',
  },
  ibu: {
    name: 'ibu',
    gender: 'female',
    height: 1.64,
    skinColor: '#E4B78E',
    hatType: 'hijab',
    glasses: true,
    buttons: true,
    defaultCostume: 'gamisSage',
  },
  teman1: {
    name: 'teman1',
    gender: 'male',
    height: 1.74,
    skinColor: '#D49E72',
    hairColor: '#241B17',
    hatType: 'none',
    buttons: true,
    defaultCostume: 'kasual',
  },
  teman2: {
    name: 'teman2',
    gender: 'male',
    height: 1.72,
    skinColor: '#DCAA7E',
    hairColor: '#33231A',
    hatType: 'none',
    buttons: true,
    defaultCostume: 'olahraga',
  },
  anakLaki: {
    name: 'anakLaki',
    gender: 'male',
    height: 1.24,
    skinColor: '#E9BD96',
    hairColor: '#2D211A',
    hatType: 'none',
    buttons: false,
    defaultCostume: 'anakMustard',
  },
  anakPerempuan: {
    name: 'anakPerempuan',
    gender: 'female',
    height: 1.18,
    skinColor: '#EAC09A',
    hatType: 'hijab',
    buttons: true,
    defaultCostume: 'gamisDustyPink',
  },
};

/**
 * SWAPPABLE COSTUME PRESETS
 * Pass any preset name into createCastMember(role, costumeKey, extraOverrides)
 * to dress the exact same consistent character for any video topic!
 */
export const COSTUME_PRESETS = {
  // Male costumes
  kokoSlate:    { shirtColor: '#2F6A82', pantsColor: '#253345', shoeColor: '#262830', buttons: true },
  kokoZaitun:   { shirtColor: '#5C6C5A', pantsColor: '#2A2F38', shoeColor: '#262830', buttons: true },
  kokoPutih:    { shirtColor: '#ECE7DC', pantsColor: '#2B303A', shoeColor: '#252220', buttons: true },
  kantor:       { shirtColor: '#DCE8F5', pantsColor: '#262D3B', shoeColor: '#2B221E', buttons: true },
  kasual:       { shirtColor: '#B2763B', pantsColor: '#2E3440', shoeColor: '#282A30', buttons: true },
  olahraga:     { shirtColor: '#487A5C', pantsColor: '#232B36', shoeColor: '#262930', buttons: false },
  dokter:       { shirtColor: '#F2F5F8', pantsColor: '#33465E', shoeColor: '#252830', buttons: true },
  proyek:       { shirtColor: '#D67B2E', pantsColor: '#2C313B', shoeColor: '#3A2A20', buttons: true },
  anakMustard:  { shirtColor: '#D69A3A', pantsColor: '#2E4361', shoeColor: '#262830', buttons: false },

  // Female modest hijab costumes
  gamisMarun:     { shirtColor: '#693B48', hatColor: '#B5A89D', ciputColor: '#7D6F65', shoeColor: '#262830', buttons: true },
  gamisSage:      { shirtColor: '#566E70', hatColor: '#D4C9BC', ciputColor: '#94897D', shoeColor: '#262830', buttons: true },
  gamisNavy:      { shirtColor: '#2F405C', hatColor: '#C8CDD6', ciputColor: '#858C99', shoeColor: '#23262E', buttons: true },
  gamisCoksu:     { shirtColor: '#8C6851', hatColor: '#E4D8C7', ciputColor: '#A69581', shoeColor: '#2E2520', buttons: true },
  gamisDustyPink: { shirtColor: '#B06470', hatColor: '#DFD4C8', ciputColor: '#9E9286', shoeColor: '#262830', buttons: true },
  kasualRumah:    { shirtColor: '#A86D49', hatColor: '#C4B6A6', ciputColor: '#8B7D6E', shoeColor: '#2A2524', buttons: true },
};

/**
 * Factory helper: Instantiates a locked consistent cast member wearing any costume preset or custom override.
 * Example:
 *   const suami = createCastMember('suami', 'kantor');
 *   const istri = createCastMember('istri', 'gamisSage');
 *   const ayah  = createCastMember('ayah', 'kokoPutih', { height: 1.74 });
 */
export function createCastMember(role, costume = null, overrides = {}) {
  const base = CHARACTER_TEMPLATES[role] || CHARACTER_TEMPLATES.suami;
  const defaultPreset = COSTUME_PRESETS[base.defaultCostume] || {};
  const chosenPreset =
    typeof costume === 'string'
      ? COSTUME_PRESETS[costume] || {}
      : costume && typeof costume === 'object'
      ? costume
      : {};

  return new ChibiFull3D({
    ...base,
    ...defaultPreset,
    ...chosenPreset,
    ...overrides,
  });
}

const INK_MAT = new THREE.MeshBasicMaterial({
  color: 0x181519,
  side: THREE.BackSide,
});

function addOutline(mesh, thickness = 0.022) {
  const geo = mesh.geometry.clone();
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  if (norm) {
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(
        i,
        pos.getX(i) + norm.getX(i) * thickness,
        pos.getY(i) + norm.getY(i) * thickness,
        pos.getZ(i) + norm.getZ(i) * thickness
      );
    }
    pos.needsUpdate = true;
  }
  const shell = new THREE.Mesh(geo, INK_MAT);
  shell.castShadow = false;
  shell.receiveShadow = false;
  mesh.add(shell);
  return shell;
}

function makePart(geo, mat, outline = 0.02) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (outline > 0) addOutline(m, outline);
  return m;
}

function makeChibiFaceTexture(cfg, expression = 'warmSmile') {
  const W = 1024;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = cfg.skinColor;
  ctx.fillRect(0, 0, W, H);

  const grd = ctx.createLinearGradient(0, H * 0.55, 0, H);
  grd.addColorStop(0, 'rgba(170,95,55,0)');
  grd.addColorStop(1, 'rgba(170,95,55,0.18)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.53;
  const ink = '#1B171B';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawBlush = (bx, by) => {
    const bGrd = ctx.createRadialGradient(bx, by, 3, bx, by, 34);
    bGrd.addColorStop(0, 'rgba(246,125,122,0.72)');
    bGrd.addColorStop(1, 'rgba(246,125,122,0)');
    ctx.fillStyle = bGrd;
    ctx.beginPath();
    ctx.ellipse(bx, by, 34, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(cx - 72, cy + 36);
  drawBlush(cx + 72, cy + 36);

  const eyeSpan = 46;
  const drawEye = (ex, ey) => {
    if (expression === 'happy') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.arc(ex, ey + 6, 17, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = '#1E1615';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 5, ey - 7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 5, ey + 6, 2.8, 0, Math.PI * 2);
    ctx.fill();

    if (expression === 'tired') {
      ctx.fillStyle = cfg.skinColor;
      ctx.fillRect(ex - 20, ey - 24, 40, 21);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey - 3);
      ctx.lineTo(ex + 20, ey - 3);
      ctx.stroke();
    }
  };

  drawEye(cx - eyeSpan, cy + 4);
  drawEye(cx + eyeSpan, cy + 4);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 8.5;
  const by = cy - 32;
  if (expression === 'tired' || expression === 'worried') {
    ctx.beginPath();
    ctx.moveTo(cx - eyeSpan - 18, by + 6);
    ctx.lineTo(cx - eyeSpan + 14, by - 5);
    ctx.moveTo(cx + eyeSpan - 14, by - 5);
    ctx.lineTo(cx + eyeSpan + 18, by + 6);
    ctx.stroke();
  } else if (expression === 'determined' || expression === 'angryGritted') {
    ctx.beginPath();
    ctx.moveTo(cx - eyeSpan - 18, by - 6);
    ctx.lineTo(cx - eyeSpan + 16, by + 6);
    ctx.moveTo(cx + eyeSpan - 16, by + 6);
    ctx.lineTo(cx + eyeSpan + 18, by - 6);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - eyeSpan - 16, by);
    ctx.lineTo(cx - eyeSpan + 15, by - 2);
    ctx.moveTo(cx + eyeSpan - 15, by - 2);
    ctx.lineTo(cx + eyeSpan + 16, by);
    ctx.stroke();
  }

  if (cfg.glasses) {
    ctx.strokeStyle = '#332B30';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx - eyeSpan, cy + 4, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeSpan, cy + 4, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - eyeSpan + 28, cy + 4);
    ctx.lineTo(cx + eyeSpan - 28, cy + 4);
    ctx.stroke();
  }

  if (cfg.mustache) {
    ctx.fillStyle = cfg.hairColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy + 36, 18, 9, -0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy + 36, 18, 9, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const my = cy + 48;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7.5;
  if (expression === 'surprised') {
    ctx.fillStyle = '#4A2426';
    ctx.beginPath();
    ctx.ellipse(cx, my, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'angryGritted') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cx - 24, my - 10, 48, 20, 7);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'tired' || expression === 'worried') {
    ctx.beginPath();
    ctx.arc(cx, my + 12, 13, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, my - 6, 16, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class ChibiFull3D {
  constructor(cfg = {}) {
    this.cfg = {
      name: cfg.name || 'chibi3d',
      height: cfg.height || 1.72,
      gender: cfg.gender || 'male',
      skinColor: cfg.skinColor || '#E5B48A',
      shirtColor: cfg.shirtColor || '#2F6A82',
      pantsColor: cfg.pantsColor || '#253345',
      hairColor: cfg.hairColor || '#2C211B',
      hatType: cfg.hatType || 'none',
      hatColor: cfg.hatColor || '#B5A89D',
      ciputColor: cfg.ciputColor || '#7D6F65',
      shoeColor: cfg.shoeColor || '#262830',
      buttons: cfg.buttons ?? true,
      glasses: cfg.glasses || false,
      mustache: cfg.mustache || false,
      ...cfg,
    };

    const seed = this.cfg.name.split('').reduce((a, ch) => a + ch.charCodeAt(0), 29);
    this._faceTexCache = new Map();
    this._currentExpr = 'warmSmile';

    this.mats = {
      face: new THREE.MeshStandardMaterial({
        map: this._getFaceTex('warmSmile'),
        roughness: 0.82,
        metalness: 0.0,
      }),
      skin: createPaintedMaterial('plaster', { color: this.cfg.skinColor, roughness: 0.82, bumpScale: 0.008, seed }),
      shirt: createPaintedMaterial('fabric', { color: this.cfg.shirtColor, roughness: 0.86, bumpScale: 0.015, seed: seed + 1 }),
      pants: createPaintedMaterial('fabric', { color: this.cfg.pantsColor, roughness: 0.88, bumpScale: 0.015, seed: seed + 2 }),
      hair: createPaintedMaterial('fabric', { color: this.cfg.hairColor, roughness: 0.78, bumpScale: 0.014, seed: seed + 3 }),
      hat: createPaintedMaterial('fabric', { color: this.cfg.hatColor, roughness: 0.85, bumpScale: 0.014, seed: seed + 4 }),
      ciput: createPaintedMaterial('fabric', { color: this.cfg.ciputColor, roughness: 0.86, bumpScale: 0.012, seed: seed + 5 }),
      shoe: createPaintedMaterial('paintedMetal', { color: this.cfg.shoeColor, chipped: false, roughness: 0.7, seed: seed + 6 }),
      button: new THREE.MeshStandardMaterial({ color: '#F2EAE0', roughness: 0.55 }),
      hardHat: createPaintedMaterial('paintedMetal', { color: '#F4C135', chipped: false, roughness: 0.5, seed: 551 }),
      gradCap: createPaintedMaterial('fabric', { color: '#1E2438', roughness: 0.8, seed: 552 }),
    };

    this.group = new THREE.Group();
    this.rig = new THREE.Group();
    this.baseScale = this.cfg.height / 1.72;
    this.rig.scale.setScalar(this.baseScale);
    this.group.add(this.rig);

    this._buildSkeleton();
    this._buildEmotes();

    this.handL = new THREE.Object3D();
    this.handR = new THREE.Object3D();
    this.handMeshL.add(this.handL);
    this.handMeshR.add(this.handR);

    this.setPose({});
  }

  _getFaceTex(expr) {
    if (!this._faceTexCache.has(expr)) {
      this._faceTexCache.set(expr, makeChibiFaceTexture(this.cfg, expr));
    }
    return this._faceTexCache.get(expr);
  }

  _buildSkeleton() {
    const isFemale = this.cfg.gender === 'female';

    this.pelvis = new THREE.Group();
    this.pelvis.position.set(0, 0.36, 0);
    this.rig.add(this.pelvis);

    const makeLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.135, -0.02, 0);
      this.pelvis.add(hip);

      if (!isFemale) {
        const legGeo = new THREE.CapsuleGeometry(0.086, 0.16, 5, 10);
        legGeo.translate(0, -0.1, 0);
        hip.add(makePart(legGeo, this.mats.pants, 0.018));
      }

      const sGeo = new THREE.SphereGeometry(0.142, 14, 10);
      sGeo.scale(0.95, 0.55, 1.35);
      const shoe = makePart(sGeo, this.mats.shoe, 0.018);
      shoe.position.set(0, -0.265, 0.04);
      hip.add(shoe);

      return hip;
    };

    this.legL = makeLeg(-1);
    this.legR = makeLeg(1);

    this.spine = new THREE.Group();
    this.spine.position.set(0, 0, 0);
    this.pelvis.add(this.spine);

    if (isFemale) {
      const gamisPts = [
        new THREE.Vector2(0.01, -0.25),
        new THREE.Vector2(0.31, -0.24),
        new THREE.Vector2(0.28, 0.0),
        new THREE.Vector2(0.23, 0.18),
        new THREE.Vector2(0.22, 0.36),
        new THREE.Vector2(0.16, 0.48),
        new THREE.Vector2(0.01, 0.5),
      ];
      const gamisGeo = new THREE.LatheGeometry(gamisPts, 20);
      gamisGeo.scale(1.0, 1.0, 0.84);
      this.gamisMesh = makePart(gamisGeo, this.mats.shirt, 0.021);
      this.spine.add(this.gamisMesh);

      const waist = new THREE.Mesh(
        new THREE.TorusGeometry(0.232, 0.012, 6, 20),
        new THREE.MeshBasicMaterial({ color: 0x181519 })
      );
      waist.rotation.x = Math.PI * 0.5;
      waist.scale.set(1.0, 0.84, 1.0);
      waist.position.y = 0.14;
      this.spine.add(waist);

      if (this.cfg.buttons) {
        for (let i = 0; i < 4; i++) {
          const btn = makePart(new THREE.SphereGeometry(0.024, 8, 8), this.mats.button, 0.008);
          btn.scale.set(1, 1, 0.6);
          btn.position.set(0, 0.35 - i * 0.068, 0.195 + i * 0.006);
          this.spine.add(btn);
        }
      }
    } else {
      const tunicPts = [
        new THREE.Vector2(0.01, -0.03),
        new THREE.Vector2(0.285, -0.02),
        new THREE.Vector2(0.255, 0.18),
        new THREE.Vector2(0.225, 0.38),
        new THREE.Vector2(0.165, 0.49),
        new THREE.Vector2(0.01, 0.51),
      ];
      const tunicGeo = new THREE.LatheGeometry(tunicPts, 20);
      tunicGeo.scale(1.0, 1.0, 0.84);
      this.spine.add(makePart(tunicGeo, this.mats.shirt, 0.021));

      const collar = makePart(new THREE.CylinderGeometry(0.115, 0.13, 0.075, 14), this.mats.shirt, 0.015);
      collar.position.set(0, 0.51, 0);
      this.spine.add(collar);

      if (this.cfg.buttons) {
        for (let i = 0; i < 3; i++) {
          const btn = makePart(new THREE.SphereGeometry(0.022, 8, 8), this.mats.button, 0.007);
          btn.scale.set(1, 1, 0.6);
          btn.position.set(0, 0.38 - i * 0.082, 0.198 + i * 0.008);
          this.spine.add(btn);
        }
      }
    }

    const makeArm = (side) => {
      const sh = new THREE.Group();
      sh.position.set(side * 0.24, 0.4, 0.02);

      const sleeveGeo = new THREE.CapsuleGeometry(0.072, 0.22, 5, 10);
      sleeveGeo.translate(0, -0.14, 0);
      sh.add(makePart(sleeveGeo, this.mats.shirt, 0.019));

      const hand = makePart(new THREE.SphereGeometry(0.076, 12, 10), this.mats.skin, 0.018);
      hand.position.set(0, -0.29, 0.015);
      sh.add(hand);

      this.spine.add(sh);
      return { sh, hand };
    };

    const aL = makeArm(-1);
    const aR = makeArm(1);
    this.armL = aL.sh;
    this.armR = aR.sh;
    this.handMeshL = aL.hand;
    this.handMeshR = aR.hand;

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.83, 0);
    this.spine.add(this.headGroup);

    const headR = this.cfg.hatType === 'hijab' ? 0.305 : 0.345;
    const headGeo = new THREE.SphereGeometry(headR, 24, 18);
    headGeo.scale(1.08, 0.96, 1.0);
    this.headMesh = makePart(headGeo, this.mats.face, 0.023);
    this.headMesh.rotation.y = -Math.PI * 0.5;
    this.headGroup.add(this.headMesh);

    if (this.cfg.hatType !== 'hijab') {
      for (const side of [-1, 1]) {
        const ear = makePart(new THREE.SphereGeometry(0.072, 10, 8), this.mats.skin, 0.017);
        ear.scale.set(0.65, 1.0, 0.8);
        ear.position.set(side * (headR * 1.06), -0.02, -0.02);
        this.headGroup.add(ear);
      }
    }

    if (this.cfg.hatType === 'hijab') {
      const ciputGeo = new THREE.SphereGeometry(headR * 1.04, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.44);
      ciputGeo.scale(1.08, 0.97, 1.01);
      const ciput = makePart(ciputGeo, this.mats.ciput, 0.015);
      ciput.position.set(0, 0.025, -0.015);
      ciput.rotation.x = -0.22;
      this.headGroup.add(ciput);

      const rawHijab = new THREE.SplineCurve([
        new THREE.Vector2(0.008, -0.43),
        new THREE.Vector2(0.24, -0.415),
        new THREE.Vector2(0.355, -0.34),
        new THREE.Vector2(0.375, -0.18),
        new THREE.Vector2(0.388, 0.02),
        new THREE.Vector2(0.365, 0.19),
        new THREE.Vector2(0.285, 0.315),
        new THREE.Vector2(0.155, 0.38),
        new THREE.Vector2(0.008, 0.398),
      ]);
      const hijabPts = rawHijab.getPoints(24);
      const hijabGeo = new THREE.LatheGeometry(hijabPts, 28);
      hijabGeo.scale(1.06, 1.0, 0.96);
      const hp = hijabGeo.attributes.position;
      for (let i = 0; i < hp.count; i++) {
        const vx = hp.getX(i);
        const vy = hp.getY(i);
        const vz = hp.getZ(i);
        if (vz > 0.04 && vy > -0.25 && vy < 0.27) {
          const d = Math.hypot(vx / 0.31, (vy - 0.015) / 0.265);
          if (d < 1.05) {
            hp.setZ(i, vz - (1 - d / 1.05) * 0.33);
          }
        }
      }
      hijabGeo.computeVertexNormals();
      const hijabMesh = makePart(hijabGeo, this.mats.hat, 0.022);
      hijabMesh.position.set(0, 0.0, -0.02);
      this.headGroup.add(hijabMesh);

      const foldCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.18, -0.29, 0.335),
        new THREE.Vector3(0.0, -0.34, 0.36),
        new THREE.Vector3(0.18, -0.29, 0.335)
      );
      this.headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(foldCurve, 10, 0.011, 6, false), this.mats.ciput));
    } else if (this.cfg.hatType === 'peci') {
      const bHair = makePart(
        new THREE.SphereGeometry(headR * 1.03, 16, 10, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.45),
        this.mats.hair,
        0.015
      );
      bHair.scale.set(1.08, 0.96, 1.0);
      bHair.rotation.y = Math.PI;
      this.headGroup.add(bHair);

      const peciPts = [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.355, 0.01),
        new THREE.Vector2(0.35, 0.19),
        new THREE.Vector2(0.31, 0.26),
        new THREE.Vector2(0.01, 0.275),
      ];
      const peciGeo = new THREE.LatheGeometry(peciPts, 22);
      peciGeo.scale(1.06, 1.0, 1.0);
      const peci = makePart(peciGeo, this.mats.hat, 0.021);
      peci.position.set(0, 0.12, -0.01);
      this.headGroup.add(peci);
    } else {
      const hairGeo = new THREE.SphereGeometry(headR * 1.055, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56);
      hairGeo.scale(1.08, 0.98, 1.02);
      const hair = makePart(hairGeo, this.mats.hair, 0.021);
      hair.position.set(0, 0.025, -0.02);
      hair.rotation.x = -0.28;
      this.headGroup.add(hair);

      const bangsGeo = new THREE.SphereGeometry(0.16, 12, 8);
      bangsGeo.scale(1.65, 0.55, 0.95);
      const bangs = makePart(bangsGeo, this.mats.hair, 0.017);
      bangs.position.set(0.02, 0.26, 0.19);
      bangs.rotation.set(0.28, 0, -0.1);
      this.headGroup.add(bangs);
    }

    this.hardHatMesh = new THREE.Group();
    const hhDome = makePart(new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), this.mats.hardHat, 0.018);
    const hhBrim = makePart(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 18), this.mats.hardHat, 0.015);
    hhBrim.position.y = 0.01;
    this.hardHatMesh.add(hhDome, hhBrim);
    this.hardHatMesh.position.set(0, 0.16, 0);
    this.hardHatMesh.visible = false;
    this.headGroup.add(this.hardHatMesh);

    this.gradCapMesh = new THREE.Group();
    const gcTop = makePart(new THREE.BoxGeometry(0.58, 0.036, 0.58), this.mats.gradCap, 0.014);
    gcTop.rotation.y = Math.PI * 0.25;
    gcTop.position.y = 0.36;
    const gcBase = makePart(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 16), this.mats.gradCap, 0.014);
    gcBase.position.y = 0.28;
    this.gradCapMesh.add(gcTop, gcBase);
    this.gradCapMesh.visible = false;
    this.headGroup.add(this.gradCapMesh);
  }

  _buildEmotes() {
    this.emoteGroup = new THREE.Group();
    this.headGroup.add(this.emoteGroup);

    const hs = new THREE.Shape();
    hs.moveTo(0, 0);
    hs.bezierCurveTo(-0.09, 0.09, -0.1, 0.18, 0, 0.13);
    hs.bezierCurveTo(0.1, 0.18, 0.09, 0.09, 0, 0);
    const hGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 });
    hGeo.center();
    this.emoteHeart = makePart(
      hGeo,
      new THREE.MeshStandardMaterial({ color: '#FF6284', emissive: new THREE.Color('#FF446A'), emissiveIntensity: 0.35, roughness: 0.35 }),
      0.013
    );
    this.emoteHeart.position.set(0.42, 0.34, 0.08);
    this.emoteHeart.visible = false;
    this.emoteGroup.add(this.emoteHeart);

    const sweatGeo = new THREE.ConeGeometry(0.05, 0.13, 8);
    sweatGeo.translate(0, 0.03, 0);
    this.emoteSweat = makePart(
      sweatGeo,
      new THREE.MeshStandardMaterial({ color: '#6BD8FF', emissive: new THREE.Color('#38BDF8'), emissiveIntensity: 0.35, roughness: 0.3 }),
      0.011
    );
    this.emoteSweat.position.set(0.36, 0.18, 0.18);
    this.emoteSweat.rotation.z = -0.25;
    this.emoteSweat.visible = false;
    this.emoteGroup.add(this.emoteSweat);

    this.emoteStorm = new THREE.Group();
    const cloudMat = createPaintedMaterial('plaster', { color: '#4B5672', seed: 610 });
    const c1 = makePart(new THREE.SphereGeometry(0.1, 10, 8), cloudMat, 0.013);
    const c2 = makePart(new THREE.SphereGeometry(0.08, 8, 8), cloudMat, 0.013);
    c2.position.set(-0.09, -0.015, 0);
    const c3 = makePart(new THREE.SphereGeometry(0.08, 8, 8), cloudMat, 0.013);
    c3.position.set(0.09, -0.015, 0);
    const bolt = makePart(
      new THREE.ConeGeometry(0.036, 0.14, 4),
      new THREE.MeshStandardMaterial({ color: '#FFD84D', emissive: new THREE.Color('#FFC42E'), emissiveIntensity: 1.4 }),
      0.009
    );
    bolt.rotation.z = Math.PI;
    bolt.position.set(0, -0.12, 0.03);
    this.emoteStorm.add(c1, c2, c3, bolt);
    this.emoteStorm.position.set(0, 0.56, 0.05);
    this.emoteStorm.visible = false;
    this.emoteGroup.add(this.emoteStorm);

    this.emoteMask = new THREE.Group();
    const stick = makePart(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), createPaintedMaterial('woodPlank', { color: '#7D5132', seed: 620 }), 0.007);
    stick.position.set(0, -0.32, 0);

    const mc = document.createElement('canvas');
    mc.width = 256;
    mc.height = 256;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = '#FFFDF8';
    mctx.fillRect(0, 0, 256, 256);
    mctx.strokeStyle = '#181418';
    mctx.lineWidth = 14;
    mctx.lineCap = 'round';
    mctx.beginPath();
    mctx.arc(84, 112, 22, Math.PI * 1.15, Math.PI * 1.85);
    mctx.stroke();
    mctx.beginPath();
    mctx.arc(172, 112, 22, Math.PI * 1.15, Math.PI * 1.85);
    mctx.stroke();
    mctx.beginPath();
    mctx.arc(128, 136, 42, 0.14 * Math.PI, 0.86 * Math.PI);
    mctx.stroke();
    const maskTex = new THREE.CanvasTexture(mc);
    maskTex.colorSpace = THREE.SRGBColorSpace;

    const maskDisk = makePart(
      new THREE.CylinderGeometry(0.24, 0.24, 0.028, 20),
      new THREE.MeshStandardMaterial({ map: maskTex, roughness: 0.78 }),
      0.013
    );
    maskDisk.rotation.x = Math.PI * 0.5;
    this.emoteMask.add(stick, maskDisk);
    this.emoteMask.position.set(0, 0, 0.38);
    this.emoteMask.visible = false;
    this.emoteGroup.add(this.emoteMask);
  }

  _poseArm(arm, side, target) {
    const [tx, ty] = target;
    if (Math.abs(tx) < 0.28 && ty < 0.18 && ty > -0.22) {
      arm.rotation.set(-0.68, 0, -side * 0.55);
      return;
    }
    if (Math.abs(tx) < 0.32 && ty <= -0.22) {
      arm.rotation.set(-1.35, 0, side * 0.65);
      return;
    }
    if (ty < -0.25) {
      const waveSwing = (tx - side * 0.62) * 0.9;
      arm.rotation.set(-0.22, 0, side * (2.3 + waveSwing));
      return;
    }
    if (Math.abs(tx) > 0.56 && ty <= 0.3) {
      arm.rotation.set(-0.42, 0, side * 0.65);
      return;
    }
    const swing = (tx - side * 0.45) * 1.1;
    arm.rotation.set(-0.15 + swing * 0.85, 0, side * 0.32);
  }

  setPose(pose = {}) {
    const exprMap = {
      happyArc: 'happy',
      happy: 'happy',
      warmSmile: 'warmSmile',
      neutral: 'warmSmile',
      tired: 'tired',
      deadpan: 'tired',
      worried: 'worried',
      hurt: 'worried',
      determined: 'determined',
      angryGritted: 'angryGritted',
      surprised: 'surprised',
      shocked: 'surprised',
    };
    const expr = exprMap[pose.expression] || 'warmSmile';
    if (expr !== this._currentExpr) {
      this._currentExpr = expr;
      this.mats.face.map = this._getFaceTex(expr);
      this.mats.face.needsUpdate = true;
    }

    const facing = pose.facing || 'front';
    const lookX = pose.lookX ?? 0;
    const lookY = pose.lookY ?? 0;
    const slouch = pose.slouch ?? 0;
    const bodyTilt = pose.bodyTilt ?? 0;
    const headTilt = pose.headTilt ?? 0;
    const armL = pose.armL || [-0.45, 0.45];
    const armR = pose.armR || [0.45, 0.45];
    const legL = pose.legL || [-0.2, 0.95];
    const legR = pose.legR || [0.2, 0.95];

    const targetYaw =
      facing === 'sideR' ? 0.88 :
      facing === 'sideL' ? -0.88 :
      facing === 'back' ? Math.PI :
      lookX * 0.42;
    this.rig.rotation.y = targetYaw;

    let pitch = 0;
    if (expr === 'tired' || expr === 'worried') pitch = 0.18 + slouch * 0.14;
    else if (expr === 'happy' || expr === 'warmSmile') pitch = -0.04;

    this.spine.rotation.z = -bodyTilt;
    this.spine.rotation.x = slouch * 0.22;
    this.headGroup.rotation.y = facing === 'front' ? lookX * 0.25 : 0;
    this.headGroup.rotation.x = pitch + lookY * 0.25;
    this.headGroup.rotation.z = -headTilt;

    this._poseArm(this.armL, -1, armL);
    this._poseArm(this.armR, 1, armR);

    const swingL = (legL[0] + 0.2) * 1.5;
    const swingR = (legR[0] - 0.2) * 1.5;
    this.legL.rotation.x = -swingL * 0.95;
    this.legR.rotation.x = -swingR * 0.95;
    if (this.gamisMesh) this.gamisMesh.rotation.x = (swingL - swingR) * 0.06;

    this.hardHatMesh.visible = !!pose.hardHat;
    this.gradCapMesh.visible = !!pose.gradCap;

    const emote = pose.emote || null;
    this.emoteHeart.visible = emote === 'heart';
    this.emoteSweat.visible = emote === 'sweat';
    this.emoteStorm.visible = emote === 'storm';
    this.emoteMask.visible = emote === 'maskHold';
    if (emote === 'maskHold') {
      const mo = pose.maskOffset ?? 0;
      this.emoteMask.position.set(mo * 0.32, -mo * 0.36, 0.38 + mo * 0.06);
      this.emoteMask.rotation.z = -mo * 0.45;
      this.emoteMask.rotation.x = mo * 0.2;
    }

    const sx = pose.squashX ?? 1;
    const sy = pose.squashY ?? 1;
    this.rig.scale.set(this.baseScale * sx, this.baseScale * sy, this.baseScale * sx);
  }
}

export function walkPose(t, speed = 5.5, expression = 'warmSmile', extra = {}) {
  const s = Math.sin(t * speed);
  return {
    expression,
    armL: [-0.45 + s * 0.28, 0.46],
    armR: [0.45 - s * 0.28, 0.46],
    legL: [-0.2 - s * 0.35, 0.95],
    legR: [0.2 + s * 0.35, 0.95],
    bodyTilt: Math.sin(t * speed * 2) * 0.03,
    ...extra,
  };
}

export function wavePose(t, side = 'R', expression = 'happy', extra = {}) {
  const w = Math.sin(t * 8.5) * 0.16;
  return {
    expression,
    armL: side === 'L' ? [-0.62 + w, -0.52] : [-0.45, 0.46],
    armR: side === 'R' ? [0.62 + w, -0.52] : [0.45, 0.46],
    bodyTilt: Math.sin(t * 3.0) * 0.025,
    ...extra,
  };
}
