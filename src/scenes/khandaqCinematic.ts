import * as THREE from 'three';
import { createSoftParticleTexture, createWoodPlankTexture, mulberry32 } from '../three/textures';
import { CampfireSystem } from '../three/vfx';
import { gritTexture } from './khandaqDetail';

type Patch = { x: number; z: number; rx: number; rz: number; count: number };
const groundColor = new THREE.Color(0xa98c6d);

export function makeScrub(patches: Patch[], seed: number, height = (_x: number, _z: number) => 0) {
  const random = mulberry32(seed);
  const vertices: number[] = [];
  for (let i = 0; i < 11; i++) {
    const theta = i * 2.4;
    const stem = 0.24 + random() * 0.29;
    const flare = 0.13 + random() * 0.19;
    const ux = Math.cos(theta), uz = Math.sin(theta);
    const tip = [ux * flare, stem, uz * flare];
    const left = [-uz * 0.016, 0, ux * 0.016];
    const right = [uz * 0.016, 0, -ux * 0.016];
    const bendLeft = [ux * flare * 0.45 - uz * 0.009, stem * 0.59, uz * flare * 0.45 + ux * 0.009];
    const bendRight = [ux * flare * 0.45 + uz * 0.009, stem * 0.59, uz * flare * 0.45 - ux * 0.009];
    vertices.push(...left, ...right, ...bendLeft, ...right, ...bendRight, ...bendLeft, ...bendLeft, ...bendRight, ...tip);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 1}), patches.reduce((n, patch) => n + patch.count, 0));
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let index = 0;
  for (const patch of patches) for (let i = 0; i < patch.count; i++) {
    const a = random() * Math.PI * 2, r = Math.sqrt(random());
    const x = patch.x + Math.cos(a) * r * patch.rx;
    const z = patch.z + Math.sin(a) * r * patch.rz;
    dummy.position.set(x, height(x, z) - 0.02, z);
    dummy.rotation.y = random() * Math.PI;
    dummy.scale.setScalar(0.49 + random() * 1.12);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    mesh.setColorAt(index++, color.setHSL(0.13 + random() * 0.075, 0.22, 0.31 + random() * 0.19));
  }
  mesh.receiveShadow = true;
  return mesh;
}

export function makeValleyReserves(seed = 212) {
  const random = mulberry32(seed);
  const group = new THREE.Group();
  const rows = 62, columns = 68;
  const nodes = [
    new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 5, 4), new THREE.MeshLambertMaterial({color: 0xe0c8ad}), rows * columns),
    new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.21, 0.70, 5), new THREE.MeshLambertMaterial({color: 0xbd9074}), rows * columns),
    new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013, 0.016, 1.83, 3), new THREE.MeshLambertMaterial({color: 0x675343}), rows * columns),
  ];
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let lane = 0; lane < rows; lane++) for (let rank = 0; rank < columns; rank++) {
    const i = lane * columns + rank;
    const stagger = Math.sin(lane * 1.12) * 1.2;
    const x = -24 - rank * 0.76 + stagger + (random() - 0.5) * 0.36 + Math.floor(lane / 15) * 2.5;
    const z = -36 + lane * 0.75 + Math.floor(lane / 15) * 1.27 + (random() - 0.5) * 0.35;
    const size = 0.78 + random() * 0.32;
    const tone = 0.63 + random() * 0.37;
    const slope = 0.12 + Math.sin(lane * 0.24) * 0.12 + rank / columns * 0.26;
    nodes.forEach((mesh, j) => {
      dummy.position.set(x, slope + [1.18, 0.64, 0.92][j] * size, z + (j === 2 ? 0.19 : 0));
      dummy.rotation.set(j === 2 ? -0.07 : 0, 0, j === 2 ? 0.13 : 0);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (j === 1) mesh.setColorAt(i, color.setRGB(tone, tone * (lane % 5 === 0 ? 0.94 : 0.79), tone * 0.73));
    });
  }
  group.add(...nodes);
  return { group, update(t: number) {
    group.position.x = t * 0.42;
    group.position.y = Math.sin(t * 8) * 0.025;
  }};
}

export function makeExcavation() {
  const random = mulberry32(427);
  const group = new THREE.Group();
  const center = (x: number) => Math.sin(x * 0.19) * 1.35 + Math.sin(x * 0.43 + 0.65) * 0.26;
  function height(x: number, z: number) {
    const side = (z - center(x)) / (1 + Math.sin(x * 0.61) * 0.09);
    const ripple = 0.10 * Math.sin(x * 2.1 + z * 1.4) + 0.07 * Math.cos(x * 3.0 - z * 4.3);
    const deep = -1.82 + ripple * 0.43 + 0.13 * Math.sin(x * 0.48);
    const floor = 0.04 + ripple + Math.sin(x * 0.23 + z * 0.18) * 0.12;
    const bank = THREE.MathUtils.smoothstep(Math.abs(side), 0.86, 1.67);
    const mound = Math.exp(-((Math.abs(side) - 2.28) ** 2) / 0.30) * (0.18 + 0.21 * (0.5 + Math.sin(x * 0.61) * 0.5));
    const fillAtEnds = THREE.MathUtils.smoothstep(Math.abs(x), 46, 68);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(deep, floor, bank) + mound, floor, fillAtEnds);
  }
  const nx = 220, nz = 76;
  const positions: number[] = [], colors: number[] = [], indices: number[] = [], uvs: number[] = [];
  const soil = new THREE.Color();
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const longitudinal = i / nx * 2 - 1;
    const x = longitudinal * 68 + longitudinal ** 7 * 112;
    const lateral = j / nz * 2 - 1;
    const z = center(x) + Math.sign(lateral) * Math.abs(lateral) ** 2.55 * 49 + lateral ** 7 * 102;
    const y = height(x, z);
    positions.push(x, y, z);
    uvs.push(x / 5.8, z / 5.8);
    const near = Math.abs(z - center(x)) < 2;
    const strata = Math.sin(y * 17 + x * 0.58) * 0.06 + random() * 0.115;
    soil.copy(groundColor).lerp(new THREE.Color(0x694331), near ? 0.44 + strata : 0.035);
    soil.multiplyScalar(0.74 + random() * 0.27 + strata);
    colors.push(soil.r, soil.g, soil.b);
    if (i > 0 && j > 0) {
      const k = i * (nz + 1) + j;
      indices.push(k, k - 1, k - nz - 2, k, k - nz - 2, k - nz - 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, bumpMap: gritTexture(741, 1), bumpScale: 0.102}));
  terrain.castShadow = terrain.receiveShadow = true;
  group.add(terrain);

  const debris = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({color: 0x927156, roughness: 1}), 980);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < debris.count; i++) {
    const x = (random() - 0.5) * 68;
    const z = center(x) + (i % 2 ? 1 : -1) * (1.48 + random() ** 2 * 3.7);
    const size = 0.015 + random() ** 5 * 0.24;
    dummy.position.set(x, height(x, z) + size * 0.08, z);
    dummy.rotation.set(random() * 3, random() * 3, random() * 3);
    dummy.scale.set(size * 1.4, size * 0.62, size);
    dummy.updateMatrix();
    debris.setMatrixAt(i, dummy.matrix);
    debris.setColorAt(i, color.setHSL(0.07 + random() * 0.04, 0.14, 0.46 + random() * 0.33));
  }
  debris.receiveShadow = true;
  group.add(debris, makeScrub([
    {x: -8, z: 7.2, rx: 18, rz: 3.1, count: 290},
    {x: 8, z: -7, rx: 20, rz: 2.8, count: 370},
  ], 912, height));
  return {group, center, height};
}

export function makeDigDebris(count: number) {
  const rng = mulberry32(171);
  const group = new THREE.Group();
  const earth = new THREE.MeshStandardMaterial({color: 0xa7724a, roughness: 1});
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  const clouds = new THREE.SpriteMaterial({map: createSoftParticleTexture(), color: 0xd8a37f, depthWrite: false, transparent: true, opacity: 0.22});
  const sprite = new THREE.Sprite(clouds);
  group.add(sprite);
  const pieces = Array.from({length: count}, () => {
    const mesh = new THREE.Mesh(geometry, earth);
    const size = 0.015 + rng() * 0.045;
    mesh.scale.set(size, size * 0.6, size * 1.25);
    group.add(mesh);
    return {mesh, angle: rng() * Math.PI * 2, speed: 0.3 + rng() * 1.9, lift: 0.6 + rng() * 1.7};
  });
  return {group, update(age: number) {
    group.visible = age < 0.62;
    if (!group.visible) return;
    for (const {mesh, angle, speed, lift} of pieces) {
      mesh.visible = age < lift * 0.33;
      mesh.position.set(Math.cos(angle) * speed * age, age * lift - age * age * 3, Math.sin(angle) * speed * age);
      mesh.rotation.set(age * 9, angle, age * 3);
    }
    sprite.position.set(age * 0.46, 0.04 + age * 0.39, 0.01);
    sprite.scale.set(0.22 + age * 1.6, 0.18 + age * 0.8, 1);
    clouds.opacity = (1 - age / 0.62) * 0.36;
  }};
}

export function makePavilion() {
  const root = new THREE.Group();
  const weave = gritTexture(179, 1, true);
  const cloth = new THREE.MeshStandardMaterial({color: 0xc79e7f, map: weave, bumpMap: weave, bumpScale: 0.033, side: THREE.DoubleSide, roughness: 1});
  const pole = new THREE.MeshStandardMaterial({map: createWoodPlankTexture('#8b6142'), roughness: 0.96});
  const beamGeo = new THREE.CylinderGeometry(0.055, 0.067, 1, 7);
  const axis = new THREE.Vector3(0, 1, 0);
  const beam = (a: THREE.Vector3, b: THREE.Vector3) => {
    const mesh = new THREE.Mesh(beamGeo, pole);
    mesh.position.copy(a).lerp(b, 0.5);
    const vector = b.clone().sub(a);
    mesh.scale.y = vector.length();
    mesh.quaternion.setFromUnitVectors(axis, vector.normalize());
    mesh.castShadow = true;
    root.add(mesh);
  };
  const width = 3.42, back = -4.2, front = 2.45;
  for (const side of [-1, 1]) {
    const eave = side * width;
    const positions = [0, 3.78, back, eave, 2.27, back, eave, 2.27, front, 0, 3.78, front];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 2, 0, 2], 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, cloth);
    roof.castShadow = roof.receiveShadow = true;
    root.add(roof);
    for (const z of [back, -2.56, -0.88, 0.77, front]) {
      beam(new THREE.Vector3(0, 3.73, z), new THREE.Vector3(eave, 2.22, z));
    }
    for (const z of [back, -0.88, front]) beam(new THREE.Vector3(eave, 0, z), new THREE.Vector3(eave, 2.26, z));
  }
  beam(new THREE.Vector3(0, 3.72, back), new THREE.Vector3(0, 3.72, front));
  const matGeo = new THREE.PlaneGeometry(6.4, 4.8);
  const canvas = document.createElement('canvas');
  canvas.width = 768; canvas.height = 576;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#834737'; ctx.fillRect(0, 0, 768, 576);
  for (const [pad, color, width] of [[8, '#c89559', 4], [19, '#362f31', 13], [36, '#c89559', 3], [43, '#a96849', 4]] as const) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.strokeRect(pad, pad, 768 - pad * 2, 576 - pad * 2);
  }
  const yarn = mulberry32(44);
  for (let i = 0; i < 25000; i++) {
    ctx.fillStyle = yarn() > 0.5 ? 'rgba(255,213,162,0.16)' : 'rgba(44,27,20,0.17)';
    ctx.fillRect(yarn() * 768, yarn() * 576, 0.8 + yarn() * 2, 1);
  }
  ctx.strokeStyle = '#c18d58';
  for (let x = 90; x < 731; x += 105) for (let y = 85; y < 560; y += 86) {
    ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 14, y); ctx.lineTo(x, y + 12); ctx.lineTo(x - 14, y); ctx.closePath(); ctx.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const rug = new THREE.Mesh(matGeo, new THREE.MeshStandardMaterial({map, roughness: 1}));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.045, -0.55);
  rug.receiveShadow = true;
  root.add(rug);
  return root;
}

export function makeCampProps(seed: number) {
  const root = new THREE.Group();
  const random = mulberry32(seed);
  const pottery = new THREE.MeshStandardMaterial({color: 0x88513c, roughness: 0.85});
  const fabric = new THREE.MeshStandardMaterial({color: 0xab8e69, roughness: 1});
  const clayGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.16, 0), new THREE.Vector2(0.29, 0.17),
    new THREE.Vector2(0.32, 0.38), new THREE.Vector2(0.18, 0.56), new THREE.Vector2(0.11, 0.59),
    new THREE.Vector2(0.12, 0.68), new THREE.Vector2(0.145, 0.69), new THREE.Vector2(0.12, 0.65),
  ], 16);
  for (const [x,z] of [[-2.65,-1.69], [-2.28,-1.8], [2.82,0.43], [3.1,0.15], [1.9,-2.9]]) {
    const pot = new THREE.Mesh(clayGeo, pottery);
    pot.position.set(x, 0, z);
    pot.scale.setScalar(0.62 + random() * 0.5);
    pot.castShadow = true;
    root.add(pot);
  }
  const sackGeo = new THREE.SphereGeometry(1, 12, 7);
  for (let i = 0; i < 8; i++) {
    const sack = new THREE.Mesh(sackGeo, fabric);
    sack.position.set(2.25 + (i % 4) * 0.34, 0.17 + Math.floor(i / 4) * 0.23, -2.3);
    sack.scale.set(0.25, 0.16, 0.37);
    sack.rotation.y = (random() - 0.5) * 0.8;
    sack.castShadow = true;
    root.add(sack);
  }
  const fire = new CampfireSystem(seed);
  fire.root.position.set(1.76, 0, 1.45);
  fire.root.scale.setScalar(0.57);
  root.add(fire.root);
  const smokeMaterial = new THREE.SpriteMaterial({map: createSoftParticleTexture(), color: 0x727387, transparent: true, depthWrite: false});
  const smoke = Array.from({length: 9}, () => {
    const sprite = new THREE.Sprite(smokeMaterial.clone()); root.add(sprite); return sprite;
  });
  return { root, update(t: number, intensity: number) {
    fire.update(t, 0);
    fire.light.intensity *= intensity;
    smoke.forEach((sprite, i) => {
      const u = (t * 0.49 + i / smoke.length) % 1;
      sprite.position.set(1.76 + u * 0.7, 0.49 + u * 2.89, 1.45 - u * 0.3);
      sprite.scale.set(0.25 + u * 0.82, 0.31 + u * 1.05, 1);
      sprite.material.opacity = Math.sin(u * Math.PI) * 0.10;
    });
  }};
}
