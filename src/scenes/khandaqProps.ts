import * as THREE from 'three';
import { fitHijazGarment, hijazGarmentTexture, type HijazDress } from '../three/HijazDress';
import { addEdgeLines, addInkOutline } from '../three/outline';
import {
  createSandstoneBrickTexture,
  createSandTexture,
  createSkyTexture,
  createWoodPlankTexture,
  mulberry32,
} from '../three/textures';
import { createEarthyDirtTexture } from '../three/cinematicEnv';
import {
  createDesertDaySkyTexture,
  createLatticeWindowTexture,
} from '../three/extraTextures';

let cachedToonGrad: THREE.DataTexture | null = null;
/**
 * 3-tone crisp Cel-Shading gradientMap (PANDUAN_REKREASI_GAYA_3D_SETAU_KITA Section 2.2).
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedToonGrad) return cachedToonGrad;
  const data = new Uint8Array([155, 155, 155, 255, 222, 222, 222, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  cachedToonGrad = tex;
  return tex;
}

/**
 * Shot-Director Hard-Cut + Camera Shake Sequencer (Setau Kita Section 2.6 & 5.1 + shot-director).
 * Every shot has 1 clean sealed camera move (start -> end) with instant hard cut or optional shake!
 */
export interface DirectorShot {
  start: number;
  end: number;
  posStart: [number, number, number];
  posEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  shakeAt?: number;
  shakeDur?: number;
  shakeAmp?: number;
  rollDeg?: number;
}

export function applyDirectorShots(
  camera: THREE.PerspectiveCamera,
  t: number,
  shots: DirectorShot[]
): void {
  if (shots.length === 0) return;
  let active = shots[shots.length - 1];
  for (let i = 0; i < shots.length; i++) {
    if (t >= shots[i].start && t < shots[i].end) {
      active = shots[i];
      break;
    }
  }
  const dur = Math.max(0.01, active.end - active.start);
  const u = Math.max(0, Math.min(1, (t - active.start) / dur));
  // Smooth ease for gentle dolly/push-in/pull-out within each hard-cut shot
  const e = u * u * (3 - 2 * u);

  let px = active.posStart[0] + (active.posEnd[0] - active.posStart[0]) * e;
  let py = active.posStart[1] + (active.posEnd[1] - active.posStart[1]) * e;
  let pz = active.posStart[2] + (active.posEnd[2] - active.posStart[2]) * e;

  const lx = active.lookStart[0] + (active.lookEnd[0] - active.lookStart[0]) * e;
  const ly = active.lookStart[1] + (active.lookEnd[1] - active.lookStart[1]) * e;
  const lz = active.lookStart[2] + (active.lookEnd[2] - active.lookStart[2]) * e;

  // Deterministic explosive camera shake (e.g. DUAR! boulder shatter / storm gust)
  if (active.shakeAt !== undefined) {
    const dt = t - active.shakeAt;
    const sDur = active.shakeDur ?? 0.45;
    if (dt >= 0 && dt <= sDur) {
      const decay = 1 - dt / sDur;
      const amp = (active.shakeAmp ?? 0.28) * decay;
      px += Math.sin(dt * 68) * amp;
      py += Math.cos(dt * 82) * amp * 0.8;
    }
  }

  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);
  if (active.rollDeg) {
    camera.rotateZ(THREE.MathUtils.degToRad(active.rollDeg));
  }
}

/**
 * Bright Daylight or Golden-Orange Sunset Backdrop (Setau Kita Section 2.4 exact Lighting Presets!).
 */
export function addBrightDesertBackdrop(
  scene: THREE.Scene,
  mood: 'day' | 'sunset' = 'day',
  groundY = 0
): { ground: THREE.Mesh; sunLight: THREE.DirectionalLight } {
  const isDay = mood === 'day';
  scene.background = new THREE.Color(isDay ? 0x87ceeb : 0xf6a267);
  scene.fog = new THREE.FogExp2(isDay ? 0xdbeafe : 0xf4b078, isDay ? 0.0026 : 0.0038);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(250, 36, 24),
    new THREE.MeshBasicMaterial({
      map: isDay ? createDesertDaySkyTexture() : createSkyTexture('sunset'),
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  scene.add(skyDome);

  // Distant sunlit desert hills & volcanic mountain ring
  const hillMat = new THREE.MeshToonMaterial({
    color: isDay ? 0xc2a882 : 0x9c6244,
    gradientMap: getToonGradientMap(),
  });
  const rng = mulberry32(isDay ? 2201 : 3309);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const dist = 175 + rng() * 25;
    const h = 12 + rng() * 16;
    const w = 22 + rng() * 18;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7), hillMat);
    hill.position.set(Math.cos(a) * dist, h * 0.42 + groundY, Math.sin(a) * dist);
    hill.scale.set(1.5, 1, 0.8);
    scene.add(hill);
  }

  // Exact Setau Kita Section 2.4 Lighting: High Ambient (#DCE8FF 0.85) + crisp high-angle Sun (#FFF7E6 1.45)
  scene.add(new THREE.AmbientLight(isDay ? 0xdce8ff : 0xffd7b5, isDay ? 0.88 : 0.78));
  scene.add(
    new THREE.HemisphereLight(
      isDay ? 0xe0f2fe : 0xffcfa0,
      isDay ? 0xc8a97e : 0x7c4d32,
      isDay ? 0.45 : 0.42
    )
  );
  const sunLight = new THREE.DirectionalLight(isDay ? 0xfff7e6 : 0xff9e44, isDay ? 1.55 : 1.75);
  sunLight.position.set(isDay ? 28 : -34, isDay ? 44 : 22, 26);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 170;
  sunLight.shadow.camera.left = -56;
  sunLight.shadow.camera.right = 56;
  sunLight.shadow.camera.top = 56;
  sunLight.shadow.camera.bottom = -56;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshToonMaterial({
      map: createSandTexture(),
      color: isDay ? 0xebd4ae : 0xdfb184,
      gradientMap: getToonGradientMap(),
    })
  );
  ground.name = 'backdropGround';
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = groundY;
  ground.receiveShadow = true;
  scene.add(ground);

  return { ground, sunLight };
}

/**
 * Massive InstancedMesh Bean Army Formation (hundreds of soldiers in 5 draw calls!).
 * Renders crisp cream heads, turbans, team-colored oval torsos, stick legs, upright spears,
 * and tall team war banners rising above the ranks.
 */
export interface InstancedArmyOptions {
  rows: number;
  cols: number;
  spacingX?: number;
  spacingZ?: number;
  torsoColor: number;
  turbanColor?: number;
  bannerColor: number;
  bannerLabel?: string;
  facingY?: number;
  seed?: number;
  withWeapons?: boolean;
  articulatedMarch?: boolean;
  closeDetail?: boolean;
  rankStagger?: number;
  distant?: boolean;
  hijazDress?: HijazDress;
}

export interface InstancedArmyHandle {
  group: THREE.Group;
  update: (t: number, marchSpeed?: number) => void;
}

export function createInstancedBeanArmy(opts: InstancedArmyOptions): InstancedArmyHandle {
  const {
    rows,
    cols,
    spacingX = 0.92,
    spacingZ = 0.98,
    torsoColor,
    turbanColor = 0xf8fafc,
    bannerColor,
    bannerLabel = '',
    facingY = 0,
    seed = 101,
    withWeapons = true,
    articulatedMarch = false,
    closeDetail: showMarchDetails = false,
    rankStagger = 0,
    distant = false,
    hijazDress,
  } = opts;
  const closeDetail = articulatedMarch && showMarchDetails;

  const group = new THREE.Group();
  const count = rows * cols;
  const rng = mulberry32(seed);

  const headGeo = new THREE.SphereGeometry(0.24, distant ? 7 : 12, distant ? 5 : 10);
  const turbanGeo = new THREE.SphereGeometry(0.255, distant ? 7 : 12, distant ? 4 : 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const torsoGeo = new THREE.CapsuleGeometry(0.20, 0.30, distant ? 3 : 8, distant ? 7 : 12);
  if (hijazDress) fitHijazGarment(torsoGeo);
  const legGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.48, 6);
  const spearGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.05, 6);

  const grad = getToonGradientMap();
  const headMat = new THREE.MeshToonMaterial({ color: 0xfaf7f2, gradientMap: grad });
  const turbanMat = new THREE.MeshToonMaterial({ color: turbanColor, gradientMap: grad });
  const torsoMat = new THREE.MeshToonMaterial({
    color: hijazDress ? 0xffffff : torsoColor,
    map: hijazDress ? hijazGarmentTexture(hijazDress, '#' + new THREE.Color(torsoColor).getHexString()) : null,
    gradientMap: grad,
  });
  const legMat = new THREE.MeshBasicMaterial({ color: 0x171717 });
  const spearMat = new THREE.MeshToonMaterial({ color: 0x5c3a21, gradientMap: grad });

  const heads = new THREE.InstancedMesh(headGeo, headMat, count);
  const turbans = new THREE.InstancedMesh(turbanGeo, turbanMat, count);
  const torsos = new THREE.InstancedMesh(torsoGeo, torsoMat, count);
  const legsL = new THREE.InstancedMesh(legGeo, legMat, count);
  const legsR = new THREE.InstancedMesh(legGeo, legMat, count);
  const spears = new THREE.InstancedMesh(spearGeo, spearMat, count);
  const eyes = closeDetail
    ? new THREE.InstancedMesh(new THREE.SphereGeometry(0.021, 6, 5), legMat, count * 2)
    : null;
  const arms = closeDetail
    ? new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.026, 0.37, 6), legMat, count * 2)
    : null;

  heads.castShadow = !distant;
  torsos.castShadow = !distant;

  const dummy = new THREE.Object3D();
  const halfW = ((cols - 1) * spacingX) / 2;
  const halfD = ((rows - 1) * spacingZ) / 2;
  const forwardX = Math.sin(facingY);
  const forwardZ = Math.cos(facingY);

  const marchOrigins: Array<{ x: number; z: number; phase: number }> = [];
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = (rng() - 0.5) * (0.14 + rankStagger * 0.4) + Math.sin(r * 1.9) * rankStagger;
      const jitterZ = (rng() - 0.5) * (0.14 + rankStagger * 0.3);
      const x = c * spacingX - halfW + jitterX;
      const z = r * spacingZ - halfD + jitterZ;
      if (articulatedMarch) marchOrigins.push({ x, z, phase: r * 0.63 + c * 0.48 });

      dummy.rotation.set(0, facingY, 0);
      dummy.scale.setScalar(1);

      dummy.position.set(x, 1.15, z);
      dummy.updateMatrix();
      heads.setMatrixAt(idx, dummy.matrix);

      if (eyes) {
        for (const side of [-1, 1]) {
          dummy.position.set(x + forwardX * 0.225 + forwardZ * side * 0.075, 1.17, z + forwardZ * 0.225 - forwardX * side * 0.075);
          dummy.updateMatrix();
          eyes.setMatrixAt(idx * 2 + Number(side > 0), dummy.matrix);
        }
      }

      dummy.position.set(x, 1.24, z);
      dummy.updateMatrix();
      turbans.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 0.72, z);
      dummy.updateMatrix();
      torsos.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x - 0.08, 0.24, z);
      dummy.updateMatrix();
      legsL.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x + 0.08, 0.24, z);
      dummy.updateMatrix();
      legsR.setMatrixAt(idx, dummy.matrix);

      if (closeDetail) {
        dummy.position.set(x + forwardX * 0.15 + forwardZ * 0.24, 1.05, z + forwardZ * 0.15 - forwardX * 0.24);
      } else {
        dummy.position.set(x + 0.24, 1.05, z);
      }
      dummy.rotation.set(0.06, facingY, -0.05);
      dummy.updateMatrix();
      spears.setMatrixAt(idx, dummy.matrix);

      idx++;
    }
  }

  [heads, turbans, torsos, legsL, legsR].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    group.add(m);
  });
  if (withWeapons) {
    spears.instanceMatrix.needsUpdate = true;
    group.add(spears);
  }
  if (eyes && arms) {
    eyes.instanceMatrix.needsUpdate = true;
    group.add(eyes, arms);
  }

  // Tall square war banners interspersed across the formation (Setau Kita signature!)
  const bannerStepC = Math.max(3, Math.floor(cols / 4));
  const bannerStepR = Math.max(3, Math.floor(rows / 2));
  const banners: THREE.Group[] = [];
  if (withWeapons) {
    for (let r = 1; r < rows; r += bannerStepR) {
      for (let c = 1; c < cols; c += bannerStepC) {
          const b = createSquareWarFlag(bannerColor, bannerLabel, distant ? 2.9 : 3.6);
        b.position.set(c * spacingX - halfW, 0, r * spacingZ - halfD);
        group.add(b);
        banners.push(b);
      }
    }
  }

  const update = (t: number, marchSpeed = 0) => {
    if (articulatedMarch) {
      for (let i = 0; i < marchOrigins.length; i++) {
        const { x, z, phase } = marchOrigins[i];
        const stride = Math.sin(t * 9 + phase) * Math.min(marchSpeed, 1) * 0.44;
        for (const [side, leg] of [[-1, legsL], [1, legsR]] as const) {
          const swing = stride * side;
          dummy.rotation.set(swing, facingY, 0, 'YXZ');
          dummy.position.set(
            x + forwardZ * side * 0.105 - forwardX * Math.sin(swing) * 0.24,
            0.48 - Math.cos(swing) * 0.24,
            z - forwardX * side * 0.105 - forwardZ * Math.sin(swing) * 0.24,
          );
          dummy.updateMatrix();
          leg.setMatrixAt(i, dummy.matrix);
          if (arms) {
            const armSwing = side === 1 && withWeapons ? -0.69 : -swing * 0.76;
            const forward = -Math.sin(armSwing) * 0.16;
            dummy.rotation.set(armSwing, facingY, side * 0.11, 'YXZ');
            dummy.position.set(
              x + forwardZ * side * 0.22 + forwardX * forward,
              0.88 - Math.cos(armSwing) * 0.16,
              z - forwardX * side * 0.22 + forwardZ * forward,
            );
            dummy.updateMatrix();
            arms.setMatrixAt(i * 2 + Number(side > 0), dummy.matrix);
          }
        }
      }
      legsL.instanceMatrix.needsUpdate = true;
      legsR.instanceMatrix.needsUpdate = true;
      if (arms) arms.instanceMatrix.needsUpdate = true;
    }
    const bob = articulatedMarch ? 0 : marchSpeed > 0 ? Math.abs(Math.sin(t * 7.5)) * 0.08 : Math.sin(t * 2.2) * 0.02;
    group.position.y = bob;
    banners.forEach((b, i) => {
      b.rotation.z = Math.sin(t * 3.5 + i * 0.7) * 0.05;
    });
  };

  return { group, update };
}

/**
 * Crisp square military flag on tall pole with bold emblem text (Setau Kita style).
 */
export function createSquareWarFlag(
  colorHex = 0xb91c1c,
  label = '',
  height = 3.5
): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, height, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.85 })
  );
  pole.position.y = height / 2;
  g.add(pole);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const hexStr = '#' + colorHex.toString(16).padStart(6, '0');
  ctx.fillStyle = hexStr;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 228);
  if (label) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 76px "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.65 })
  );
  flag.position.set(0.54, height - 0.56, 0);
  g.add(flag);

  return g;
}

/**
 * Floating rounded Name/Location Pill Sprite with downward pointer arrow (like LU BU / LOGISTIK KOTA).
 */
export function createNamePillSprite(
  text: string,
  bgColor = '#B91C1C',
  width = 2.6
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  const rx = 24;
  const ry = 18;
  const rw = 592;
  const rh = 112;
  const r = 56;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.lineTo(rx + rw - r, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
  ctx.lineTo(rx + rw, ry + rh - r);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
  ctx.lineTo(352, ry + rh);
  ctx.lineTo(320, ry + rh + 34);
  ctx.lineTo(288, ry + rh);
  ctx.lineTo(rx + r, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
  ctx.lineTo(rx, ry + r);
  ctx.quadraticCurveTo(rx, ry, rx + r, ry);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 40px "Montserrat", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 320, ry + rh / 2 + 2, 520);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })
  );
  sp.renderOrder = 999;
  sp.scale.set(width, width * (180 / 640), 1);
  return sp;
}

/**
 * Glowing Yellow Highlight Ring (like Reference Image 1 around LOGISTIK KOTA).
 */
export function createHighlightRing(radius = 2.4, color = 0xfacc15): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.22, radius, 40),
    new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  return ring;
}

/**
 * Sprawling Dense 3D Madinah City (60+ sandstone houses, palms, courtyard & walls).
 */
export function createDenseMadinahCity(seed = 808): THREE.Group {
  const g = new THREE.Group();
  const rng = mulberry32(seed);

  const houseWallMat = new THREE.MeshStandardMaterial({
    map: createSandstoneBrickTexture(2, 1),
    roughness: 0.86,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb9976c, roughness: 0.9 });
  const winMat = new THREE.MeshBasicMaterial({ map: createLatticeWindowTexture() });

  // City ground plaza
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: 0xd8be96, roughness: 0.92 })
  );
  plaza.position.y = 0.05;
  plaza.receiveShadow = true;
  g.add(plaza);

  // Perimeter low sandstone boundary walls with arched north gate
  const wallMat = new THREE.MeshStandardMaterial({
    map: createSandstoneBrickTexture(8, 2),
    roughness: 0.85,
  });
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 0.7), wallMat);
  wallLeft.position.set(-10.5, 1.1, -12);
  wallLeft.castShadow = true;
  addEdgeLines(wallLeft, 0x2a1f16, 30);
  g.add(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 0.7), wallMat);
  wallRight.position.set(10.5, 1.1, -12);
  wallRight.castShadow = true;
  addEdgeLines(wallRight, 0x2a1f16, 30);
  g.add(wallRight);

  // Corner watchtowers
  for (const tx of [-17.8, 17.8]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 3.6, 14), wallMat);
    tower.position.set(tx, 1.8, -12);
    tower.castShadow = true;
    addInkOutline(tower, 1.03);
    g.add(tower);
  }

  // Dense grid of 64 sandstone houses with central road & grand courtyard
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const houses = new THREE.InstancedMesh(boxGeo, houseWallMat, 72);
  const roofs = new THREE.InstancedMesh(boxGeo, roofMat, 72);
  houses.castShadow = true;
  houses.receiveShadow = true;

  const dummy = new THREE.Object3D();
  let hIdx = 0;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 12; col++) {
      const hx = -15.5 + col * 2.8 + (rng() - 0.5) * 0.35;
      const hz = -9.2 + row * 3.4 + (rng() - 0.5) * 0.35;
      // Leave central avenue & Masjid courtyard open
      if (Math.abs(hx) < 2.2 && hz < 3) continue;
      const w = 1.8 + rng() * 0.7;
      const h = 1.4 + rng() * 1.45;
      const d = 1.8 + rng() * 0.7;

      dummy.position.set(hx, h / 2 + 0.1, hz);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      houses.setMatrixAt(hIdx, dummy.matrix);

      dummy.position.set(hx, h + 0.18, hz);
      dummy.scale.set(w + 0.12, 0.18, d + 0.12);
      dummy.updateMatrix();
      roofs.setMatrixAt(hIdx, dummy.matrix);
      hIdx++;
      if (hIdx >= 72) break;
    }
    if (hIdx >= 72) break;
  }
  houses.count = hIdx;
  roofs.count = hIdx;
  houses.instanceMatrix.needsUpdate = true;
  roofs.instanceMatrix.needsUpdate = true;
  g.add(houses, roofs);

  // Central Grand Courtyard Landmark (respectful historical Masjid Nabawi courtyard silhouette)
  const masjidWall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.2, 4.6), houseWallMat);
  masjidWall.position.set(0, 1.2, 0.5);
  addEdgeLines(masjidWall, 0x1a1410, 30);
  g.add(masjidWall);
  const masjidWin = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), winMat);
  masjidWin.position.set(0, 1.25, -1.82);
  masjidWin.rotation.y = Math.PI;
  g.add(masjidWin);

  // Lush Date Palm groves framing the city & southern oasis
  for (let i = 0; i < 18; i++) {
    const px = -16 + (i % 9) * 4.0 + (rng() - 0.5) * 1.2;
    const pz = i < 9 ? 10.5 + rng() * 3.5 : -10.5 + (rng() - 0.5) * 18;
    if (Math.abs(px) < 16 && pz < 10 && pz > -10) continue;
    const palm = createDatePalm(3.4 + rng() * 1.4, seed + i * 13);
    palm.position.set(px, 0.08, pz);
    g.add(palm);
  }

  return g;
}

/**
 * Stylized smooth 3D warhorse with 2-segment articulated legs (Lu Bu reference style!).
 */
export interface WarHorseRig {
  group: THREE.Group;
  legs: THREE.Group[];
  neckGroup: THREE.Group;
  setGallop: (t: number, speed?: number) => void;
  setRearStop: (amount: number) => void;
}

export function createWarHorse(
  coatColor = 0x8b2e16,
  saddleColor = 0x991b1b
): WarHorseRig {
  const group = new THREE.Group();
  const grad = getToonGradientMap();
  const coatMat = new THREE.MeshToonMaterial({ color: coatColor, gradientMap: grad });
  const darkMat = new THREE.MeshToonMaterial({ color: 0x1a120e, gradientMap: grad });
  const saddleMat = new THREE.MeshToonMaterial({ color: saddleColor, gradientMap: grad });

  // Torso
  const bodyGeo = new THREE.CapsuleGeometry(0.37, 0.96, 12, 20);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, coatMat);
  body.position.set(0, 1.08, 0);
  body.castShadow = true;
  addInkOutline(body, 1.04);
  group.add(body);

  // Saddle blanket
  const saddleGeo = new THREE.CylinderGeometry(
    0.39,
    0.4,
    0.58,
    18,
    1,
    true,
    -Math.PI * 0.68,
    Math.PI * 1.36
  );
  saddleGeo.rotateX(Math.PI / 2);
  const saddle = new THREE.Mesh(saddleGeo, saddleMat);
  saddle.position.set(0, 1.1, -0.02);
  group.add(saddle);

  // Neck + Sculpted Head + Ears + Eyes + Muzzle
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.28, 0.5);
  group.add(neckGroup);

  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.48, 10, 14), coatMat);
  neck.position.set(0, 0.25, 0.14);
  neck.rotation.x = 0.45;
  addInkOutline(neck, 1.05);
  neckGroup.add(neck);

  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.34, 10, 14), coatMat);
  head.position.set(0, 0.52, 0.38);
  head.rotation.x = 1.28;
  addInkOutline(head, 1.05);
  neckGroup.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), darkMat);
  muzzle.position.set(0, 0.46, 0.58);
  neckGroup.add(muzzle);

  for (const ex of [-0.08, 0.08]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), coatMat);
    ear.position.set(ex, 0.68, 0.26);
    neckGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), darkMat);
    eye.position.set(ex * 1.5, 0.56, 0.42);
    neckGroup.add(eye);
  }

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.52, 0.14), darkMat);
  mane.position.set(0, 0.32, 0.02);
  mane.rotation.x = 0.45;
  neckGroup.add(mane);

  // Tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.58, 8), darkMat);
  tail.position.set(0, 0.88, -0.74);
  tail.rotation.x = Math.PI + 0.25;
  group.add(tail);

  // 4 Articulated 2-segment Legs (upper thigh + lower shin + hoof!)
  const legCoords: [number, number][] = [
    [-0.19, 0.4],
    [0.19, 0.4],
    [-0.19, -0.42],
    [0.19, -0.42],
  ];
  const legs = legCoords.map(([lx, lz]) => {
    const hip = new THREE.Group();
    hip.position.set(lx, 0.94, lz);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.46, 10), coatMat);
    upper.position.y = -0.23;
    upper.castShadow = true;
    addInkOutline(upper, 1.06);
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.y = -0.46;
    knee.name = 'knee';
    hip.add(knee);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.44, 10), coatMat);
    lower.position.y = -0.22;
    lower.castShadow = true;
    addInkOutline(lower, 1.06);
    knee.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.08, 8), darkMat);
    hoof.position.y = -0.44;
    knee.add(hoof);

    group.add(hip);
    return hip;
  });

  const setGallop = (t: number, speed = 8.5) => {
    const ph = t * speed;
    const angles = [Math.sin(ph), Math.sin(ph + 0.55), Math.sin(ph + Math.PI), Math.sin(ph + Math.PI + 0.55)];
    legs.forEach((hip, i) => {
      hip.rotation.x = angles[i] * 0.58;
      const knee = hip.getObjectByName('knee');
      if (knee) knee.rotation.x = Math.max(0, -angles[i]) * 0.65;
    });
    group.position.y = Math.abs(Math.sin(ph)) * 0.12;
    neckGroup.rotation.x = Math.sin(ph) * 0.12;
  };

  const setRearStop = (amount: number) => {
    group.rotation.x = -amount * 0.48;
    legs[0].rotation.x = -amount * 0.95;
    legs[1].rotation.x = -amount * 0.8;
    const k0 = legs[0].getObjectByName('knee');
    const k1 = legs[1].getObjectByName('knee');
    if (k0) k0.rotation.x = amount * 1.1;
    if (k1) k1.rotation.x = amount * 0.95;
    legs[2].rotation.x = amount * 0.35;
    legs[3].rotation.x = amount * 0.35;
    neckGroup.rotation.x = -amount * 0.22;
  };

  return { group, legs, neckGroup, setGallop, setRearStop };
}

/**
 * War banner / pennant on wooden pole.
 */
export function createWarBanner(color = 0xb91c1c, height = 3.2): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, height, 10),
    new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.85 })
  );
  pole.position.y = height / 2;
  addInkOutline(pole, 1.08);
  g.add(pole);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.6 })
  );
  finial.position.y = height + 0.04;
  addInkOutline(finial, 1.08);
  g.add(finial);

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.15, -0.14);
  shape.lineTo(0.92, -0.34);
  shape.lineTo(1.15, -0.54);
  shape.lineTo(0, -0.68);
  shape.closePath();

  const cloth = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color, roughness: 0.72, side: THREE.DoubleSide })
  );
  cloth.position.set(0.03, height - 0.12, -0.012);
  addEdgeLines(cloth, 0x111111, 25);
  g.add(cloth);

  return g;
}

/**
 * Handheld iron pickaxe for attaching directly to BeanCharacter.rightHandGroup.
 */
export function createPickaxeMesh(): THREE.Group {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.92, 10),
    new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.82 })
  );
  handle.position.y = 0.25;
  addInkOutline(handle, 1.08);
  g.add(handle);

  const headMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.55 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.085, 0.085), headMat);
  head.position.set(0, 0.68, 0);
  addInkOutline(head, 1.06);
  g.add(head);

  const tipL = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), headMat);
  tipL.rotation.z = Math.PI / 2;
  tipL.position.set(-0.36, 0.66, 0);
  g.add(tipL);

  const tipR = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), headMat);
  tipR.rotation.z = -Math.PI / 2;
  tipR.position.set(0.36, 0.66, 0);
  g.add(tipR);

  return g;
}

/**
 * Woven dirt basket for attaching to BeanCharacter.chestPropGroup.
 */
export function createDirtBasketMesh(): THREE.Group {
  const g = new THREE.Group();
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.16, 0.24, 14),
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.88 })
  );
  addInkOutline(basket, 1.05);
  g.add(basket);

  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.92 })
  );
  mound.position.y = 0.08;
  g.add(mound);

  return g;
}

/**
 * Handheld spear for warriors (attach to rightHandGroup).
 */
export function createSpearMesh(length = 1.85): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.022, length, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
  );
  shaft.position.y = length * 0.25;
  addInkOutline(shaft, 1.08);
  g.add(shaft);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.26, 6),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.7 })
  );
  tip.position.y = length * 0.75 + 0.12;
  addInkOutline(tip, 1.08);
  g.add(tip);

  return g;
}

/**
 * Bedouin desert war tent (can tilt/blow in storm).
 */
export function createDesertTent(color = 0x7c2d12, stripeColor = 0xfef3c7): THREE.Group {
  const g = new THREE.Group();
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 1.65, 6),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 })
  );
  roof.position.y = 1.48;
  roof.castShadow = true;
  roof.receiveShadow = true;
  addInkOutline(roof, 1.03);
  g.add(roof);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(1.68, 1.82, 0.72, 6),
    new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.88 })
  );
  wall.position.y = 0.36;
  wall.castShadow = true;
  wall.receiveShadow = true;
  addInkOutline(wall, 1.03);
  g.add(wall);

  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.85),
    new THREE.MeshBasicMaterial({ color: 0x160d08 })
  );
  door.position.set(0, 0.44, 1.56);
  g.add(door);

  return g;
}

/**
 * Cast-iron cooking cauldron (for Jabir's kitchen & storm scene).
 */
export function createCookingCauldron(withStew = true): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.55, metalness: 0.45 });
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), potMat);
  pot.scale.set(1.0, 0.82, 1.0);
  pot.position.y = 0.34;
  pot.castShadow = true;
  addInkOutline(pot, 1.05);
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 20), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.58;
  g.add(rim);

  if (withStew) {
    const stew = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 18),
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0x92400e,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      })
    );
    stew.rotation.x = -Math.PI / 2;
    stew.position.y = 0.56;
    g.add(stew);
  }
  return g;
}

/**
 * Stylized date palm tree for Madinah oases & skyline.
 */
export function createDatePalm(height = 4.2, seed = 11): THREE.Group {
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.9 });

  const segs = 7;
  let curY = 0;
  let curX = 0;
  for (let i = 0; i < segs; i++) {
    const segH = height / segs;
    const rBot = 0.22 - i * 0.015;
    const rTop = 0.2 - i * 0.015;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.05, 8), trunkMat);
    seg.position.set(curX, curY + segH / 2, 0);
    seg.rotation.z = -0.05 * i;
    seg.castShadow = true;
    addInkOutline(seg, 1.05);
    g.add(seg);
    curY += segH * 0.94;
    curX += 0.04 * i;
  }

  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x2f7d32,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + rng() * 0.2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.0, 5), frondMat);
    frond.scale.set(1.0, 1.0, 0.16);
    frond.position.set(curX + Math.cos(ang) * 0.85, curY + 0.05, Math.sin(ang) * 0.85);
    frond.rotation.y = -ang;
    frond.rotation.z = -Math.PI * 0.62;
    frond.castShadow = true;
    g.add(frond);
  }

  return g;
}

/**
 * Sandstone/mudbrick Madinah house with glowing lattice windows.
 */
export function createMadinahHouse(w = 3.2, h = 2.6, d = 2.8): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: createSandstoneBrickTexture(2, 2),
    roughness: 0.88,
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  box.position.y = h / 2;
  box.castShadow = true;
  box.receiveShadow = true;
  addInkOutline(box, 1.022);
  g.add(box);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.26, d + 0.14), wallMat);
  parapet.position.y = h + 0.13;
  addEdgeLines(parapet, 0x1a1410, 30);
  g.add(parapet);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.38, 0.08),
    new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(), roughness: 0.82 })
  );
  door.position.set(0, 0.69, d / 2 + 0.02);
  addEdgeLines(door, 0x111111, 25);
  g.add(door);

  const winMat = new THREE.MeshBasicMaterial({ map: createLatticeWindowTexture() });
  for (const wx of [-w * 0.28, w * 0.28]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.62), winMat);
    win.position.set(wx, h * 0.64, d / 2 + 0.03);
    g.add(win);
  }
  return g;
}

/**
 * Builds the continuous Northern Madinah Khandaq trench terrain with optional Cyan X-Ray mode.
 */
export interface TrenchTerrainHandle {
  group: THREE.Group;
  setXRayMode: (blend: number) => void;
  height: (x: number, z: number) => number;
}

export function createKhandaqTrenchTerrain(lengthX = 56): TrenchTerrainHandle {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(-34, -4.5);
  shape.lineTo(-34, 0);
  shape.lineTo(-2.6, 0);
  shape.lineTo(-1.85, -3.1);
  shape.lineTo(1.85, -3.1);
  shape.lineTo(2.6, 0);
  shape.lineTo(3.5, 1.65);
  shape.lineTo(5.0, 1.65);
  shape.lineTo(6.4, 0);
  shape.lineTo(34, 0);
  shape.lineTo(34, -4.5);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: lengthX,
    bevelEnabled: false,
    steps: 1,
  });
  extrudeGeo.translate(0, 0, -lengthX / 2);
  extrudeGeo.rotateY(-Math.PI / 2);

  const center = (x: number) => Math.sin(x * 0.19) * 0.54 + Math.sin(x * 0.42) * 0.21;
  const height = (x: number, z: number) => {
    const side = z - center(x);
    const depth = 3.05 + Math.sin(x * 0.31) * 0.17;
    const wall = THREE.MathUtils.smoothstep(Math.abs(side), 1.26, 2.76 + Math.sin(x * 0.43) * 0.30);
    const berm = 1.50 * THREE.MathUtils.smoothstep(z, 2.62, 3.72) * (1 - THREE.MathUtils.smoothstep(z, 4.8, 7.5));
    const ripple = (Math.sin(x * 4.28 + z * 6.12) + Math.cos(x * 5.03 - z * 2.9)) * 0.045;
    return (wall - 1) * depth + berm + ripple + Math.sin(x * 0.78 + z * 3.6) * 0.07;
  };
  const longitudinal = Math.min(230, Math.ceil(lengthX * 3.4));
  const lateral = 86;
  const geometry = new THREE.PlaneGeometry(1, 1, longitudinal, lateral);
  const points = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  const colors = new Float32Array(points.count * 3);
  const tint = new THREE.Color();
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) * lengthX * 1.15;
    const span = -points.getY(i) * 2;
    const z = Math.sign(span) * Math.abs(span) ** 2.6 * 19 + span ** 7 * lengthX * 0.31 + center(x);
    const y = height(x, z);
    points.setXYZ(i, x, y, z);
    uv.setXY(i, x / 6.2, z / 5.7);
    const bed = THREE.MathUtils.smoothstep(Math.abs(z - center(x)), 1.45, 3.25);
    const strata = Math.sin(x * 0.75 + y * 13) * 0.05 + Math.sin(z * 5.13 - x * 8.93) * 0.05;
    tint.setHSL(0.073 + bed * 0.013, 0.19, 0.57 + bed * 0.26 + strata);
    tint.toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const earth = createEarthyDirtTexture().clone();
  earth.wrapS = earth.wrapT = THREE.RepeatWrapping;
  earth.repeat.set(1.2, 1.2);
  const sand = createSandTexture().clone();
  sand.wrapS = sand.wrapT = THREE.RepeatWrapping;
  sand.repeat.set(1.04, 1.04);
  const solidMat = new THREE.MeshStandardMaterial({
    map: sand, bumpMap: earth, bumpScale: 0.115, vertexColors: true, roughness: 0.98,
    transparent: true,
    opacity: 1.0,
  });
  const terrainMesh = new THREE.Mesh(geometry, solidMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  group.add(terrainMesh);

  const xrayMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const xrayMesh = new THREE.Mesh(extrudeGeo, xrayMat);
  xrayMesh.visible = false;
  xrayMesh.scale.set(1.001, 1.002, 1.001);
  group.add(xrayMesh);

  const xrayEdgesGeo = new THREE.EdgesGeometry(extrudeGeo, 14);
  const xrayEdgesMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
  });
  const xrayEdges = new THREE.LineSegments(xrayEdgesGeo, xrayEdgesMat);
  xrayEdges.visible = false;
  group.add(xrayEdges);

  const setXRayMode = (blend: number) => {
    const b = Math.max(0, Math.min(1, blend));
    solidMat.opacity = 1.0 - b * 0.72;
    solidMat.depthWrite = b < 0.2;
    xrayMesh.visible = xrayEdges.visible = b > 0;
    xrayMat.opacity = b * 0.34;
    xrayEdgesMat.opacity = b * 0.98;
  };

  return { group, setXRayMode, height };
}

/**
 * Deterministic desert wind & sand-streak particle system for Chapter 5 storm.
 */
export interface StormWindHandle {
  group: THREE.Group;
  update: (t: number, intensity: number) => void;
}

export function createStormWindSystem(count = 160): StormWindHandle {
  const group = new THREE.Group();
  const rng = mulberry32(7741);
  const streakGeo = new THREE.BoxGeometry(1.8, 0.04, 0.04);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xe2d5c3,
    transparent: true,
    opacity: 0.5,
  });

  const items: { mesh: THREE.Mesh; x0: number; y0: number; z0: number; speed: number }[] = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(streakGeo, streakMat);
    const x0 = (rng() - 0.5) * 44;
    const y0 = 0.3 + rng() * 7.5;
    const z0 = (rng() - 0.5) * 32;
    const speed = 11 + rng() * 14;
    m.scale.x = 0.6 + rng() * 1.4;
    group.add(m);
    items.push({ mesh: m, x0, y0, z0, speed });
  }

  const update = (t: number, intensity: number) => {
    group.visible = intensity > 0.02;
    streakMat.opacity = 0.55 * intensity;
    for (const it of items) {
      const span = 44;
      const x = (((it.x0 + t * it.speed * (0.5 + intensity)) % span) + span) % span - span / 2;
      it.mesh.position.set(x, it.y0 + Math.sin(t * 4 + it.z0) * 0.22, it.z0);
      it.mesh.rotation.z = -0.14 * intensity;
    }
  };

  return { group, update };
}

/**
 * Lived-in sandstone Majelis / house interior room.
 */
export function createMajelisRoom(w = 12, h = 5.2, d = 9): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: createSandstoneBrickTexture(4, 2),
    roughness: 0.86,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture(),
    roughness: 0.82,
  });

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.16, d),
    new THREE.MeshStandardMaterial({ color: 0xd9c2a3, roughness: 0.9 })
  );
  floor.position.y = -0.08;
  floor.receiveShadow = true;
  g.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.35), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  backWall.receiveShadow = true;
  addEdgeLines(backWall, 0x1a1410, 30);
  g.add(backWall);

  for (const sx of [-w / 2, w / 2]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.35, h, d), wallMat);
    sw.position.set(sx, h / 2, 0);
    sw.receiveShadow = true;
    addEdgeLines(sw, 0x1a1410, 30);
    g.add(sw);
  }

  for (let i = -2; i <= 2; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.28), woodMat);
    beam.position.set(0, h - 0.25, i * (d * 0.18));
    addEdgeLines(beam, 0x1a1410, 30);
    g.add(beam);
  }

  const winMat = new THREE.MeshBasicMaterial({ map: createLatticeWindowTexture() });
  for (const wx of [-w * 0.26, 0, w * 0.26]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.45), winMat);
    win.position.set(wx, h * 0.56, -d / 2 + 0.2);
    g.add(win);
  }

  return g;
}
