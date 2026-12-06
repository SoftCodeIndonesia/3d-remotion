import * as THREE from 'three';

/**
 * LOCKED CHARACTER IDENTITY TEMPLATES (Chibi Paper-Sticker Default)
 * Preserves identical chibi proportions, glossy sparkle eyes, coral blush cheeks,
 * hair/hijab silhouette, glasses/mustache, and white die-cut sticker border across EVERY video.
 */
export const CHARACTER_TEMPLATES = {
  suami: {
    name: 'suami',
    gender: 'male',
    height: 1.86,
    skinColor: '#E5B48A',
    skinShade: '#C99368',
    hairColor: '#2C211B',
    hatType: 'none',
    buttons: true,
    defaultCostume: 'kokoSlate',
  },
  istri: {
    name: 'istri',
    gender: 'female',
    height: 1.76,
    skinColor: '#E8BC94',
    skinShade: '#CE9B70',
    hatType: 'hijab',
    buttons: true,
    defaultCostume: 'gamisMarun',
  },
  ayah: {
    name: 'ayah',
    gender: 'male',
    height: 1.8,
    skinColor: '#DFB086',
    skinShade: '#C48F64',
    hairColor: '#B5BBC4',
    hatType: 'peci',
    hatColor: '#23262E',
    hatShade: '#14161B',
    mustache: true,
    buttons: true,
    defaultCostume: 'kokoZaitun',
  },
  ibu: {
    name: 'ibu',
    gender: 'female',
    height: 1.72,
    skinColor: '#E4B78E',
    skinShade: '#C8966C',
    hatType: 'hijab',
    glasses: true,
    buttons: true,
    defaultCostume: 'gamisSage',
  },
  teman1: {
    name: 'teman1',
    gender: 'male',
    height: 1.84,
    skinColor: '#D49E72',
    skinShade: '#B47C52',
    hairColor: '#241B17',
    hatType: 'none',
    buttons: true,
    defaultCostume: 'kasual',
  },
  teman2: {
    name: 'teman2',
    gender: 'male',
    height: 1.82,
    skinColor: '#DCAA7E',
    skinShade: '#BC875B',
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
    skinShade: '#CF9B70',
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
    skinShade: '#D09E74',
    hatType: 'hijab',
    buttons: true,
    defaultCostume: 'gamisDustyPink',
  },
};

/**
 * SWAPPABLE COSTUME PRESETS (Matching exact keys with chibiFull3d.js!)
 */
export const COSTUME_PRESETS = {
  // Male costumes
  kokoSlate:    { shirtColor: '#2F6A82', shirtShade: '#1E4A5C', shirtStripe: null,      pantsColor: '#253345', shoeColor: '#272930', buttons: true },
  kokoZaitun:   { shirtColor: '#5C6C5A', shirtShade: '#404E3E', shirtStripe: null,      pantsColor: '#2A2F38', shoeColor: '#272930', buttons: true },
  kokoPutih:    { shirtColor: '#ECE7DC', shirtShade: '#CFC8BA', shirtStripe: null,      pantsColor: '#2B303A', shoeColor: '#252220', buttons: true },
  kantor:       { shirtColor: '#DCE8F5', shirtShade: '#B6C9DE', shirtStripe: null,      pantsColor: '#262D3B', shoeColor: '#2B221E', buttons: true },
  kasual:       { shirtColor: '#B2763B', shirtShade: '#875627', shirtStripe: null,      pantsColor: '#2E3440', shoeColor: '#282A30', buttons: true },
  olahraga:     { shirtColor: '#487A5C', shirtShade: '#2F5740', shirtStripe: '#EBF5DF', pantsColor: '#232B36', shoeColor: '#262930', buttons: false },
  dokter:       { shirtColor: '#F2F5F8', shirtShade: '#D3DCE6', shirtStripe: null,      pantsColor: '#33465E', shoeColor: '#252830', buttons: true },
  proyek:       { shirtColor: '#D67B2E', shirtShade: '#A65A1C', shirtStripe: '#FFF08A', pantsColor: '#2C313B', shoeColor: '#3A2A20', buttons: true },
  anakMustard:  { shirtColor: '#D69A3A', shirtShade: '#AC7624', shirtStripe: '#FFF2B8', pantsColor: '#2E4361', shoeColor: '#272930', buttons: false },

  // Female modest hijab costumes
  gamisMarun:     { shirtColor: '#693B48', shirtShade: '#4B2832', hatColor: '#B5A89D', hatShade: '#94867B', ciputColor: '#7D6F65', shoeColor: '#272930', buttons: true },
  gamisSage:      { shirtColor: '#566E70', shirtShade: '#3C5153', hatColor: '#D4C9BC', hatShade: '#B4A799', ciputColor: '#94897D', shoeColor: '#272930', buttons: true },
  gamisNavy:      { shirtColor: '#2F405C', shirtShade: '#1F2C42', hatColor: '#C8CDD6', hatShade: '#A6ADB9', ciputColor: '#858C99', shoeColor: '#23262E', buttons: true },
  gamisCoksu:     { shirtColor: '#8C6851', shirtShade: '#694B38', hatColor: '#E4D8C7', hatShade: '#C4B5A0', ciputColor: '#A69581', shoeColor: '#2E2520', buttons: true },
  gamisDustyPink: { shirtColor: '#B06470', shirtShade: '#884853', hatColor: '#DFD4C8', hatShade: '#BEB2A4', ciputColor: '#9E9286', shoeColor: '#272930', buttons: true },
  kasualRumah:    { shirtColor: '#A86D49', shirtShade: '#825032', hatColor: '#C4B6A6', hatShade: '#A39585', ciputColor: '#8B7D6E', shoeColor: '#2A2524', buttons: true },
};

/**
 * Factory helper: Creates a consistent Chibi Paper-Sticker cast member wearing any costume preset.
 * Example:
 *   const suami = createCastMember('suami', 'kantor');
 *   const istri = createCastMember('istri', 'gamisSage');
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

  return new ChibiStickerCharacter({
    ...base,
    ...defaultPreset,
    ...chosenPreset,
    ...overrides,
  });
}

/**
 * ChibiStickerCharacter — Paper-Mario / Die-Cut White-Bordered Chibi Sticker in 3D World Space.
 */
export class ChibiStickerCharacter {
  constructor(config = {}) {
    this.config = {
      name: config.name || 'chibi',
      height: config.height || 1.78,
      gender: config.gender || 'male',
      skinColor: config.skinColor || '#E5B48A',
      skinShade: config.skinShade || '#C99368',
      shirtColor: config.shirtColor || '#2F6A82',
      shirtShade: config.shirtShade || '#1E4A5C',
      shirtStripe: config.shirtStripe || null,
      pantsColor: config.pantsColor || '#253345',
      hairColor: config.hairColor || '#2C211B',
      hatType: config.hatType || 'none',
      hatColor: config.hatColor || '#1D7C8F',
      hatShade: config.hatShade || '#125563',
      ciputColor: config.ciputColor || '#7D6F65',
      shoeColor: config.shoeColor || '#272930',
      buttons: config.buttons ?? false,
      glasses: config.glasses || false,
      mustache: config.mustache || false,
      // 2.5D Cardboard Standee depth (backward-compatible default; set thickness: 0 for flat plane)
      thickness: config.thickness ?? 0.055,
      edgeLayers: config.edgeLayers ?? 6,
      edgeColor: config.edgeColor || '#EAE3D6',
      ...config,
    };

    this.widthPx = 640;
    this.heightPx = 860;

    this.artCanvas = document.createElement('canvas');
    this.artCanvas.width = this.widthPx;
    this.artCanvas.height = this.heightPx;
    this.artCtx = this.artCanvas.getContext('2d');

    this.silCanvas = document.createElement('canvas');
    this.silCanvas.width = this.widthPx;
    this.silCanvas.height = this.heightPx;
    this.silCtx = this.silCanvas.getContext('2d');

    this.canvas = document.createElement('canvas');
    this.canvas.width = this.widthPx;
    this.canvas.height = this.heightPx;
    this.ctx = this.canvas.getContext('2d');

    // Dedicated cardboard-edge silhouette canvas for 2.5D thickness layers
    this.edgeCanvas = document.createElement('canvas');
    this.edgeCanvas.width = this.widthPx;
    this.edgeCanvas.height = this.heightPx;
    this.edgeCtx = this.edgeCanvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;

    this.edgeTexture = new THREE.CanvasTexture(this.edgeCanvas);
    this.edgeTexture.colorSpace = THREE.SRGBColorSpace;
    this.edgeTexture.anisotropy = 2;

    const aspect = this.widthPx / this.heightPx;
    const h = this.config.height;
    const w = h * aspect;

    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, h * 0.5, 0);

    this.material = new THREE.MeshStandardMaterial({
      map: this.texture,
      alphaTest: 0.45,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.88,
      metalness: 0.0,
    });

    this.edgeMaterial = new THREE.MeshStandardMaterial({
      map: this.edgeTexture,
      alphaTest: 0.45,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.94,
      metalness: 0.0,
    });

    this.depthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.45,
    });

    // Container for front face + 2.5D cardboard stack + back face (keeps this.mesh API intact)
    this.standeeGroup = new THREE.Group();

    const halfT = this.config.thickness > 0 ? this.config.thickness * 0.5 : 0;

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.position.z = halfT;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false; // Receives smooth 3D scene lighting without self-shadow acne
    this.mesh.customDepthMaterial = this.depthMaterial;
    this.standeeGroup.add(this.mesh);

    this.edgeMeshes = [];
    if (this.config.thickness > 0 && this.config.edgeLayers > 0) {
      const count = this.config.edgeLayers;
      for (let i = 1; i <= count; i++) {
        const frac = i / (count + 1);
        const z = halfT - frac * this.config.thickness;
        const layer = new THREE.Mesh(geo, this.edgeMaterial);
        layer.position.z = z;
        layer.castShadow = false;
        layer.receiveShadow = false;
        this.standeeGroup.add(layer);
        this.edgeMeshes.push(layer);
      }

      // Back face cap so viewing from behind shows solid matte standee surface
      this.backMesh = new THREE.Mesh(geo, this.material);
      this.backMesh.position.z = -halfT;
      this.backMesh.castShadow = true;
      this.backMesh.receiveShadow = false;
      this.backMesh.customDepthMaterial = this.depthMaterial;
      this.standeeGroup.add(this.backMesh);
    }

    this.group = new THREE.Group();
    this.group.add(this.standeeGroup);

    this.handL = new THREE.Object3D();
    this.handR = new THREE.Object3D();
    this.group.add(this.handL, this.handR);

    this._lastKey = '';
    this._lastPose = {};
    this.setPose({});
  }

  /**
   * Automatically picks 'front' | 'threeQuarterL/R' | 'sideL/R' | 'back'
   * based on the angle between the character's logical facing (worldYaw) and the camera,
   * while optionally keeping the 2.5D standee subtly oriented toward the camera so it never turns razor-thin.
   */
  updateViewFromCamera(camera, pose = null, opts = {}) {
    const worldPos = new THREE.Vector3();
    this.group.getWorldPosition(worldPos);
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);

    const dx = camPos.x - worldPos.x;
    const dz = camPos.z - worldPos.z;
    const angleToCam = Math.atan2(dx, dz);

    // Logical facing of the character (defaults to group.rotation.y)
    const charYaw = opts.worldYaw ?? this.group.rotation.y;
    let rel = angleToCam - charYaw;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;

    const absRel = Math.abs(rel);
    let facing = 'front';
    if (absRel < 0.36) {
      facing = 'front';
    } else if (absRel < 1.15) {
      facing = rel > 0 ? 'threeQuarterR' : 'threeQuarterL';
    } else if (absRel < 2.18) {
      facing = rel > 0 ? 'sideR' : 'sideL';
    } else {
      facing = 'back';
    }

    // Optional billboard standee orientation (keeps 2.5D card facing camera with slight parallax)
    if (opts.billboard !== false) {
      const parallax = opts.parallax ?? 0.22;
      this.standeeGroup.rotation.y = rel * (1 - parallax);
    }

    const basePose = pose || this._lastPose || {};
    this.setPose({ ...basePose, facing });
    return facing;
  }

  setPose(pose = {}) {
    this._lastPose = pose;
    const exprMap = {
      happyArc: 'happy',
      happy: 'happy',
      warmSmile: 'warmSmile',
      neutral: 'warmSmile',
      tired: 'tired',
      deadpan: 'tired',
      worried: 'worried',
      hurt: 'worried',
      sad: 'sad',
      crying: 'crying',
      cry: 'crying',
      smirk: 'smirk',
      determined: 'determined',
      angryGritted: 'angryGritted',
      surprised: 'surprised',
      shocked: 'surprised',
    };
    const expression = exprMap[pose.expression] || 'warmSmile';

    let facing = pose.facing || 'front';
    if (facing === 'front' && !pose.strictFront) {
      if ((pose.lookX ?? 0) > 0.2) facing = 'threeQuarterR';
      else if ((pose.lookX ?? 0) < -0.2) facing = 'threeQuarterL';
      else facing = 'front';
    }

    let armAction = pose.armAction || null;
    if (!armAction) {
      const aL = pose.armL || [-0.45, 0.45];
      const aR = pose.armR || [0.45, 0.45];
      if (aL[1] < -0.35 || aR[1] < -0.35) armAction = 'wave';
      else if (Math.abs(aL[0]) < 0.3 && aL[1] <= -0.2 && Math.abs(aR[0]) < 0.3 && aR[1] <= -0.2) armAction = 'stressHead';
      else if ((Math.abs(aR[0]) < 0.25 && aR[1] < 0.15) || (Math.abs(aL[0]) < 0.25 && aL[1] < 0.15)) armAction = 'holdHeart';
      else if (Math.abs(aL[0]) > 0.6 || Math.abs(aR[0]) > 0.6) armAction = 'holdForward';
      else armAction = 'relaxed';
    }

    let walkPhase = pose.walkPhase;
    if (walkPhase === undefined) {
      const legOffset = pose.legL ? pose.legL[0] + 0.2 : 0;
      walkPhase = legOffset * 3.8;
    }

    const q = (v) => Math.round(v * 20) / 20;
    const state = {
      expression,
      facing,
      armAction,
      emote: pose.emote || null,
      maskOffset: q(pose.maskOffset ?? 0),
      walkPhase: q(walkPhase),
      tilt: q((pose.bodyTilt ?? 0) + (pose.slouch ?? 0) * 0.06),
      hardHat: !!pose.hardHat,
      gradCap: !!pose.gradCap,
    };

    const sx = pose.squashX ?? 1;
    const sy = pose.squashY ?? 1;
    this.standeeGroup.scale.set(sx, sy, 1);

    const key = JSON.stringify(state);
    if (key === this._lastKey) return;
    this._lastKey = key;

    if (state.facing === 'back') {
      this._drawBackArt(state);
    } else if (state.facing === 'sideL' || state.facing === 'sideR') {
      this._drawSideArt(state);
    } else {
      this._drawArt(state);
    }
    this._composeWhiteStickerBorder(18);
    this.texture.needsUpdate = true;
    this.edgeTexture.needsUpdate = true;
  }

  _composeWhiteStickerBorder(radius = 18) {
    const ctx = this.ctx;
    const sctx = this.silCtx;
    const ectx = this.edgeCtx;
    const W = this.widthPx;
    const H = this.heightPx;
    ctx.clearRect(0, 0, W, H);
    sctx.clearRect(0, 0, W, H);
    ectx.clearRect(0, 0, W, H);

    sctx.globalCompositeOperation = 'source-over';
    sctx.drawImage(this.artCanvas, 0, 0);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, W, H);

    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      ctx.drawImage(this.silCanvas, Math.cos(a) * radius, Math.sin(a) * radius);
    }
    const innerR = radius * 0.52;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.drawImage(this.silCanvas, Math.cos(a) * innerR, Math.sin(a) * innerR);
    }
    ctx.drawImage(this.silCanvas, 0, 0);

    // Paint solid cardboard-colored silhouette onto edgeCanvas before drawing front art
    ectx.globalCompositeOperation = 'source-over';
    ectx.drawImage(this.canvas, 0, 0);
    ectx.globalCompositeOperation = 'source-in';
    ectx.fillStyle = this.config.edgeColor;
    ectx.fillRect(0, 0, W, H);

    ctx.drawImage(this.artCanvas, 0, 0);
  }

  _drawArt(s) {
    const ctx = this.artCtx;
    const W = this.widthPx;
    const H = this.heightPx;
    ctx.clearRect(0, 0, W, H);

    const ink = '#1B181C';
    const lw = 11;
    const isFemale = this.config.gender === 'female';
    const dir = s.facing === 'threeQuarterL' ? -1 : 1;
    const isFront = s.facing === 'front';
    const cx = W * 0.5;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.translate(cx, 780);
    ctx.rotate(s.tilt);
    ctx.translate(-cx, -780);

    const footY = 768;
    const hipY = 626;
    const torsoTopY = 440;
    const headY = 292;
    const headRX = 136;
    const headRY = 122;

    const stride = Math.sin(s.walkPhase) * 24;

    const drawShoe = (sx, sy, scaleX = 1) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(scaleX, 1);
      ctx.fillStyle = this.config.shoeColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(8 * dir, 0, 62, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.ellipse(4 * dir, -10, 38, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(8 * dir, 0, 62, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawLeg = (hipX, footX, shade = false) => {
      ctx.fillStyle = shade ? this.config.shirtShade : this.config.pantsColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(hipX - 28, hipY - 10);
      ctx.quadraticCurveTo(hipX - 20 + dir * 18, (hipY + footY) * 0.5, footX - 24, footY - 12);
      ctx.lineTo(footX + 24, footY - 12);
      ctx.quadraticCurveTo(hipX + 24 + dir * 18, (hipY + footY) * 0.5, hipX + 28, hipY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    if (!isFemale) {
      drawShoe(cx + 34 * dir - stride, footY - 8, 0.94);
      drawLeg(cx + 30 * dir, cx + 32 * dir - stride, true);
      drawShoe(cx - 26 * dir + stride, footY, 1.0);
      drawLeg(cx - 26 * dir, cx - 26 * dir + stride, false);
    } else {
      drawShoe(cx + 34 * dir - stride * 0.5, footY - 4, 0.88);
      drawShoe(cx - 32 * dir + stride * 0.5, footY, 0.92);
    }

    const drawArm = (shX, shY, handX, handY, isBack = false) => {
      const mx = (shX + handX) * 0.5 - dir * (isBack ? -12 : 16);
      const my = (shY + handY) * 0.5 + 16;

      ctx.lineCap = 'round';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 62;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(mx, my, handX, handY);
      ctx.stroke();

      ctx.strokeStyle = isBack ? this.config.shirtShade : this.config.shirtColor;
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(mx, my, handX, handY);
      ctx.stroke();

      ctx.fillStyle = this.config.skinColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 1;
      ctx.beginPath();
      ctx.arc(handX, handY, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(130,65,40,0.16)';
      ctx.beginPath();
      ctx.arc(handX + 4, handY + 6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(handX, handY, 27, 0, Math.PI * 2);
      ctx.stroke();
    };

    const backArmShX = cx + (isFront ? 76 : 62 * dir);
    const backArmShY = torsoTopY + 52;
    let backHandX = backArmShX + 26 * dir;
    let backHandY = torsoTopY + 150;

    if (s.armAction === 'wave') {
      backHandX = backArmShX + 68 * dir;
      backHandY = torsoTopY - 52;
    } else if (s.armAction === 'holdForward') {
      backHandX = cx + 118 * dir;
      backHandY = torsoTopY + 118;
    } else if (s.armAction === 'pullObject') {
      backHandX = cx + 106 * dir;
      backHandY = torsoTopY + 168;
    } else if (s.armAction === 'prayHands') {
      backHandX = cx + 32 * dir;
      backHandY = torsoTopY + 84;
    } else if (s.armAction === 'stressHead') {
      backHandX = cx + 82 * dir;
      backHandY = headY + 42;
    }
    drawArm(backArmShX, backArmShY, backHandX, backHandY, true);

    ctx.save();
    ctx.beginPath();
    if (isFemale) {
      ctx.moveTo(cx - 72, torsoTopY + 14);
      ctx.quadraticCurveTo(cx, torsoTopY - 12, cx + 72, torsoTopY + 14);
      ctx.quadraticCurveTo(cx + 96, 595, cx + 112, footY - 18);
      ctx.quadraticCurveTo(cx, footY + 12, cx - 112, footY - 18);
      ctx.quadraticCurveTo(cx - 96, 595, cx - 72, torsoTopY + 14);
      ctx.closePath();
    } else {
      ctx.moveTo(cx - 76, torsoTopY + 12);
      ctx.quadraticCurveTo(cx, torsoTopY - 10, cx + 76, torsoTopY + 12);
      ctx.quadraticCurveTo(cx + 98, 565, cx + 96, hipY + 34);
      ctx.quadraticCurveTo(cx, hipY + 56, cx - 96, hipY + 34);
      ctx.quadraticCurveTo(cx - 98, 565, cx - 76, torsoTopY + 12);
      ctx.closePath();
    }

    const tGrd = ctx.createLinearGradient(cx - 90, torsoTopY, cx + 95, hipY + 40);
    tGrd.addColorStop(0, this.config.shirtColor);
    tGrd.addColorStop(0.7, this.config.shirtColor);
    tGrd.addColorStop(1, this.config.shirtShade);
    ctx.fillStyle = tGrd;
    ctx.fill();

    ctx.save();
    ctx.clip();

    if (this.config.shirtStripe) {
      ctx.fillStyle = this.config.shirtStripe;
      ctx.fillRect(cx - 130, torsoTopY + 124, 260, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(cx - 130, torsoTopY + 146, 260, 9);
    }

    if (isFemale && this.config.buttons) {
      ctx.strokeStyle = 'rgba(20,14,16,0.55)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 105, hipY - 18);
      ctx.quadraticCurveTo(cx, hipY - 4, cx + 105, hipY - 18);
      ctx.stroke();

      const btnX = cx + (isFront ? 0 : 18 * dir);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#EFE6DB';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(btnX, torsoTopY + 62 + i * 32, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (!isFemale) {
      const colX = cx + (isFront ? 0 : 22 * dir);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(colX - 38, torsoTopY + 6);
      ctx.lineTo(colX, torsoTopY + 48);
      ctx.lineTo(colX + 38, torsoTopY + 6);
      ctx.stroke();
      if (this.config.buttons) {
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = '#F2EBE0';
          ctx.strokeStyle = ink;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(colX, torsoTopY + 68 + i * 32, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = 'rgba(18,14,22,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, torsoTopY + 12, 82, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();

    // Subtle chibi neck connector so head and collar join seamlessly
    if (this.config.hatType !== 'hijab') {
      ctx.fillStyle = this.config.skinShade;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 2;
      ctx.beginPath();
      ctx.roundRect(cx - 26, torsoTopY - 34, 52, 46, 14);
      ctx.fill();
      ctx.stroke();
    }

    const frontArmShX = cx - (isFront ? 76 : 58 * dir);
    const frontArmShY = torsoTopY + 54;
    let frontHandX = frontArmShX - 16 * dir;
    let frontHandY = torsoTopY + 154;

    if (s.armAction === 'holdHeart') {
      frontHandX = cx + 18 * dir;
      frontHandY = torsoTopY + 98;
    } else if (s.armAction === 'thinkingChin') {
      frontHandX = cx + (isFront ? 14 : 22 * dir);
      frontHandY = headY + 98;
    } else if (s.armAction === 'holdForward') {
      frontHandX = cx + 82 * dir;
      frontHandY = torsoTopY + 128;
    } else if (s.armAction === 'pullObject') {
      frontHandX = cx + 68 * dir;
      frontHandY = torsoTopY + 178;
    } else if (s.armAction === 'prayHands') {
      frontHandX = cx - 22 * dir;
      frontHandY = torsoTopY + 84;
    } else if (s.armAction === 'stressHead') {
      frontHandX = cx - 74 * dir;
      frontHandY = headY + 42;
    }
    drawArm(frontArmShX, frontArmShY, frontHandX, frontHandY, false);

    const worldH = this.config.height;
    const worldW = worldH * (W / H);
    const leftX = dir > 0 ? frontHandX : backHandX;
    const leftY = dir > 0 ? frontHandY : backHandY;
    const rightX = dir > 0 ? backHandX : frontHandX;
    const rightY = dir > 0 ? backHandY : frontHandY;
    this.handL.position.set(((leftX / W) - 0.5) * worldW, (1 - leftY / H) * worldH, 0.08);
    this.handR.position.set(((rightX / W) - 0.5) * worldW, (1 - rightY / H) * worldH, 0.08);

    ctx.save();
    ctx.translate(cx, headY);

    if (this.config.hatType === 'hijab') {
      const hGrd = ctx.createLinearGradient(-130, -145, 130, 175);
      hGrd.addColorStop(0, this.config.hatColor);
      hGrd.addColorStop(0.65, this.config.hatColor);
      hGrd.addColorStop(1, this.config.hatShade);
      ctx.fillStyle = hGrd;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-headRX - 14, -18);
      ctx.bezierCurveTo(-headRX - 18, -headRY - 38, headRX + 18, -headRY - 38, headRX + 14, -18);
      ctx.quadraticCurveTo(headRX + 22, 118, headRX + 8, 174);
      ctx.quadraticCurveTo(0, 214, -headRX - 8, 174);
      ctx.quadraticCurveTo(-headRX - 22, 118, -headRX - 14, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (this.config.hatType !== 'hijab') {
      ctx.fillStyle = this.config.skinColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      if (isFront) {
        ctx.beginPath();
        ctx.arc(-headRX * 0.96, 18, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(headRX * 0.96, 18, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-headRX * 0.94 * dir, 18, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    const faceScale = this.config.hatType === 'hijab' ? 0.84 : 1.0;
    const fRX = headRX * faceScale;
    const fRY = headRY * faceScale;
    const faceOffX = this.config.hatType === 'hijab' && !isFront ? 14 * dir : 0;

    ctx.save();
    ctx.translate(faceOffX, this.config.hatType === 'hijab' ? 4 : 0);

    const skGrd = ctx.createRadialGradient(-fRX * 0.35, -fRY * 0.35, 14, 0, 0, fRX * 1.2);
    skGrd.addColorStop(0, this.config.skinColor);
    skGrd.addColorStop(0.75, this.config.skinColor);
    skGrd.addColorStop(1, this.config.skinShade);

    ctx.beginPath();
    ctx.ellipse(0, 0, fRX, fRY, 0, 0, Math.PI * 2);
    ctx.fillStyle = skGrd;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (this.config.hatType === 'hijab') {
      ctx.fillStyle = this.config.ciputColor;
      ctx.beginPath();
      ctx.ellipse(0, -fRY + 10, fRX * 1.05, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();
    } else {
      ctx.fillStyle = this.config.hairColor;
      ctx.beginPath();
      ctx.moveTo(-fRX - 10, -24);
      ctx.quadraticCurveTo(-fRX * 0.55 * dir, -54, -10 * dir, -34);
      ctx.quadraticCurveTo(fRX * 0.4 * dir, -62, fRX + 10, -28);
      ctx.lineTo(fRX + 10, -fRY - 30);
      ctx.lineTo(-fRX - 10, -fRY - 30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();

      if (!isFront) {
        ctx.fillStyle = this.config.hairColor;
        ctx.beginPath();
        ctx.moveTo(-fRX * dir, -30);
        ctx.lineTo(-fRX * 0.62 * dir, -12);
        ctx.lineTo(-fRX * 0.78 * dir, 14);
        ctx.lineTo(-fRX * dir, 6);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, fRX, fRY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.stroke();

    const shiftX = isFront ? 0 : 28 * dir;
    const eyeY = 22;
    const eyeSpan = isFront ? 44 : 38;
    const eyeLX = shiftX - eyeSpan;
    const eyeRX = shiftX + eyeSpan * (isFront ? 1 : 0.78);

    const drawBlush = (bx, by) => {
      const bGrd = ctx.createRadialGradient(bx, by, 2, bx, by, 30);
      bGrd.addColorStop(0, 'rgba(244,128,126,0.68)');
      bGrd.addColorStop(1, 'rgba(244,128,126,0)');
      ctx.fillStyle = bGrd;
      ctx.beginPath();
      ctx.ellipse(bx, by, 30, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBlush(eyeLX - 10, eyeY + 34);
    drawBlush(eyeRX + 8, eyeY + 34);

    const drawGlossyEye = (ex, ey, rX = 16, rY = 20) => {
      if (s.expression === 'happy') {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(ex, ey + 6, 17, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        return;
      }
      ctx.fillStyle = '#1E1615';
      ctx.beginPath();
      ctx.ellipse(ex, ey, rX, rY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - rX * 0.3, ey - rY * 0.34, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + rX * 0.25, ey + rY * 0.25, 2.6, 0, Math.PI * 2);
      ctx.fill();

      if (s.expression === 'tired') {
        ctx.fillStyle = this.config.skinColor;
        ctx.fillRect(ex - rX - 2, ey - rY - 2, rX * 2 + 4, rY * 0.9);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(ex - rX - 2, ey - 2);
        ctx.lineTo(ex + rX + 2, ey - 2);
        ctx.stroke();
      }
    };

    if (isFront) {
      drawGlossyEye(eyeLX, eyeY);
      drawGlossyEye(eyeRX, eyeY);
    } else {
      drawGlossyEye(eyeLX, eyeY, 17, 21);
      drawGlossyEye(eyeRX, eyeY, 14, 19);
    }

    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    const browY = eyeY - 34;
    if (s.expression === 'worried' || s.expression === 'tired' || s.expression === 'sad' || s.expression === 'crying') {
      ctx.beginPath();
      ctx.moveTo(eyeLX - 18, browY + 8);
      ctx.lineTo(eyeLX + 14, browY - 7);
      ctx.moveTo(eyeRX - 14, browY - 7);
      ctx.lineTo(eyeRX + 16, browY + 8);
      ctx.stroke();
    } else if (s.expression === 'determined' || s.expression === 'angryGritted') {
      ctx.beginPath();
      ctx.moveTo(eyeLX - 18, browY - 6);
      ctx.lineTo(eyeLX + 16, browY + 6);
      ctx.moveTo(eyeRX - 16, browY + 6);
      ctx.lineTo(eyeRX + 16, browY - 6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(eyeLX - 18, browY);
      ctx.lineTo(eyeLX + 16, browY - 2);
      ctx.moveTo(eyeRX - 14, browY - 2);
      ctx.lineTo(eyeRX + 16, browY);
      ctx.stroke();
    }

    if (s.expression === 'crying') {
      const drawTear = (tx, ty) => {
        ctx.fillStyle = '#48C4FF';
        ctx.strokeStyle = '#1B6B99';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx, ty - 14);
        ctx.quadraticCurveTo(tx + 12, ty + 6, tx, ty + 14);
        ctx.quadraticCurveTo(tx - 12, ty + 6, tx, ty - 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(tx - 3, ty + 2, 3, 0, Math.PI * 2);
        ctx.fill();
      };
      drawTear(eyeLX - 4, eyeY + 34);
      drawTear(eyeRX + 4, eyeY + 34);
    }

    if (this.config.glasses) {
      ctx.strokeStyle = '#3A3236';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(eyeLX, eyeY, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeRX, eyeY, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(eyeLX + 26, eyeY);
      ctx.lineTo(eyeRX - 24, eyeY);
      ctx.stroke();
    }

    if (this.config.mustache) {
      ctx.fillStyle = this.config.hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(shiftX - 10, eyeY + 34, 18, 9, -0.15, 0, Math.PI * 2);
      ctx.ellipse(shiftX + 12, eyeY + 34, 18, 9, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const mouthX = shiftX + (isFront ? 0 : 8 * dir);
    const mouthY = eyeY + 46;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    if (s.expression === 'surprised') {
      ctx.fillStyle = '#4A2426';
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (s.expression === 'angryGritted') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(mouthX - 24, mouthY - 10, 48, 20, 7);
      ctx.fill();
      ctx.stroke();
    } else if (s.expression === 'worried' || s.expression === 'tired' || s.expression === 'sad' || s.expression === 'crying') {
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 14, 15, 1.18 * Math.PI, 1.82 * Math.PI);
      ctx.stroke();
    } else if (s.expression === 'smirk') {
      ctx.beginPath();
      ctx.moveTo(mouthX - 14, mouthY + 2);
      ctx.quadraticCurveTo(mouthX + 4, mouthY + 8, mouthX + 18, mouthY - 5);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 6, 15, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();

    if (s.hardHat) {
      ctx.fillStyle = '#F4C135';
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, -34, headRX * 0.96, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-headRX * 1.12, -44, headRX * 2.24, 22, 10);
      ctx.fill();
      ctx.stroke();
    } else if (s.gradCap) {
      ctx.fillStyle = '#1E2438';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -headRY - 44);
      ctx.lineTo(108, -headRY - 10);
      ctx.lineTo(0, -headRY + 18);
      ctx.lineTo(-108, -headRY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#F4C13A';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(92, -headRY - 10);
      ctx.lineTo(100, -headRY + 44);
      ctx.stroke();
    } else if (this.config.hatType === 'peci' || this.config.hatType === 'cap') {
      const pGrd = ctx.createLinearGradient(-130, -150, 130, -25);
      pGrd.addColorStop(0, this.config.hatColor);
      pGrd.addColorStop(0.55, this.config.hatColor);
      pGrd.addColorStop(1, this.config.hatShade);
      ctx.fillStyle = pGrd;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-headRX * 0.96, -34);
      ctx.lineTo(-headRX * 0.92, -118);
      ctx.quadraticCurveTo(-headRX * 0.88, -152, 0, -154);
      ctx.quadraticCurveTo(headRX * 0.88, -152, headRX * 0.92, -118);
      ctx.lineTo(headRX * 0.96, -34);
      ctx.quadraticCurveTo(0, -18, -headRX * 0.96, -34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.ellipse(-34, -118, 62, 18, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (this.config.hatType === 'hijab') {
      ctx.strokeStyle = 'rgba(72,62,56,0.48)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-64, 134);
      ctx.quadraticCurveTo(0, 162, 68, 132);
      ctx.stroke();
    } else if (this.config.hatType === 'none') {
      ctx.fillStyle = this.config.hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, -16, headRX * 0.98, Math.PI * 1.04, Math.PI * 1.96);
      ctx.quadraticCurveTo(40, -68, 0, -48);
      ctx.quadraticCurveTo(-48, -68, -headRX * 0.96, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (s.emote === 'sweat') {
      ctx.fillStyle = '#6BD8FF';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(headRX + 14, -44);
      ctx.quadraticCurveTo(headRX + 36, -6, headRX + 14, 2);
      ctx.quadraticCurveTo(headRX - 8, -6, headRX + 14, -44);
      ctx.fill();
      ctx.stroke();
    } else if (s.emote === 'heart') {
      ctx.fillStyle = '#FF6284';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.save();
      ctx.translate(headRX + 18, -96);
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.bezierCurveTo(-30, -8, -30, -34, 0, -12);
      ctx.bezierCurveTo(30, -34, 30, -8, 0, 18);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (s.emote === 'storm') {
      ctx.save();
      ctx.translate(0, -headRY - 62);
      ctx.fillStyle = '#4B5672';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(-28, 0, 22, 0, Math.PI * 2);
      ctx.arc(0, -12, 26, 0, Math.PI * 2);
      ctx.arc(28, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath();
      ctx.moveTo(2, 6);
      ctx.lineTo(-12, 28);
      ctx.lineTo(0, 28);
      ctx.lineTo(-8, 46);
      ctx.lineTo(14, 22);
      ctx.lineTo(2, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (s.emote === 'maskHold') {
      const mo = s.maskOffset;
      ctx.save();
      ctx.translate(20 * dir + mo * 85 * dir, 18 + mo * 125);
      ctx.rotate(mo * 0.42 * dir);
      ctx.strokeStyle = '#7D5132';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 74);
      ctx.lineTo(0, 165);
      ctx.stroke();
      ctx.fillStyle = '#FFFDF8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 92, 84, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(-28, -4, 15, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(28, -4, 15, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 14, 24, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  /**
   * TRUE SIDE PROFILE VIEW ('sideL' | 'sideR')
   * Preserves exact chibi proportions, ink style, hijab/peci/hair, glasses, mustache, and stride.
   */
  _drawSideArt(s) {
    const ctx = this.artCtx;
    const W = this.widthPx;
    const H = this.heightPx;
    ctx.clearRect(0, 0, W, H);

    const ink = '#1B181C';
    const lw = 11;
    const isFemale = this.config.gender === 'female';
    const dir = s.facing === 'sideL' ? -1 : 1;
    const cx = W * 0.5;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(cx, 780);
    ctx.rotate(s.tilt);
    ctx.translate(-cx, -780);

    const footY = 768;
    const hipY = 626;
    const torsoTopY = 440;
    const headY = 292;
    const headRX = 126;
    const headRY = 120;
    const stride = Math.sin(s.walkPhase) * 38;

    const drawSideShoe = (sx, sy, scaleX = 1) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(scaleX, 1);
      ctx.fillStyle = this.config.shoeColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(16 * dir, 0, 66, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.ellipse(20 * dir, -10, 38, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(16 * dir, 0, 66, 32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawSideLeg = (footX, shade = false) => {
      ctx.fillStyle = shade ? this.config.shirtShade : this.config.pantsColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(cx - 26, hipY - 10);
      ctx.quadraticCurveTo(cx + (footX - cx) * 0.55 - 24, (hipY + footY) * 0.5, footX - 24, footY - 12);
      ctx.lineTo(footX + 24, footY - 12);
      ctx.quadraticCurveTo(cx + (footX - cx) * 0.55 + 24, (hipY + footY) * 0.5, cx + 26, hipY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    const drawSideArm = (handX, handY, isBack = false) => {
      const shX = cx + (isBack ? 10 * dir : -6 * dir);
      const shY = torsoTopY + 56;
      const mx = (shX + handX) * 0.5 - dir * 14;
      const my = (shY + handY) * 0.5 + 16;

      ctx.strokeStyle = ink;
      ctx.lineWidth = 60;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(mx, my, handX, handY);
      ctx.stroke();

      ctx.strokeStyle = isBack ? this.config.shirtShade : this.config.shirtColor;
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(mx, my, handX, handY);
      ctx.stroke();

      ctx.fillStyle = this.config.skinColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 1;
      ctx.beginPath();
      ctx.arc(handX, handY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    // Legs (far leg first, then near leg)
    if (!isFemale) {
      drawSideShoe(cx - stride * dir, footY - 6, 0.94);
      drawSideLeg(cx - stride * dir, true);
      drawSideShoe(cx + stride * dir, footY, 1.0);
      drawSideLeg(cx + stride * dir, false);
    } else {
      drawSideShoe(cx - stride * 0.55 * dir, footY - 4, 0.9);
      drawSideShoe(cx + stride * 0.55 * dir, footY, 0.96);
    }

    // Back arm
    const armSwing = Math.sin(s.walkPhase) * 34;
    let backHandX = cx + (24 - armSwing) * dir;
    let backHandY = torsoTopY + 158;
    if (s.armAction === 'wave') {
      backHandX = cx + 88 * dir;
      backHandY = torsoTopY - 40;
    } else if (s.armAction === 'holdForward') {
      backHandX = cx + 116 * dir;
      backHandY = torsoTopY + 112;
    } else if (s.armAction === 'pullObject') {
      backHandX = cx + 110 * dir;
      backHandY = torsoTopY + 168;
    } else if (s.armAction === 'prayHands') {
      backHandX = cx + 86 * dir;
      backHandY = torsoTopY + 86;
    }
    drawSideArm(backHandX, backHandY, true);

    // Side Torso
    ctx.save();
    ctx.beginPath();
    if (isFemale) {
      ctx.moveTo(cx - 58 * dir, torsoTopY + 12);
      ctx.quadraticCurveTo(cx + 8 * dir, torsoTopY - 12, cx + 62 * dir, torsoTopY + 16);
      ctx.quadraticCurveTo(cx + 84 * dir, 595, cx + 96 * dir, footY - 18);
      ctx.quadraticCurveTo(cx, footY + 10, cx - 92 * dir, footY - 18);
      ctx.quadraticCurveTo(cx - 78 * dir, 595, cx - 58 * dir, torsoTopY + 12);
    } else {
      ctx.moveTo(cx - 60 * dir, torsoTopY + 12);
      ctx.quadraticCurveTo(cx + 8 * dir, torsoTopY - 10, cx + 64 * dir, torsoTopY + 16);
      ctx.quadraticCurveTo(cx + 84 * dir, 565, cx + 76 * dir, hipY + 34);
      ctx.quadraticCurveTo(cx, hipY + 52, cx - 72 * dir, hipY + 34);
      ctx.quadraticCurveTo(cx - 76 * dir, 565, cx - 60 * dir, torsoTopY + 12);
    }
    ctx.closePath();

    const tGrd = ctx.createLinearGradient(cx - 80 * dir, torsoTopY, cx + 80 * dir, hipY + 40);
    tGrd.addColorStop(0, this.config.shirtShade);
    tGrd.addColorStop(0.35, this.config.shirtColor);
    tGrd.addColorStop(1, this.config.shirtColor);
    ctx.fillStyle = tGrd;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (this.config.shirtStripe) {
      ctx.fillStyle = this.config.shirtStripe;
      ctx.fillRect(cx - 110, torsoTopY + 124, 220, 20);
    }
    if (this.config.buttons) {
      const bx = cx + 52 * dir;
      const count = isFemale ? 4 : 3;
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = '#EFE6DB';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(bx, torsoTopY + 64 + i * 32, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(18,14,22,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, torsoTopY + 12, 68, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();

    if (this.config.hatType !== 'hijab') {
      ctx.fillStyle = this.config.skinShade;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 2;
      ctx.beginPath();
      ctx.roundRect(cx - 22, torsoTopY - 34, 44, 46, 14);
      ctx.fill();
      ctx.stroke();
    }

    // Near arm (front of torso)
    let frontHandX = cx + (armSwing - 8) * dir;
    let frontHandY = torsoTopY + 160;
    if (s.armAction === 'holdHeart') {
      frontHandX = cx + 52 * dir;
      frontHandY = torsoTopY + 98;
    } else if (s.armAction === 'thinkingChin') {
      frontHandX = cx + 62 * dir;
      frontHandY = headY + 96;
    } else if (s.armAction === 'holdForward') {
      frontHandX = cx + 96 * dir;
      frontHandY = torsoTopY + 124;
    } else if (s.armAction === 'pullObject') {
      frontHandX = cx + 86 * dir;
      frontHandY = torsoTopY + 178;
    } else if (s.armAction === 'prayHands') {
      frontHandX = cx + 70 * dir;
      frontHandY = torsoTopY + 92;
    } else if (s.armAction === 'stressHead') {
      frontHandX = cx + 18 * dir;
      frontHandY = headY + 34;
    }
    drawSideArm(frontHandX, frontHandY, false);

    // Side Head
    ctx.save();
    ctx.translate(cx, headY);

    if (this.config.hatType === 'hijab') {
      const hGrd = ctx.createLinearGradient(-130 * dir, -145, 110 * dir, 175);
      hGrd.addColorStop(0, this.config.hatShade);
      hGrd.addColorStop(0.5, this.config.hatColor);
      hGrd.addColorStop(1, this.config.hatColor);
      ctx.fillStyle = hGrd;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-headRX * dir - 18 * dir, -16);
      ctx.bezierCurveTo(-headRX * dir - 22 * dir, -headRY - 40, headRX * dir + 10 * dir, -headRY - 36, headRX * dir + 10 * dir, -10);
      ctx.quadraticCurveTo(headRX * dir + 12 * dir, 118, headRX * 0.65 * dir, 168);
      ctx.quadraticCurveTo(-18 * dir, 212, -headRX * dir - 12 * dir, 176);
      ctx.quadraticCurveTo(-headRX * dir - 28 * dir, 110, -headRX * dir - 18 * dir, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    const faceScale = this.config.hatType === 'hijab' ? 0.84 : 1.0;
    const fRX = headRX * faceScale;
    const fRY = headRY * faceScale;
    const faceOffX = this.config.hatType === 'hijab' ? 24 * dir : 6 * dir;

    ctx.save();
    ctx.translate(faceOffX, this.config.hatType === 'hijab' ? 4 : 0);

    const skGrd = ctx.createRadialGradient(fRX * 0.2 * dir, -fRY * 0.25, 14, 0, 0, fRX * 1.25);
    skGrd.addColorStop(0, this.config.skinColor);
    skGrd.addColorStop(0.75, this.config.skinColor);
    skGrd.addColorStop(1, this.config.skinShade);

    // Subtle side-profile cheek/nose contour
    ctx.beginPath();
    ctx.ellipse(0, 0, fRX, fRY, 0, 0, Math.PI * 2);
    ctx.fillStyle = skGrd;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (this.config.hatType === 'hijab') {
      ctx.fillStyle = this.config.ciputColor;
      ctx.beginPath();
      ctx.ellipse(-20 * dir, -fRY * 0.6, fRX * 0.95, 58, -0.35 * dir, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();
    } else {
      // Side hair covering back & top of head cleanly
      ctx.fillStyle = this.config.hairColor;
      ctx.beginPath();
      ctx.moveTo(fRX * 0.85 * dir, -34);
      ctx.quadraticCurveTo(fRX * 0.3 * dir, -52, -16 * dir, -28);
      ctx.lineTo(-28 * dir, 18);
      ctx.quadraticCurveTo(-56 * dir, 56, -fRX * 0.72 * dir, fRY * 0.92);
      ctx.lineTo(-fRX * dir - 20 * dir, fRY + 20);
      ctx.lineTo(-fRX * dir - 20 * dir, -fRY - 30);
      ctx.lineTo(fRX * dir + 20 * dir, -fRY - 30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, fRX, fRY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.stroke();

    // Ear on center-back of side head (for non-hijab)
    if (this.config.hatType !== 'hijab') {
      ctx.fillStyle = this.config.skinColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 1;
      ctx.beginPath();
      ctx.arc(-26 * dir, 22, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Single side-profile eye + blush + brow + tear + mouth
    const ex = fRX * 0.56 * dir;
    const ey = 20;

    const bGrd = ctx.createRadialGradient(ex - 16 * dir, ey + 32, 2, ex - 16 * dir, ey + 32, 28);
    bGrd.addColorStop(0, 'rgba(244,128,126,0.68)');
    bGrd.addColorStop(1, 'rgba(244,128,126,0)');
    ctx.fillStyle = bGrd;
    ctx.beginPath();
    ctx.ellipse(ex - 16 * dir, ey + 32, 26, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    if (s.expression === 'happy') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(ex, ey + 6, 15, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1E1615';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 13, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 3 * dir, ey - 6, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brow
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8.5;
    if (s.expression === 'worried' || s.expression === 'sad' || s.expression === 'crying') {
      ctx.beginPath();
      ctx.moveTo(ex - 16 * dir, ey - 28);
      ctx.lineTo(ex + 14 * dir, ey - 38);
      ctx.stroke();
    } else if (s.expression === 'determined' || s.expression === 'angryGritted') {
      ctx.beginPath();
      ctx.moveTo(ex - 16 * dir, ey - 38);
      ctx.lineTo(ex + 14 * dir, ey - 26);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(ex - 16 * dir, ey - 33);
      ctx.lineTo(ex + 14 * dir, ey - 35);
      ctx.stroke();
    }

    if (s.expression === 'crying') {
      ctx.fillStyle = '#48C4FF';
      ctx.strokeStyle = '#1B6B99';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ex, ey + 20);
      ctx.quadraticCurveTo(ex + 11 * dir, ey + 38, ex, ey + 46);
      ctx.quadraticCurveTo(ex - 11 * dir, ey + 38, ex, ey + 20);
      ctx.fill();
      ctx.stroke();
    }

    if (this.config.glasses) {
      ctx.strokeStyle = '#3A3236';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 19, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex - 19 * dir, ey);
      ctx.lineTo(-26 * dir, ey + 2);
      ctx.stroke();
    }

    if (this.config.mustache) {
      ctx.fillStyle = this.config.hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(ex + 8 * dir, ey + 36, 18, 8.5, 0.1 * dir, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Side mouth
    const mx = fRX * 0.66 * dir;
    const my = ey + 46;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    if (s.expression === 'surprised') {
      ctx.fillStyle = '#4A2426';
      ctx.beginPath();
      ctx.ellipse(mx, my, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (s.expression === 'worried' || s.expression === 'sad' || s.expression === 'crying') {
      ctx.beginPath();
      ctx.moveTo(mx - 14 * dir, my + 6);
      ctx.quadraticCurveTo(mx, my - 4, mx + 12 * dir, my + 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(mx - 14 * dir, my);
      ctx.quadraticCurveTo(mx, my + 10, mx + 12 * dir, my - 2);
      ctx.stroke();
    }

    ctx.restore();

    // Side Hat / Peci / Hair top
    if (this.config.hatType === 'peci' || this.config.hatType === 'cap') {
      const pGrd = ctx.createLinearGradient(-120, -150, 120, -25);
      pGrd.addColorStop(0, this.config.hatColor);
      pGrd.addColorStop(1, this.config.hatShade);
      ctx.fillStyle = pGrd;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-headRX * 0.94, -34);
      ctx.lineTo(-headRX * 0.9, -118);
      ctx.quadraticCurveTo(0, -156, headRX * 0.9, -118);
      ctx.lineTo(headRX * 0.94, -34);
      ctx.quadraticCurveTo(0, -18, -headRX * 0.94, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (this.config.hatType === 'none') {
      ctx.fillStyle = this.config.hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, -16, headRX * 0.98, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(30 * dir, -58, -headRX * 0.95, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  /**
   * TRUE BACK VIEW ('back')
   * Ideal for walking-away follow shots (entering mosque doorway, standing at graveside, crowds).
   */
  _drawBackArt(s) {
    const ctx = this.artCtx;
    const W = this.widthPx;
    const H = this.heightPx;
    ctx.clearRect(0, 0, W, H);

    const ink = '#1B181C';
    const lw = 11;
    const isFemale = this.config.gender === 'female';
    const cx = W * 0.5;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(cx, 780);
    ctx.rotate(s.tilt);
    ctx.translate(-cx, -780);

    const footY = 768;
    const hipY = 626;
    const torsoTopY = 440;
    const headY = 292;
    const headRX = 136;
    const headRY = 122;
    const stepL = Math.max(0, Math.sin(s.walkPhase)) * 18;
    const stepR = Math.max(0, -Math.sin(s.walkPhase)) * 18;

    const drawBackShoe = (sx, sy) => {
      ctx.fillStyle = this.config.shoeColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 46, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    if (!isFemale) {
      drawBackShoe(cx - 34, footY - stepL);
      drawBackShoe(cx + 34, footY - stepR);
      for (const [lx, lift] of [[-34, stepL], [34, stepR]]) {
        ctx.fillStyle = this.config.pantsColor;
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.roundRect(cx + lx - 26, hipY - 10, 52, footY - hipY - lift, 14);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      drawBackShoe(cx - 34, footY - stepL * 0.6);
      drawBackShoe(cx + 34, footY - stepR * 0.6);
    }

    // Left & Right Arms swinging from back view
    const drawBackArm = (side, lift) => {
      const shX = cx + side * 76;
      const shY = torsoTopY + 52;
      const handX = shX + side * 18;
      const handY = torsoTopY + 154 - lift;

      ctx.strokeStyle = ink;
      ctx.lineWidth = 60;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(shX + side * 22, (shY + handY) * 0.5, handX, handY);
      ctx.stroke();

      ctx.strokeStyle = this.config.shirtShade;
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(shX + side * 22, (shY + handY) * 0.5, handX, handY);
      ctx.stroke();

      ctx.fillStyle = this.config.skinShade;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 1;
      ctx.beginPath();
      ctx.arc(handX, handY, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    drawBackArm(-1, stepR);
    drawBackArm(1, stepL);

    // Back Torso (no front buttons/collar, clean back seam & shadow)
    ctx.save();
    ctx.beginPath();
    if (isFemale) {
      ctx.moveTo(cx - 72, torsoTopY + 14);
      ctx.quadraticCurveTo(cx, torsoTopY - 12, cx + 72, torsoTopY + 14);
      ctx.quadraticCurveTo(cx + 96, 595, cx + 112, footY - 18);
      ctx.quadraticCurveTo(cx, footY + 12, cx - 112, footY - 18);
      ctx.quadraticCurveTo(cx - 96, 595, cx - 72, torsoTopY + 14);
    } else {
      ctx.moveTo(cx - 76, torsoTopY + 12);
      ctx.quadraticCurveTo(cx, torsoTopY - 10, cx + 76, torsoTopY + 12);
      ctx.quadraticCurveTo(cx + 98, 565, cx + 96, hipY + 34);
      ctx.quadraticCurveTo(cx, hipY + 56, cx - 96, hipY + 34);
      ctx.quadraticCurveTo(cx - 98, 565, cx - 76, torsoTopY + 12);
    }
    ctx.closePath();

    const tGrd = ctx.createLinearGradient(cx - 90, torsoTopY, cx + 95, hipY + 40);
    tGrd.addColorStop(0, this.config.shirtColor);
    tGrd.addColorStop(0.55, this.config.shirtColor);
    tGrd.addColorStop(1, this.config.shirtShade);
    ctx.fillStyle = tGrd;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (this.config.shirtStripe) {
      ctx.fillStyle = this.config.shirtStripe;
      ctx.fillRect(cx - 130, torsoTopY + 124, 260, 20);
    }
    // Subtle shoulder yoke line
    ctx.strokeStyle = 'rgba(20,14,16,0.28)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 80, torsoTopY + 56);
    ctx.quadraticCurveTo(cx, torsoTopY + 68, cx + 80, torsoTopY + 56);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();

    if (this.config.hatType !== 'hijab') {
      ctx.fillStyle = this.config.skinShade;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw - 2;
      ctx.beginPath();
      ctx.roundRect(cx - 26, torsoTopY - 34, 52, 46, 14);
      ctx.fill();
      ctx.stroke();
    }

    // Back Head
    ctx.save();
    ctx.translate(cx, headY);

    if (this.config.hatType === 'hijab') {
      const hGrd = ctx.createLinearGradient(-130, -145, 130, 185);
      hGrd.addColorStop(0, this.config.hatColor);
      hGrd.addColorStop(0.6, this.config.hatColor);
      hGrd.addColorStop(1, this.config.hatShade);
      ctx.fillStyle = hGrd;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-headRX - 14, -18);
      ctx.bezierCurveTo(-headRX - 18, -headRY - 38, headRX + 18, -headRY - 38, headRX + 14, -18);
      ctx.quadraticCurveTo(headRX + 24, 128, headRX + 12, 188);
      ctx.quadraticCurveTo(0, 232, -headRX - 12, 188);
      ctx.quadraticCurveTo(-headRX - 24, 128, -headRX - 14, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft hijab back drapery folds
      ctx.strokeStyle = 'rgba(72,62,56,0.38)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-58, 76);
      ctx.quadraticCurveTo(-34, 146, -42, 190);
      ctx.moveTo(56, 82);
      ctx.quadraticCurveTo(36, 148, 42, 190);
      ctx.stroke();
    } else {
      // Symmetrical ears
      ctx.fillStyle = this.config.skinShade;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(sgn * headRX * 0.95, 18, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Back of head (skin base + full back hair coverage)
      ctx.fillStyle = this.config.skinShade;
      ctx.beginPath();
      ctx.ellipse(0, 0, headRX, headRY, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.fillStyle = this.config.hairColor;
      ctx.beginPath();
      ctx.moveTo(-headRX - 10, 62);
      ctx.quadraticCurveTo(-headRX * 0.45, 86, 0, 74);
      ctx.quadraticCurveTo(headRX * 0.45, 86, headRX + 10, 62);
      ctx.lineTo(headRX + 10, -headRY - 20);
      ctx.lineTo(-headRX - 10, -headRY - 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.ellipse(0, 0, headRX, headRY, 0, 0, Math.PI * 2);
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.stroke();

      if (this.config.hatType === 'peci' || this.config.hatType === 'cap') {
        const pGrd = ctx.createLinearGradient(-130, -150, 130, -25);
        pGrd.addColorStop(0, this.config.hatColor);
        pGrd.addColorStop(1, this.config.hatShade);
        ctx.fillStyle = pGrd;
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(-headRX * 0.96, -34);
        ctx.lineTo(-headRX * 0.92, -118);
        ctx.quadraticCurveTo(0, -154, headRX * 0.92, -118);
        ctx.lineTo(headRX * 0.96, -34);
        ctx.quadraticCurveTo(0, -18, -headRX * 0.96, -34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
    ctx.restore();
  }
}

export function walkPose(t, speed = 5.5, expression = 'warmSmile', extra = {}) {
  return {
    expression,
    walkPhase: t * speed,
    armAction: extra.armAction || 'relaxed',
    bodyTilt: Math.sin(t * speed * 2) * 0.025,
    ...extra,
  };
}

export function wavePose(t, side = 'R', expression = 'happy', extra = {}) {
  return {
    expression,
    armAction: 'wave',
    bodyTilt: Math.sin(t * 4.5) * 0.03,
    ...extra,
  };
}
