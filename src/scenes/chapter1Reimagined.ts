import * as THREE from 'three';
import type { HudCue } from '../HudOverlay';
import { BeanCharacter } from '../three/BeanCharacter';
import { dressHijazActor } from '../three/HijazDress';
import { loadChapterHorses } from '../three/ChapterHorse';
import { createSatelliteMiddleEastTexture } from '../three/extraTextures';
import { createScrollMesh, type SceneController } from '../three/sharedHelpers';
import { createSkyTexture, createWoodPlankTexture, mulberry32 } from '../three/textures';
import { gritTexture, lookToward, makeMadinahNeighborhoods, makeSurveySheet, reachRight } from './khandaqDetail';
import { ridge } from './khandaqDirection';
import { makeCampProps, makeDigDebris, makeExcavation, makePavilion, makeScrub, makeValleyReserves } from './khandaqCinematic';
import {
  addBrightDesertBackdrop,
  applyDirectorShots,
  createDatePalm,
  createDirtBasketMesh,
  createDesertTent,
  createHighlightRing,
  createInstancedBeanArmy,
  createNamePillSprite,
  createPickaxeMesh,
  type DirectorShot,
} from './khandaqProps';

type Point = DirectorShot['posStart'];
type Place = 'valley' | 'city' | 'council' | 'trench' | 'map' | 'camp';
type Shot = DirectorShot & {
  place: Place;
  fov: number;
  follow?: 'envoy' | 'messenger';
  rail?: THREE.CubicInterpolant;
};
type CameraKey = [time: number, position: Point, target: Point, fov: number];
const origin: Record<Place, Point> = {
  valley: [0, 0, 0],
  city: [32, 0, 0],
  council: [31, 0, 20],
  trench: [0, 0, 35],
  map: [47, 0, -24],
  camp: [-20, 0, -25],
};

function shot(place: Place, start: number, end: number, position: Point, to: Point, target: Point, aim = target, fov = 42, follow?: Shot['follow']): Shot {
  const offset = (p: Point): Point => [p[0] + origin[place][0], p[1], p[2] + origin[place][2]];
  return { place, start, end, fov, follow, posStart: offset(position), posEnd: offset(to), lookStart: offset(target), lookEnd: offset(aim) };
}

function railShot(place: Place, keys: CameraKey[]): Shot {
  const [start, position, target, fov] = keys[0];
  const [end, to, aim] = keys[keys.length - 1];
  const [x, , z] = origin[place];
  const times = Float64Array.from(keys, ([time]) => time);
  const values = Float64Array.from(keys.flatMap(([, p, l, lens]) => [
    p[0] + x, p[1], p[2] + z, l[0] + x, l[1], l[2] + z, lens,
  ]));
  return {
    ...shot(place, start, end, position, to, target, aim, fov),
    rail: new THREE.CubicInterpolant(times, values, 7),
  };
}

const defendersStart = 12.82;
const defendersEnd = 16.85;
const coalitionMarch = 69.52;
// Cue the map to the spoken group names in chapter-01.wav.
const coalitionRoutes = [
  { label: 'QURAISY', color: '#ae4636', x: -1.85, z: 2.30, start: 1883 / 30 },
  { label: 'GHATAFAN', color: '#986220', x: 2.85, z: 0.70, start: 1907 / 30 },
  { label: 'KABILAH LAIN', color: '#79508d', x: 2.27, z: -2.15, start: 1935 / 30 },
];
const coalitionOverview = 1992 / 30;

const coalitionCloseups = coalitionRoutes.map(({x, z, start}, index) => {
  const end = coalitionRoutes[index + 1]?.start ?? coalitionOverview;
  const towardMadinah = x >= 0 ? -1 : 1;
  return shot('map', start, end,
    [x + 0.24, 3.03, z + 1.54], [x + towardMadinah * 0.39, 2.62, z + 0.97],
    [x + towardMadinah * 0.30, 0.66, z - 0.08], [x + towardMadinah * 0.54, 0.64, z - 0.13], 43);
});

const shots = [
  railShot('valley', [
    [0, [-3.85, 0.38, 3.55], [-6.0, 0.52, 0.60], 42],
    [0.86, [-3.34, 0.59, 3.7], [-5.23, 0.84, 0.54], 43],
    [2.16, [-2.10, 4.3, 7.95], [-7.6, 0.65, -1.8], 52],
    [3.80, [-0.86, 3.55, 7.02], [-6.55, 1.07, -0.75], 49],
    [5.38, [-1.9, 1.56, 4.08], [-2.74, 1.28, 0.28], 42],
    [7.11, [1.45, 2.41, 5.22], [-0.02, 1.34, 0.48], 45],
    [8.67, [3.21, 5.60, 8.4], [-5.1, 0.93, -3.8], 49],
    [9.58, [2.90, 14.1, 13.8], [-10.4, 0.35, -6.8], 52],
    [10.96, [0.22, 21.9, 15.2], [-12.2, 0.29, -8.8], 53],
    [defendersStart, [-5.4, 26.2, 13.6], [-13.7, 0.16, -9.7], 54],
  ]),
  railShot('city', [
    [defendersStart, [-25.50, 1.33, 0.07], [-17.6, 1.16, -3.84], 54],
    [13.29, [-26.50, 1.38, -0.09], [-18.7, 1.16, 2.1], 54],
    [13.86, [-27.70, 1.80, 0.11], [-20.6, 1.04, 5.12], 53],
    [14.35, [-29.00, 5.03, 1.55], [-24.2, 0.50, 4.60], 51],
    [15.08, [-33.2, 22.7, 5.85], [-34.70, 0.13, 0.66], 55],
    [15.80, [-36.3, 29.9, 9.62], [-36.25, 0.04, 0.25], 56],
    [defendersEnd, [-39.8, 32.6, 10.2], [-36.7, 0.04, -0.5], 54],
  ]),
  railShot('city', [
    [defendersEnd, [-13.6, 2.42, 7.70], [-10.95, 1.08, 3.65], 44],
    [18.12, [-12.85, 2.08, 6.72], [-10.4, 1.15, 3.38], 42],
    [19.93, [-11.58, 1.55, 5.63], [-9.69, 1.30, 3.35], 40],
  ]),
  shot('council', 19.93, 22.7, [3.03, 1.95, 4.9], [2.86, 1.91, 4.68], [-0.62, 0.98, -0.05], [-0.30, 1.02, -0.17], 49),
  shot('council', 22.7, 25.2, [1.31, 1.68, 2.71], [0.57, 1.43, 1.88], [-0.69, 1.31, -0.95], [-0.40, 1.35, -0.67], 36),
  shot('council', 25.2, 27.74, [-2.31, 1.69, 1.67], [-1.55, 1.54, 1.20], [0.72, 1.27, -0.64], [0.83, 1.34, -0.67], 37),
  shot('council', 27.74, 30.7, [0.58, 2.59, 1.99], [0.48, 2.54, 1.33], [0.0, 0.88, -0.19], [-0.16, 0.74, -0.16], 40),
  shot('council', 30.7, 33.90, [0.08, 2.78, 0.85], [-0.22, 2.34, 0.56], [-0.20, 0.73, -0.20], [0.22, 0.73, -0.20], 36),
  railShot('trench', [
    [33.90, [2.78, 0.30, 0.48], [-1.26, -0.81, -0.10], 43],
    [34.48, [1.90, -0.45, 0.39], [-1.18, -1.03, -0.18], 40],
    [35.26, [1.07, -0.76, 0.35], [-1.04, -1.21, -0.23], 38],
    [35.85, [0.49, 0.45, 0.74], [-1.45, -0.68, -0.38], 41],
    [36.47, [-0.43, 3.72, 2.82], [-4.05, -0.36, -0.57], 48],
    [37.20, [1.90, 6.0, 4.86], [-6.42, -0.39, -0.63], 50],
    [38.50, [6.90, 8.95, 6.95], [-8.4, -0.19, -0.67], 53],
    [40.14, [12.40, 11.20, 7.35], [-10.0, -0.09, -0.70], 52],
    [41.82, [16.20, 12.30, 5.25], [-11.0, -0.04, -0.87], 51],
  ]),
  railShot('council', [
    [41.82, [-2.20, 2.16, 3.73], [-0.65, 1.23, -0.58], 43],
    [43.03, [-1.76, 1.88, 3.17], [-0.45, 1.29, -0.65], 40],
    [44.31, [-1.25, 1.63, 2.72], [-0.33, 1.28, -0.65], 36],
    [46.55, [-0.67, 1.57, 2.43], [-0.28, 1.27, -0.67], 34],
  ]),
  shot('city', 46.55, 48.6, [3.4, 20.8, 29.8], [5.4, 19.4, 28.6], [12.5, 0.0, -0.15], [13, 0.2, -0.6], 52),
  shot('city', 48.6, 51.11, [-7.9, 1.63, -0.20], [-4.8, 1.57, 0.47], [9.7, 1.03, 1.40], [12.6, 0.98, 1.65], 58),
  shot('camp', 51.11, 53.98, [-3.9, 1.35, 2.9], [-2.95, 1.52, 3.05], [-2.68, 1.13, 0.37], [-2.42, 1.13, 0.13], 49, 'envoy'),
  shot('camp', 53.98, 56.46, [-1.6, 2.03, 3.55], [-1.44, 1.84, 3.48], [-0.27, 1.01, -0.06], undefined, 46),
  shot('camp', 56.46, 58.30, [0.0, 1.45, 1.75], [0.25, 1.35, 1.63], [-0.25, 0.98, -0.04], undefined, 39),
  railShot('camp', [
    [58.30, [1.84, 1.77, 3.96], [0.44, 1.19, -0.23], 43],
    [59.54, [1.45, 1.55, 3.30], [0.37, 1.10, -0.30], 38],
    [60.96, [1.21, 1.57, 2.99], [0.41, 1.26, -0.29], 37],
    [coalitionRoutes[0].start, [1.58, 1.83, 3.32], [0.03, 1.21, -0.20], 41],
  ]),
  ...coalitionCloseups,
  railShot('map', [
    [coalitionOverview, [2.65, 5.95, 3.10], [0.43, 0.59, -0.33], 49],
    [67.43, [1.09, 7.65, 3.47], [0.12, 0.59, -0.24], 51],
    [68.38, [0.12, 6.89, 2.75], [-0.30, 0.61, -0.05], 48],
    [coalitionMarch, [-0.67, 4.25, 1.82], [-0.47, 0.63, 0.02], 44],
  ]),
  railShot('valley', [
    [coalitionMarch, [6.3, 6.3, 16.8], [-13.9, 0.72, -5.3], 51],
    [70.82, [8.15, 12.9, 20.5], [-20.8, 0.59, -7.5], 52],
    [72.23, [7.67, 22.8, 22.6], [-23.9, 0.49, -9.3], 55],
    [73.18, [3.0, 24.25, 22.4], [-26.1, 0.39, -10.0], 49],
    [74.96, [-1.8, 23.6, 19.1], [-28.5, 0.42, -10.8], 54],
  ]),
  railShot('map', [
    [74.96, [3.62, 6.88, 4.86], [0.28, 0.57, -0.30], 54],
    [76.43, [2.38, 6.21, 3.79], [0.20, 0.58, -0.46], 53],
    [77.97, [0.72, 7.36, 3.02], [0.10, 0.58, -0.16], 48],
    [79.45, [-0.37, 6.34, 2.83], [-0.28, 0.59, -0.09], 47],
    [80.79, [-1.23, 4.93, 2.48], [-0.47, 0.62, 0.0], 44],
    [82.12, [-1.51, 4.24, 1.98], [-0.47, 0.62, 0.0], 41],
  ]),
  shot('city', 82.12, 83.72, [-13.91, 1.35, 6.85], [-13.65, 1.34, 6.75], [-12.17, 1.17, 3.8], undefined, 39, 'messenger'),
  shot('city', 83.72, 85.65, [-10.15, 1.66, 6.62], [-10.02, 1.62, 6.37], [-10.40, 0.98, 3.57], undefined, 37),
  shot('city', 85.65, 87.90, [-10.06, 1.42, 6.02], [-9.44, 1.55, 5.48], [-9.79, 1.07, 3.32], [-9.60, 1.31, 3.29], 35),
  shot('city', 87.90, 90.16, [-11.65, 1.74, 5.65], [-11.40, 1.93, 5.32], [-7.50, 1.30, -0.34], undefined, 49),
  railShot('city', [
    [90.16, [-12.40, 5.25, 9.6], [-9.98, 1.0, -2.65], 49],
    [91.02, [-13.4, 11.85, 14.8], [-15.8, 0.65, -1.4], 53],
    [92.08, [-12.1, 21.8, 19.3], [-17.0, 0.4, 0.10], 56],
    [94, [-7.5, 28.2, 25.2], [-13.7, 0.15, 0.9], 56],
  ]),
];

const stone = new THREE.MeshStandardMaterial({color: 0x9f856c, roughness: 0.96});
const wood = new THREE.MeshStandardMaterial({color: 0x513421, roughness: 0.92});
const clamp = (n: number) => THREE.MathUtils.clamp(n, 0, 1);
const ease = (n: number) => THREE.MathUtils.smoothstep(n, 0, 1);

function stepProgress(elapsed: number, duration: number) {
  const u = clamp(elapsed / duration);
  const ramp = 0.12;
  if (u < ramp) return u ** 2 / (2 * ramp * (1 - ramp));
  if (u > 1 - ramp) return 1 - (1 - u) ** 2 / (2 * ramp * (1 - ramp));
  return (u - ramp / 2) / (1 - ramp);
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function person(armor: ConstructorParameters<typeof BeanCharacter>[0]['armor'], x: number, z: number, yaw: number) {
  const actor = new BeanCharacter({armor, headgear: 'none', expression: 'focused'});
  actor.root.position.set(x, 0, z);
  actor.root.rotation.y = yaw;
  return actor;
}

function stones(count: number, seed: number, width: number, depth: number, offsetZ = 0) {
  const random = mulberry32(seed);
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const rocks = new THREE.InstancedMesh(geo, stone, count);
  const transform = new THREE.Object3D();
  for (let index = 0; index < count; index++) {
    const size = 0.06 + random() ** 3 * 0.51;
    transform.position.set((random() - 0.5) * width, size * 0.19, (random() - 0.5) * depth + offsetZ);
    transform.rotation.set(random(), random() * 6, random());
    transform.scale.set(size * (1.1 + random()), size * 0.5, size);
    transform.updateMatrix();
    rocks.setMatrixAt(index, transform.matrix);
    rocks.setColorAt(index, new THREE.Color().setHSL(0.09, 0.17, 0.48 + random() * 0.29));
  }
  rocks.receiveShadow = true;
  return rocks;
}


function sandTexture() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 512;
  const ctx = tile.getContext('2d')!;
  const rng = mulberry32(301);
  ctx.fillStyle = '#d9c0a3';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 22000; i++) {
    const size = 0.55 + rng() ** 6 * 2.6;
    ctx.fillStyle = rng() > 0.46 ? 'rgba(255,241,219,0.17)' : 'rgba(85,65,47,0.12)';
    ctx.fillRect(rng() * 512, rng() * 512, size * 1.8, size);
  }
  const texture = new THREE.CanvasTexture(tile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(24, 24);
  texture.anisotropy = 4;
  return texture;
}

function dustCloud() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
  gradient.addColorStop(0, 'rgba(222,187,134,0.8)');
  gradient.addColorStop(0.45, 'rgba(222,187,134,0.36)');
  gradient.addColorStop(1, 'rgba(222,187,134,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const root = new THREE.Group();
  const puffs = Array.from({length: 15}, () => {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({map, transparent: true, depthWrite: false}));
    root.add(puff);
    return puff;
  });
  return {root, update(t: number, x: number, z: number) {
    puffs.forEach((puff, index) => {
      const u = ((t * 0.87 + index / puffs.length) % 1 + 1) % 1;
      puff.position.set(x - 0.8 - u * 2.3, 0.09 + u * 0.4, z + Math.sin(index * 3.6) * 0.4 + u * 0.34);
      puff.scale.setScalar(0.2 + u * 1.35);
      puff.material.opacity = (1 - u) * 0.32;
    });
  }};
}

export async function buildReimaginedChapter1(): Promise<SceneController> {
  const horses = await loadChapterHorses();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(41, 16 / 9, 0.1, 280);
  const {ground, sunLight} = addBrightDesertBackdrop(scene, 'day');
  const oldGround = ground.material as THREE.Material;
  const terrainMap = sandTexture();
  const closeGrain = gritTexture(314, 25);
  const terrainMaterial = new THREE.MeshStandardMaterial({color: 0xa78b72, map: terrainMap, bumpMap: closeGrain, bumpScale: 0.092, roughness: 0.99});
  ground.material = terrainMaterial;
  oldGround.dispose();
  scene.children.filter((obj) => obj instanceof THREE.Mesh && obj.geometry instanceof THREE.ConeGeometry)
    .forEach((obj) => scene.remove(obj));
  const sky = scene.children.find((object) => object instanceof THREE.Mesh && object.geometry instanceof THREE.SphereGeometry);
  const skyMaterial = sky instanceof THREE.Mesh && sky.material instanceof THREE.MeshBasicMaterial ? sky.material : null;
  const daylight = skyMaterial?.map ?? null;
  const twilight = createSkyTexture('twilight');
  if (skyMaterial) {
    skyMaterial.fog = false;
    skyMaterial.toneMapped = false;
  }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3.05, 24, 14), new THREE.MeshBasicMaterial({color: 0xffead3, fog: false, toneMapped: false}));
  moon.position.set(2, 22, -119);
  scene.add(moon);
  const fog = new THREE.FogExp2(0xbbab9c, 0.011);
  scene.fog = fog;
  const ambient = scene.children.find((object): object is THREE.AmbientLight => object instanceof THREE.AmbientLight);
  const bounce = scene.children.find((object): object is THREE.HemisphereLight => object instanceof THREE.HemisphereLight);
  scene.add(ridge(73, 12, 0x70635b, 19), ridge(102, 22, 0x827971, 36), ridge(141, 32, 0x968b84, 59));
  sunLight.position.set(-24, 35, 15);
  sunLight.intensity = 1.75;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.normalBias = 0.045;
  sunLight.shadow.camera.left = -25;
  sunLight.shadow.camera.right = 25;
  sunLight.shadow.camera.top = 25;
  sunLight.shadow.camera.bottom = -25;
  sunLight.shadow.camera.updateProjectionMatrix();
  scene.add(sunLight.target);

  const sets = {} as Record<Place, THREE.Group>;
  for (const place of Object.keys(origin) as Place[]) {
    const group = new THREE.Group();
    group.position.set(...origin[place]);
    scene.add(group);
    sets[place] = group;
  }

  const valley = sets.valley;
  const armies = [
    {x: -14.5, z: 0.25, color: 0x895345, seed: 17},
    {x: -15.8, z: -12.4, color: 0x83705a, seed: 67},
    {x: -20.4, z: -25, color: 0x685c52, seed: 341},
  ].map(({x, z, color, seed}) => {
    const army = createInstancedBeanArmy({rows: 15, cols: 18, spacingX: 0.82, spacingZ: 0.83, torsoColor: color, turbanColor: 0xdbcaad, bannerColor: color, facingY: Math.PI / 2, seed, articulatedMarch: true, hijazDress: seed === 17 ? 'mail' : seed === 67 ? 'leather' : 'cloth'});
    army.group.position.set(x, 0, z);
    return { ...army, x };
  });
  const reserves = makeValleyReserves();
  valley.add(reserves.group, ...armies.map((army) => army.group), stones(130, 14, 44, 5, 7.2));
  valley.add(makeScrub([
    {x: 0, z: 6.1, rx: 22, rz: 3.8, count: 470},
    {x: -9, z: -19, rx: 34, rz: 7, count: 420},
    {x: -16, z: 13, rx: 43, rz: 6.5, count: 530},
  ], 23));
  const lowDust = Array.from({length: 7}, (_, index) => {
    const cloud = dustCloud();
    valley.add(cloud.root);
    return { cloud, x: -7.8 - index * 6, z: -3 - index * 3.2 };
  });
  const horseStarts: Point[] = [[-5.9, 0, -2.35], [-6, 0, 0.45], [-8.4, 0, 2.65]];
  const dust = horses.map(() => dustCloud());
  horses.forEach((horse, index) => {
    horse.root.rotation.y = Math.PI / 2;
    valley.add(horse.root, dust[index].root);
  });

  const city = sets.city;
  const homes = makeMadinahNeighborhoods();
  const outskirtsStones = stones(45, 8, 14, 3.6, 6.5);
  outskirtsStones.position.x = -6.4;
  city.add(homes, outskirtsStones, makeScrub([
    {x: -10, z: 8, rx: 13, rz: 3.5, count: 620},
    {x: 6, z: 17.5, rx: 24, rz: 4, count: 740},
  ], 701));
  const outskirts = [-13, -6, 4, 13, 19, 25].map((z, i) => {
    const palm = createDatePalm(3.2 + (i % 3) * 0.68, 70 + i);
    palm.position.set(17 + Math.sin(i * 2) * 3.5, 0, z);
    return palm;
  });
  city.add(...outskirts);
  const watch = createInstancedBeanArmy({
    rows: 15, cols: 12, spacingX: 0.65, spacingZ: 0.71, torsoColor: 0x61766b,
    turbanColor: 0xe0d1b2, bannerColor: 0x42564f, facingY: -Math.PI / 2,
    seed: 95, hijazDress: 'mail', rankStagger: 0.19,
  });
  watch.group.position.set(-11.0, 0, -5.55);
  const uniforms = [
    [0x5d776d, 0xd8cab1], [0x8c704f, 0xe8ddbe], [0x526c64, 0xb9ab88], [0x6c7859, 0xe0cdb0],
    [0x88745a, 0xd9c6a6], [0x68786d, 0xb8ab93],
  ];
  const defenders = [-20.6, -30.6, -40.6, -50.6].flatMap((x, block) => [-12.94, -4.67, 4.67, 12.94].map((z, lane) => {
    const index = block * 4 + lane;
    const [cloth, wrap] = uniforms[(block * 3 + lane) % uniforms.length];
    const close = block < 2 && Math.abs(z) < 5;
    const rank = createInstancedBeanArmy({
      rows: 11, cols: 16, spacingX: 0.62, spacingZ: 0.72,
      torsoColor: cloth, turbanColor: wrap, bannerColor: 0x3f5c51,
      facingY: -Math.PI / 2, seed: 96 + index * 51, articulatedMarch: true,
      closeDetail: close, distant: !close, rankStagger: 0.21,
      hijazDress: index % 2 === 0 ? 'mail' : 'cloth',
    });
    rank.group.position.set(x, 0, z);
    return { ...rank, x };
  }));
  city.add(watch.group, ...defenders.map(({group}) => group));
  const guard = person('byzantineBlue', -9.65, 3.32, 0.05);
  const messenger = person('peasantBrown', -12.35, 4.0, Math.PI / 2);
  const guardCloak = dressHijazActor(guard, 'mail', '#41665e', 0xd3c7a5, {finish: 'blueIron', cloak: 0x355f59, cloakLength: 0.92});
  const messengerCloak = dressHijazActor(messenger, 'leather', '#9a6638', 0xbf9e72, {cloak: 0xb0804b, cloakLength: 0.74, crownHeight: 0.34});
  const report = createScrollMesh();
  report.scale.setScalar(0.75);
  city.add(guard.root, messenger.root, report);

  const council = sets.council;
  const salman = person('byzantineBlue', -0.85, -1.05, 0.26);
  const listener = person('peasantBrown', 1.16, -0.72, -0.64);
  const arriving = person('peasantBrown', -2.7, 0.30, 1.32);
  const salmanCloak = dressHijazActor(salman, 'cloth', '#428a91', 0x478092,
    {cloak: 0x347a8d, cloakLength: 0.95, crownHeight: 0.44, shoulderWrap: 0xd0ad75});
  const listenerCloak = dressHijazActor(listener, 'mail', '#a24f41', 0x773b38,
    {finish: 'charcoal', cloak: 0x94463f, cloakLength: 0.78, crownHeight: 0.31});
  const arrivingCloak = dressHijazActor(arriving, 'cloth', '#d0bd94', 0xd3c6a7,
    {cloak: 0x96825b, cloakLength: 0.63, crownHeight: 0.36, shoulderWrap: 0x86674a});
  const mat = new THREE.MeshStandardMaterial({color: 0x8d4d33, roughness: 1});
  const councilDressing = makeCampProps(38);
  councilDressing.root.position.set(-0.12, 0, -0.38);
  council.add(salman.root, listener.root, arriving.root, makePavilion(), councilDressing.root);
  const reflectedSky = new THREE.SpotLight(0xb9d6f5, 7.8, 8, 0.92, 0.45, 2);
  reflectedSky.position.set(-1.9, 2.9, 1.15);
  reflectedSky.target.position.set(-0.20, 1.05, -0.45);
  council.add(reflectedSky, reflectedSky.target);
  council.add(makeScrub([
    {x: -4.25, z: -1.5, rx: 1.4, rz: 6, count: 210},
    {x: 4.4, z: -2, rx: 1.3, rz: 5.7, count: 230},
    {x: 0.3, z: -6, rx: 6, rz: 1.8, count: 420},
  ], 509));
  const councilTents = [-6.5, -2.6, 2.8, 6.2].map((x, i) => {
    const tent = createDesertTent(0x665548, 0x967c63);
    tent.position.set(x, 0, -7.8 - (i % 2) * 3);
    tent.rotation.y = i * 0.37;
    return tent;
  });
  council.add(...councilTents);
  const tableWood = new THREE.MeshStandardMaterial({color: 0xad7850, map: createWoodPlankTexture('#8c654b'), roughness: 0.95});
  const table = box(2.15, 0.24, 1.15, tableWood, 0, 0.57, -0.04);
  const parchment = makeSurveySheet();
  const mark = new THREE.Group();
  const inkMaterial = new THREE.MeshStandardMaterial({color: 0x6e3327, roughness: 1});
  const inkSegments = Array.from({length: 22}, (_, i) => {
    const progress = i / 21;
    const x = -0.54 + progress * 1.07;
    const segment = box(0.075, 0.007, 0.018, inkMaterial, x, 0.706, -0.25 + Math.sin(progress * Math.PI * 1.2) * 0.095);
    segment.rotation.y = -Math.cos(progress * Math.PI * 1.2) * 0.44;
    mark.add(segment);
    return segment;
  });
  const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.005, 0.26, 7), tableWood);
  const nib = new THREE.Vector3();
  const markerAxis = new THREE.Vector3(0, 1, 0);
  council.add(table, parchment, mark, marker);
  const token = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.079, 0.079, 9), new THREE.MeshStandardMaterial({color: 0x7e4f36, roughness: 0.93}));
  token.position.set(0.52, 0.747, -0.29);
  token.castShadow = true;
  council.add(token);
  council.add(box(0.11, 0.47, 0.11, wood, -0.78, 0.26, -0.36), box(0.11, 0.47, 0.11, wood, 0.78, 0.26, 0.30));

  const trench = sets.trench;
  const excavation = makeExcavation();
  trench.add(excavation.group);
  const working = [
    { x: -1.36, bankSide: 0.11, facing: 1.75, offset: 0, color: 'peasantBrown' },
    { x: -4.1, bankSide: -0.26, facing: 1.14, offset: 0.81, color: 'byzantineBlue' },
    { x: -6.7, bankSide: 0.14, facing: 1.15, offset: 0.32, color: 'byzantineBlue' },
    { x: -9.0, bankSide: 0.38, facing: 2.07, offset: 0.42, color: 'peasantBrown' },
    { x: -11.3, bankSide: -0.12, facing: 1.43, offset: 0.57, color: 'peasantBrown' },
    { x: -14.56, bankSide: 0.29, facing: 1.92, offset: 0.72, color: 'byzantineBlue' },
    { x: -17.8, bankSide: 0.10, facing: 1.69, offset: 0.15, color: 'peasantBrown' },
    { x: -22.8, bankSide: -0.24, facing: 1.51, offset: 0.53, color: 'peasantBrown' },
  ].map(({ x, bankSide, facing, offset, color }) => {
    const z = excavation.center(x) + bankSide;
    const actor = person(color as 'peasantBrown' | 'byzantineBlue', x, z, facing);
    dressHijazActor(actor, 'cloth', '#958569', 0xc4ad8a);
    actor.root.position.y = excavation.height(x, z) + 0.02;
    actor.root.scale.setScalar(0.90);
    const pick = createPickaxeMesh();
    pick.rotation.set(0.67, 0.19, -0.84);
    actor.rightHandGroup.add(pick);
    const grit = makeDigDebris(14);
    grit.group.position.set(x + 0.36, actor.root.position.y + 0.06, z - 0.16);
    trench.add(actor.root, grit.group);
    return {actor, grit, offset};
  });
  const carriers = [-2.6, -9.8, -16.4].map((start, i) => {
    const actor = person(i % 2 ? 'peasantBrown' : 'byzantineBlue', start, 2.6, Math.PI / 2);
    dressHijazActor(actor, 'cloth', '#8d7e64', 0xcbb391);
    const basket = createDirtBasketMesh();
    basket.scale.setScalar(0.89);
    actor.rightHandGroup.add(basket);
    trench.add(actor.root);
    return {actor, start};
  });

  const camp = sets.camp;
  const tents = [createDesertTent(0x725139, 0xd2aa75), createDesertTent(0x8b6444, 0xb8905e)];
  tents[0].position.set(-2.7, 0, -3.4);
  tents[1].position.set(2.8, 0, -4.6);
  const host = person('enemyBrown', 0.75, -0.36, -0.68);
  const envoy = person('enemyGreen', -2.7, 0.15, 1.2);
  const observer = person('peasantBrown', 1.9, -1.52, -0.57);
  const hostCloak = dressHijazActor(host, 'mail', '#75362f', 0x8f6c5a, {finish: 'bronze', cloak: 0x793234, cloakLength: 0.90, crownHeight: 0.43});
  const envoyCloak = dressHijazActor(envoy, 'leather', '#88734e', 0xa5a387, {cloak: 0x536448, cloakLength: 0.83});
  dressHijazActor(observer, 'cloth', '#9b7a5c', 0xcfb491, {crownHeight: 0.32});
  const alliance = createScrollMesh();
  alliance.scale.setScalar(0.79);
  camp.add(alliance);
  const campMat = box(3.7, 0.035, 2.6, mat, 0.15, 0.022, -0.36);
  const campDressing = makeCampProps(66);
  campDressing.root.position.set(-0.38, 0, -0.52);
  camp.add(...tents, host.root, envoy.root, observer.root, campMat, campDressing.root, stones(64, 33, 15, 6));
  camp.add(makeScrub([
    {x: -4.5, z: -2.6, rx: 2.5, rz: 6, count: 400},
    {x: 4.7, z: -3, rx: 2.1, rz: 6, count: 450},
    {x: -0.5, z: -9.0, rx: 14, rz: 4, count: 650},
  ], 42));
  for (let i = 0; i < 9; i++) {
    const backgroundTent = createDesertTent(0x6c584a, 0x947b62);
    backgroundTent.position.set((i - 4) * 4.3, 0, -9.8 - (i % 3) * 3.55);
    backgroundTent.scale.setScalar(0.66 + (i % 3) * 0.12);
    camp.add(backgroundTent);
  }

  const mapGroup = sets.map;
  const mapMaterial = new THREE.MeshStandardMaterial({map: createSatelliteMiddleEastTexture(), roughness: 0.95});
  const top = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 7.4), mapMaterial);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.55;
  top.receiveShadow = true;
  mapGroup.add(top, box(10.8, 0.51, 7.75, wood, 0, 0.29, 0));
  const madinah = new THREE.Vector3(-0.47, 0.62, 0.0);
  const ring = createHighlightRing(0.27, 0xfacc15);
  ring.position.copy(madinah);
  mapGroup.add(ring);
  const cityLabel = createNamePillSprite('MADINAH', '#365750', 1.13);
  cityLabel.position.set(madinah.x - 0.42, 0.68, madinah.z - 0.42);
  mapGroup.add(cityLabel);
  const routes = coalitionRoutes.map(({label, color, x, z, start}, index) => {
    const end = coalitionRoutes[index + 1]?.start ?? coalitionOverview;
    const ink = new THREE.MeshBasicMaterial({color, transparent: true});
    const path = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0.64, z), new THREE.Vector3(x * 0.55, 0.67, z * 0.22 + 0.42), madinah.clone().lerp(new THREE.Vector3(x, 0.64, z), 0.10));
    const dots = Array.from({length: 14}, (_, i) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.112 : 0.062, 8, 5), ink);
      dot.position.copy(path.getPoint(i / 14));
      mapGroup.add(dot);
      return dot;
    });
    const pin = createHighlightRing(0.25, new THREE.Color(color).getHex());
    pin.position.set(x, 0.65, z);
    const pill = createNamePillSprite(label, color, 2.07);
    pill.position.set(x, 0.86, z + 0.30);
    mapGroup.add(pill);
    mapGroup.add(pin);
    return {dots, pill, pin, ink, start, end};
  });

  const update = (t: number) => {
    const active = shots.find((entry) => t >= entry.start && t < entry.end) ?? shots[shots.length - 1];
    const amongDefenders = t >= defendersStart && t < defendersEnd;
    for (const place of Object.keys(sets) as Place[]) sets[place].visible = place === active.place;
    const night = active.place === 'camp' || active.place === 'council';
    const dusk = active.place === 'valley';
    const [x, , z] = origin[active.place];
    ground.visible = active.place !== 'trench';
    terrainMaterial.color.setHex(night ? 0x67564f : 0xaf9275);
    fog.color.setHex(night ? 0x777e9c : dusk ? 0xb7a398 : 0xb9afa1);
    fog.density = night ? 0.021 : dusk ? 0.015 : 0.010;
    const skyMap = night ? twilight : daylight;
    if (skyMaterial && skyMaterial.map !== skyMap) {
      skyMaterial.map = skyMap;
      skyMaterial.needsUpdate = true;
    }
    moon.visible = night;
    moon.position.set(x - 27, 21, z - 115);
    if (ambient) {
      ambient.color.setHex(night ? 0xa0addc : 0xe7e2d8);
      ambient.intensity = night ? 0.42 : 0.50;
    }
    if (bounce) {
      bounce.color.setHex(night ? 0x9dafe4 : 0xcbd5de);
      bounce.groundColor.setHex(night ? 0x705d56 : 0xb88f62);
      bounce.intensity = night ? 0.56 : 0.69;
    }
    const lightX = amongDefenders ? x - 28 : x;
    sunLight.target.position.set(lightX, active.place === 'trench' ? -0.4 : 0, z);
    sunLight.position.set(lightX - (dusk ? 28 : 19), night ? 15 : dusk ? 12 : 16.5, z - (night ? 14 : -8));
    sunLight.color.setHex(night ? 0xaabdfc : dusk ? 0xffcd9a : 0xffe1bc);
    sunLight.intensity = night ? 1.0 : dusk ? 2.05 : 1.95;
    let fov = active.fov;
    if (active.rail) {
      const [px, py, pz, lx, ly, lz, lens] = active.rail.evaluate(t);
      camera.position.set(px, py, pz);
      camera.lookAt(lx, ly, lz);
      fov = lens;
    } else {
      applyDirectorShots(camera, t, [active]);
    }
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const followX = (offset: number) => { camera.position.x += offset; };

    if (active.place === 'valley') {
      const marchTime = t < 13 ? t : t - 65.4;
      const advance = marchTime * 0.92;
      reserves.update(marchTime);
      armies.forEach((army, i) => {
        army.group.position.x = army.x + advance * 0.72;
        army.update(marchTime + i * 0.3, 1);
      });
      lowDust.forEach(({ cloud, x: dustX, z: dustZ }, index) => {
        cloud.update(marchTime + index * 0.32, dustX + advance * 0.75, dustZ);
      });
      horses.forEach((horse, i) => {
        const [x, , z] = horseStarts[i];
        horse.root.position.set(x + advance, 0, z);
        horse.move(marchTime * 1.10);
        dust[i].update(marchTime, x + advance, z);
      });
    }

    if (active.place === 'city') {
      const returning = t >= 82.12;
      const local = returning ? t - 82.12 : t - defendersEnd;
      const departure = returning ? 0.36 : 0.02;
      const travel = stepProgress(local - departure, returning ? 1.60 : 1.53);
      messenger.root.position.set(-12.35 + travel * 1.76, 0, 4.0 - travel * 0.38);
      const turn = ease((local - 1.49) / 0.43);
      messenger.root.rotation.y = 1.80 + 0.09 * turn;
      guard.root.position.x = -9.65 - 0.09 * ease((local - 1.45) / 0.7);
      guard.root.rotation.y = -0.29 - (1.05 * ease((local - 1.05) / 0.53));
      if (travel > 0 && travel < 1) messenger.setWalk(local - departure, 7.9);
      else messenger.setIdle(local);
      if (returning && local > 3.55) guard.setHoldRead(local);
      else guard.setIdle(local, 0.9);
      lookToward(messenger, guard.root.position.x, guard.root.position.z, travel < 1 ? 0.0 : 0.12);
      lookToward(guard, messenger.root.position.x, messenger.root.position.z, returning && local > 2.45 ? 0.24 : -0.01);
      guard.setExpression(returning && local > 4.25 ? 'worried' : 'focused');
      report.visible = returning;
      if (returning) {
        const transfer = ease((local - 2.11) / 0.58);
        const between = new THREE.Vector3(-10.08, 0.95, 3.52);
        if (local < 2.11) {
          report.position.copy(messenger.rightHandGroup.getWorldPosition(new THREE.Vector3())).sub(sets.city.position);
        } else if (local < 3.15) {
          const world = city.localToWorld(between.clone());
          const from = messenger.rightHandGroup.getWorldPosition(new THREE.Vector3());
          reachRight(messenger, from.lerp(world, transfer));
          if (local >= 2.36) reachRight(guard, world);
          const owner = local < 2.77 ? messenger : guard;
          report.position.copy(owner.rightHandGroup.getWorldPosition(new THREE.Vector3())).sub(city.position);
        } else {
          report.position.copy(guard.rightHandGroup.getWorldPosition(new THREE.Vector3())).sub(city.position);
        }
        report.rotation.set(0.18, 0.03, Math.PI * 0.34);
      }
      if (active.follow === 'messenger') {
        followX(travel * 1.76);
        camera.lookAt(sets.city.position.x + messenger.root.position.x + 0.12, 1.18, messenger.root.position.z + sets.city.position.z);
      }
      watch.update(t);
      const march = THREE.MathUtils.clamp(t - defendersStart, 0, defendersEnd - defendersStart);
      defenders.forEach((rank, index) => {
        rank.group.position.x = rank.x - march * 0.72;
        rank.update(march + index * 0.17, amongDefenders ? 1 : 0);
      });
      messengerCloak?.(t, travel < 1 ? 0.85 : 0.13);
      guardCloak?.(t + 0.6, 0.15);
    }

    if (active.place === 'council') {
      councilDressing.update(t, 2.8);
      const local = t >= 41.82 ? 14.2 + t - 41.82 : t - 19.93;
      const entry = stepProgress(local - 0.11, 1.19);
      arriving.root.position.x = -2.85 + entry * 1.17;
      arriving.root.position.z = 0.58 - entry * 0.49;
      arrivingCloak?.(t, entry < 1 ? 0.8 : 0.12);
      if (entry > 0 && entry < 1) arriving.setWalk(local - 0.11, 7.8);
      else arriving.setIdle(local, 0.8);
      const approach = stepProgress(local - 3.35, 0.81);
      salman.root.position.set(-0.84 + approach * 0.49 + ease((local - 10.83) / 2.46) * 0.53, 0, -1.37 + approach * 0.69);
      salman.root.rotation.y = 0.26 + approach * 0.14;
      if (local >= 3.35 && local < 4.16) salman.setWalk(local - 3.35, 8.2);
      else if (local >= 4.43 && local < 5.44) salman.setTalk(local - 4.43, 0.25);
      else if (local < 6.91) salman.setListenNod(local);
      else salman.setInspectLean(local);
      salmanCloak?.(t + 0.47, local >= 3.35 && local < 4.16 ? 0.68 : 0.12);
      const listenerStep = stepProgress(local - 6.0, 0.60);
      listenerCloak?.(t + 1.1, local > 6 && local < 6.60 ? 0.62 : 0.10);
      listener.root.position.set(1.40 - listenerStep * 0.42, 0, -0.72 - listenerStep * 0.05);
      if (local > 6 && local < 6.60) listener.setWalk(local - 6, 8.1);
      else if (local > 5.0 && local < 6.0) listener.setConfusedReact(local - 5.0, -1);
      else if (local >= 6.6 && local < 7.48) listener.setAskQuestion(local - 6.6, 0.19);
      else if (local >= 7.48) listener.setInspectLean(local);
      else listener.setListenNod(local);
      lookToward(arriving, local < 5.0 ? salman.root.position.x : 0.0, -0.55, local > 8.5 ? 0.23 : 0.06);
      listener.setExpression(local > 5 && local < 7.15 ? 'confused' : local > 14.7 ? 'neutral' : 'focused');
      lookToward(listener, local < 8.4 ? salman.root.position.x : 0.12, -0.07, local > 8.4 ? 0.31 : 0.0);
      lookToward(salman, local < 8.4 ? listener.root.position.x : -0.05, local < 8.4 ? listener.root.position.z : 0.03, local >= 8.4 ? 0.25 : 0);
      const draw = ease((local - 10.83) / 2.46);
      inkSegments.forEach((segment, i) => { segment.visible = local >= 10.83 && i / 21 <= draw; });
      marker.visible = local > 8.76;
      const progress = local > 14.1 ? 1 : draw;
      nib.set(-0.54 + progress * 1.07, 0.708, -0.25 + Math.sin(progress * Math.PI * 1.2) * 0.095);
      marker.position.copy(nib).add(new THREE.Vector3(0, 0.13, 0));
      marker.rotation.set(0, 0, Math.PI * 0.20);
      if (local > 8.76 && local < 14.08) {
        const grip = nib.clone().add(new THREE.Vector3(0.005, 0.211, -0.046));
        reachRight(salman, council.localToWorld(grip));
        const hand = salman.rightHandGroup.getWorldPosition(new THREE.Vector3()).sub(council.position);
        const penDirection = hand.clone().sub(nib).normalize();
        marker.position.copy(hand).addScaledVector(penDirection, -0.086);
        marker.quaternion.setFromUnitVectors(markerAxis, penDirection);
      }
      else if (local >= 14.08) {
        const acceptance = ease((local - 14.75) / 0.75);
        token.position.x = 0.52 - acceptance * 0.13;
        token.position.z = -0.29 + acceptance * 0.17;
        if (local < 15.7) reachRight(listener, council.localToWorld(token.position.clone()));
      }
      if (local < 14.08) token.position.set(0.52, 0.747, -0.29);
    }

    if (active.place === 'trench') {
      const local = t - 33.90;
      const digSpeed = 1.45;
      working.forEach(({actor, grit, offset}) => {
        actor.setDigAction(local, offset);
        const phase = ((local * digSpeed + offset - 0.68) % 1 + 1) % 1;
        grit.update(phase / digSpeed);
      });
      carriers.forEach(({actor, start}, index) => {
        const walkX = start - local * 0.82;
        const walkZ = excavation.center(walkX) + 2.35 + index * 0.28;
        actor.root.position.set(walkX, excavation.height(walkX, walkZ), walkZ);
        actor.root.rotation.y = -Math.PI / 2;
        actor.setCarryWalk(local, 0.6 + index * 0.55, 5.35);
      });
    }
    if (active.place === 'camp') {
      campDressing.update(t, 3.4);
      const local = t - 51.11;
      const approach = stepProgress(local - 0.18, 1.80);
      envoy.root.position.set(-2.73 + 1.84 * approach, 0, 0.36 - approach * 0.34);
      envoy.root.rotation.y = 1.36;
      host.root.position.set(0.75 - stepProgress(local - 4.39, 0.58) * 0.46, 0, -0.52);
      host.root.rotation.y = -1.10;
      envoyCloak?.(t, approach < 1 ? 0.79 : 0.14);
      hostCloak?.(t + 0.76, local > 4.39 && local < 4.97 ? 0.70 : 0.11);
      if (approach > 0 && approach < 1) envoy.setWalk(local - 0.18, 7.8);
      else envoy.setIdle(local);
      if (local > 4.39 && local < 4.97) host.setWalk(local - 4.39, 7.4);
      else if (local > 7.19) host.setHoldRead(local);
      else host.setListenNod(local);
      observer.setInspectLean(local);
      lookToward(observer, -0.18, -0.08, local > 5 ? 0.24 : 0.07);
      lookToward(host, envoy.root.position.x, envoy.root.position.z, local > 5.0 ? 0.24 : 0);
      lookToward(envoy, host.root.position.x, host.root.position.z, 0.03);
      if (local < 4.79) {
        alliance.position.copy(envoy.rightHandGroup.getWorldPosition(new THREE.Vector3())).sub(camp.position);
      } else if (local < 7.19) {
        const from = envoy.rightHandGroup.getWorldPosition(new THREE.Vector3()).sub(camp.position);
        const transfer = ease((local - 5.09) / 0.58);
        alliance.position.copy(from.lerp(new THREE.Vector3(-0.28, 0.97, -0.12), transfer));
        reachRight(envoy, camp.localToWorld(alliance.position.clone()));
        if (local > 5.37) reachRight(host, camp.localToWorld(alliance.position.clone()));
      } else {
        alliance.position.copy(host.rightHandGroup.getWorldPosition(new THREE.Vector3())).sub(camp.position);
      }
      alliance.rotation.set(0.28, 0.05, Math.PI * 0.33);
      if (active.follow === 'envoy') {
        followX(approach * 1.84);
        camera.lookAt(camp.position.x + envoy.root.position.x + 0.22, 1.15, camp.position.z + envoy.root.position.z - 0.15);
      }
    }

    if (active.place === 'map') {
      ring.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
      const overview = t >= coalitionOverview;
      cityLabel.visible = overview;
      for (const route of routes) {
        const focus = t >= route.start && t < route.end;
        route.pill.visible = focus || overview;
        const width = focus ? 2.07 : 1.55;
        route.pill.scale.set(width, width * (180 / 640), 1);
        route.pin.visible = focus || overview;
        route.pin.scale.setScalar(focus ? 1.05 + Math.sin((t - route.start) * 11) * 0.13 : 0.82);
        route.ink.opacity = focus || overview ? 1 : 0.27;
        route.dots.forEach((dot, index) => {
          dot.visible = t >= route.start + index * 0.037;
        });
      }
    }
  };
  return {scene, camera, update};
}

export function getReimaginedChapter1Hud(_frames: number, fps: number): HudCue[] {
  const cue = (id: string, start: number, end: number, topText: string, redBanner?: string): HudCue => ({
    id, startFrame: Math.round(start * fps), endFrame: Math.round(end * fps), topText, redBanner, topPx: 53,
  });
  return [
    cue('advance', 1.65, 3.94, '10.000 PASUKAN', 'MENUJU MADINAH'),
    cue('defenders', 13.8, 19.42, 'SEKITAR 3.000', 'PASUKAN MADINAH'),
    cue('salman', 22.5, 27.62, 'SALMAN AL-FARISI'),
    cue('trench', 34.2, 35.86, 'MENGGALI SEBUAH PARIT'),
    cue('question-parit', 38.0, 41.5, 'BAGAIMANA PARIT', 'MENGHENTIKAN PASUKAN?'),
    cue('chapter-title', 42.75, 46.18, 'STRATEGI SALMAN AL-FARISI', 'PERANG KHANDAQ'),
    cue('date', 47.10, 50.66, 'MADINAH', '5 HIJRIAH · SEKITAR 627 M'),
    cue('after-uhud', 51.92, 55.1, 'SEUSAI PERANG UHUD'),
    cue('nadhir', 55.40, 56.39, 'BANI NADHIR', 'MEMBANGUN PERSEKUTUAN'),
    cue('coalition', 72.56, 74.62, 'DIPERKIRAKAN 10.000 PASUKAN'),
    cue('ahzab', 75.65, 81.68, 'AL-AHZAB', 'GOLONGAN YANG BERSEKUTU'),
    cue('ending', 88.2, 93.25, 'BAGAIMANA MEMPERTAHANKAN', 'MADINAH?'),
  ];
}
