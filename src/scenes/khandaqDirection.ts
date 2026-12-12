import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';
import { dressHijazActor } from '../three/HijazDress';
import { createSandTexture, mulberry32 } from '../three/textures';
import { gritTexture } from './khandaqDetail';
import { createInstancedBeanArmy } from './khandaqProps';

type Point = [number, number, number];
type Key = [seconds: number, position: Point, target: Point, fov?: number];

export function createChapterCamera(camera: THREE.PerspectiveCamera, scenes: Key[][]) {
  const rails = scenes.map((keys) => ({
    start: keys[0][0],
    pose: new THREE.CubicInterpolant(
      Float64Array.from(keys, ([time]) => time),
      Float64Array.from(keys.flatMap(([, position, target, fov = 42]) => [...position, ...target, fov])),
      7,
    ),
  })).reverse();
  return (seconds: number) => {
    const rail = rails.find(({start}) => seconds >= start) ?? rails[rails.length - 1];
    const [px, py, pz, tx, ty, tz, fov] = rail.pose.evaluate(seconds);
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  };
}

export function textureChapterGround(scene: THREE.Scene, color: number, seed: number) {
  const ground = scene.getObjectByName('backdropGround');
  if (!(ground instanceof THREE.Mesh)) return;
  const previous = ground.material;
  ground.material = new THREE.MeshStandardMaterial({
    color, roughness: 0.98, map: createSandTexture(), bumpMap: gritTexture(seed, 32), bumpScale: 0.077,
  });
  if (Array.isArray(previous)) previous.forEach((material) => material.dispose());
  else previous.dispose();
}

const costumes = {
  salman: ['cloth', '#428a91', 0x478092, {cloak: 0x347a8d, cloakLength: 0.95, crownHeight: 0.44, shoulderWrap: 0xd0ad75}],
  maroon: ['mail', '#a24f41', 0x773b38, {finish: 'charcoal', cloak: 0x94463f, cloakLength: 0.78, crownHeight: 0.31}],
  ivory: ['cloth', '#d0bd94', 0xd3c6a7, {cloak: 0x96825b, cloakLength: 0.63, crownHeight: 0.36, shoulderWrap: 0x86674a}],
  olive: ['mail', '#586d53', 0xc8b692, {finish: 'blueIron', cloak: 0x435b47, crownHeight: 0.39, cloakLength: 0.82}],
  ochre: ['cloth', '#9b6c41', 0xb69670, {cloak: 0x94704a, crownHeight: 0.34, shoulderWrap: 0xb0885d}],
  violet: ['cloth', '#715366', 0xc5a987, {cloak: 0x63475b, crownHeight: 0.32, shoulderWrap: 0xb89975}],
  scout: ['leather', '#56675a', 0x968366, {cloak: 0x42534a, cloakLength: 0.94, crownHeight: 0.34}],
} as const satisfies Record<string, Parameters<typeof dressHijazActor> extends [BeanCharacter, ...infer Costume] ? Costume : never>;

export function stageCostume(person: BeanCharacter, role: keyof typeof costumes) {
  const [dress, dye, wrap, detail] = costumes[role];
  return dressHijazActor(person, dress, dye, wrap, detail);
}

export function addBackgroundRanks(
  parent: THREE.Object3D,
  bands: Array<[x: number, z: number, rows: number, columns: number]>,
  side: 'madinah' | 'coalition' | 'civilians',
  seed: number,
  yaw: number,
) {
  const shades = side === 'coalition' ? [0x885147, 0x7f6553, 0x834d48] : [0x617366, 0x8d7557, 0x596559];
  return bands.map(([x, z, rows, cols], index) => {
    const rank = createInstancedBeanArmy({
      rows, cols, spacingX: 0.72, spacingZ: 0.74,
      torsoColor: shades[index % shades.length], turbanColor: [0xe2d0ad, 0xbba686, 0xd2c5ab][index % 3],
      bannerColor: side === 'coalition' ? 0x63362f : 0x385349,
      facingY: yaw, seed: seed + index * 37, distant: true, rankStagger: 0.20,
      articulatedMarch: true, withWeapons: side !== 'civilians', hijazDress: 'cloth',
    });
    rank.group.position.set(x, 0, z);
    parent.add(rank.group);
    return { ...rank, x, z };
  });
}

export function addVolcanicStones(parent: THREE.Object3D, seed: number, centers: Array<[number, number, number, number]>) {
  const random = mulberry32(seed);
  const rock = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({roughness: 1}),
    centers.length * 74,
  );
  const transform = new THREE.Object3D();
  const shade = new THREE.Color();
  centers.forEach(([x, z, radiusX, radiusZ], cluster) => {
    for (let i = 0; i < 74; i++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random());
      const size = 0.11 + random() ** 4 * 0.81;
      transform.position.set(x + Math.cos(angle) * distance * radiusX, size * 0.16, z + Math.sin(angle) * distance * radiusZ);
      transform.rotation.set(0.6 * random(), angle, 0.6 * random());
      transform.scale.set(size, size * (0.34 + random() * 0.40), size * (0.65 + random() * 0.52));
      transform.updateMatrix();
      rock.setMatrixAt(cluster * 74 + i, transform.matrix);
      rock.setColorAt(cluster * 74 + i, shade.setHSL(0.07, 0.10 + random() * 0.08, 0.18 + random() * 0.22));
    }
  });
  rock.receiveShadow = true;
  parent.add(rock);
}

export function ridge(radius: number, height: number, color: number, seed: number) {
  const rng = mulberry32(seed);
  const positions: number[] = [];
  const indices: number[] = [];
  const segments = 96;
  const roughness = Array.from({length: segments}, () => rng() * 0.22);
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j <= segments; j++) {
      const a = j / segments * Math.PI * 2;
      const relief = height * (0.52 + Math.sin(a * 5.0 + seed) * 0.19 + Math.sin(a * 9.0) * 0.12 + roughness[j % segments]);
      const r = radius + (row - 1.2) * 8 + Math.sin(a * 7) * 4.5;
      positions.push(Math.cos(a) * r, row === 0 ? -1 : relief * [0, 0.36, 1, 0.05][row], Math.sin(a) * r);
      if (row > 0 && j > 0) {
        const i = row * (segments + 1) + j;
        indices.push(i, i - 1, i - segments - 2, i, i - segments - 2, i - segments - 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({color, roughness: 1, side: THREE.DoubleSide}));
}


export function addChapterRidges(scene: THREE.Scene, mood: 'day' | 'sunset' | 'night') {
  scene.children.filter((node) => node instanceof THREE.Mesh && node.geometry instanceof THREE.ConeGeometry)
    .forEach((node) => scene.remove(node));
  const shades = mood === 'night' ? [0x394760, 0x4a5b71, 0x59718b] :
    mood === 'sunset' ? [0x795644, 0x95705c, 0xad886d] : [0x847565, 0xa29483, 0xb1a396];
  scene.add(ridge(127, 14, shades[0], 22), ridge(158, 23, shades[1], 32), ridge(184, 32, shades[2], 52));
}
