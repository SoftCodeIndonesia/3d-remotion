import * as THREE from 'three';
import type { BeanCharacter } from '../three/BeanCharacter';
import { createDatePalm } from './khandaqProps';
import { createSandstoneBrickTexture, createWoodPlankTexture, mulberry32 } from '../three/textures';

export function gritTexture(seed: number, repeat: number, fabric = false) {
  const rng = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = fabric ? '#a29283' : '#b5a28e';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 230; i++) {
    const x = rng() * 512, y = rng() * 512;
    const r = 5 + rng() * 31;
    const shade = rng() > 0.5 ? 35 : 247;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, `rgba(${shade},${shade},${shade},0.22)`);
    gradient.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 12800; i++) {
    ctx.fillStyle = rng() > 0.47 ? 'rgba(243,228,202,0.35)' : 'rgba(69,57,46,0.25)';
    const size = 0.45 + rng() ** 7 * 3.0;
    ctx.fillRect(rng() * 512, rng() * 512, size * 1.4, size);
  }
  if (fabric) {
    ctx.fillStyle = 'rgba(44,29,23,0.22)';
    for (let i = 0; i < 512; i += 5) ctx.fillRect(i, 0, 1.3, 512);
    ctx.fillStyle = 'rgba(245,225,198,0.20)';
    for (let i = 0; i < 512; i += 4) ctx.fillRect(0, i, 512, 0.9);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.setScalar(repeat);
  texture.anisotropy = 4;
  return texture;
}

export function makeMadinahNeighborhoods() {
  const city = new THREE.Group();
  const random = mulberry32(641);
  const footprints: { x: number; z: number; w: number; h: number; d: number }[] = [];
  const streetZ = (x: number) => 0.37 + Math.sin((x + 5) * 0.092) * 1.15;
  const sideRows = [2.94, 6.70, 10.85, 15.26, 19.54, 24.02];
  for (const side of [-1, 1]) {
    for (let row = 0; row < sideRows.length; row++) {
      const zBand = sideRows[row] * side;
      let x = -7.0 + (row % 2) * 0.65;
      while (x < 48.0 - row * 1.42) {
        const w = 2.05 + random() * 1.22;
        const h = 1.62 + random() * 1.27;
        const d = 2.05 + random() * 0.88;
        const centerX = x + w / 2;
        const z = streetZ(centerX) + zBand + (random() - 0.5) * 0.49;
        const transverseLane = [5.4, 19.2, 33.1].some((lane) => Math.abs(centerX - lane - Math.sin(row * 0.92) * 0.65) < w / 2 + 0.61);
        const court = row > 0 && ((x > 9.5 && x < 13.3 && side === 1 && row < 4) || (x > 26 && x < 30 && side === -1 && row > 2));
        if (!transverseLane && !court) footprints.push({ x: centerX, z, w, h, d });
        x += w + 0.66 + random() * 0.57;
      }
    }
  }
  const block = new THREE.BoxGeometry(1, 1, 1);
  const walls = new THREE.InstancedMesh(block, new THREE.MeshStandardMaterial({roughness: 0.94}), footprints.length);
  const roofs = new THREE.InstancedMesh(block, new THREE.MeshStandardMaterial({roughness: 0.99}), footprints.length);
  const foundation = new THREE.InstancedMesh(block, new THREE.MeshStandardMaterial({color: 0x696158, roughness: 1}), footprints.length);
  const dummy = new THREE.Object3D();
  footprints.forEach(({ x, z, w, h, d }, index) => {
    dummy.position.set(x, h / 2 + 0.06, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    walls.setMatrixAt(index, dummy.matrix);
    dummy.position.y = h + 0.12;
    dummy.scale.set(w + 0.11, 0.15, d + 0.11);
    dummy.updateMatrix();
    roofs.setMatrixAt(index, dummy.matrix);
    dummy.position.y = 0.095;
    dummy.scale.set(w + 0.08, 0.18, d + 0.08);
    dummy.updateMatrix();
    foundation.setMatrixAt(index, dummy.matrix);
  });
  walls.castShadow = walls.receiveShadow = roofs.castShadow = roofs.receiveShadow = foundation.receiveShadow = true;
  city.add(walls, roofs, foundation);

  const roadTexture = gritTexture(221, 1);
  const roadMaterial = new THREE.MeshStandardMaterial({color: 0xcbb295, map: roadTexture, bumpMap: roadTexture, bumpScale: 0.035, roughness: 1});
  const roadPosition: number[] = [], roadUV: number[] = [], roadIndex: number[] = [];
  for (let i = 0; i < 72; i++) {
    const x = -9.0 + i * 0.82;
    const width = 1.33 + Math.sin(i * 1.37) * 0.14;
    roadPosition.push(x, 0.019, streetZ(x) - width, x, 0.019, streetZ(x) + width);
    roadUV.push(i / 4, 0, i / 4, 1);
    if (i > 0) {
      const k = i * 2;
      roadIndex.push(k-2, k-1, k, k, k-1, k+1);
    }
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPosition, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUV, 2));
  roadGeo.setIndex(roadIndex);
  roadGeo.computeVertexNormals();
  const road = new THREE.Mesh(roadGeo, roadMaterial);
  road.receiveShadow = true;
  city.add(road);
  const pottery = new THREE.MeshStandardMaterial({color: 0x925b44, roughness: 0.94});
  const jarGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0,0), new THREE.Vector2(0.11,0), new THREE.Vector2(0.18,0.14),
    new THREE.Vector2(0.155,0.28), new THREE.Vector2(0.078,0.34), new THREE.Vector2(0.091,0.37),
    new THREE.Vector2(0.069,0.37),
  ], 12);
  for (const [x, sign] of [[-5.75,-1],[-3.19,1],[2.92,-1],[7.53,1],[14.5,1],[18.9,-1]]) {
    const jar = new THREE.Mesh(jarGeo, pottery);
    jar.position.set(x, 0.011, streetZ(x) + sign * 1.48);
    jar.castShadow = jar.receiveShadow = true;
    city.add(jar);
  }
  for (let i = 0; i < 21; i++) {
    const x = i < 5 ? 12.9 + (i % 3) * 1.2 : 29 + (i % 8) * 2.7;
    const z = i < 5 ? 8.2 + Math.floor(i / 2) * 1.6 : (i % 2 ? 21.5 : -24.1) + (random() - 0.5) * 3.2;
    const palm = createDatePalm(2.95 + random() * 1.6, i * 81 + 23);
    palm.position.set(x, 0.02, z);
    city.add(palm);
  }
  detailMadinah(city, walls, roofs);
  return city;
}

function detailMadinah(city: THREE.Group, walls: THREE.InstancedMesh, roofs: THREE.InstancedMesh) {
  const rng = mulberry32(234);
  const clay = createSandstoneBrickTexture(3, 2);
  const roofGrit = gritTexture(129, 1);
  const doorsMaterial = new THREE.MeshStandardMaterial({color: 0x754b2c, map: createWoodPlankTexture('#9b7148'), roughness: 0.97});
  const recessMaterial = new THREE.MeshStandardMaterial({color: 0x2b211b, roughness: 1});
  const beamMaterial = new THREE.MeshStandardMaterial({color: 0x634a36, roughness: 0.98});
  const wallMaterial = walls.material as THREE.MeshStandardMaterial;
  wallMaterial.map = clay;
  wallMaterial.bumpMap = clay;
  wallMaterial.bumpScale = 0.075;
  wallMaterial.color.setHex(0xe0c4a8);
  const roofMaterial = roofs.material as THREE.MeshStandardMaterial;
  roofMaterial.map = roofGrit;
  roofMaterial.bumpMap = roofGrit;
  roofMaterial.bumpScale = 0.042;
  roofMaterial.color.setHex(0xc19f84);
  const block = new THREE.BoxGeometry(1, 1, 1);
  const doors = new THREE.InstancedMesh(block, doorsMaterial, walls.count * 2);
  const openings = new THREE.InstancedMesh(block, recessMaterial, walls.count * 4);
  const beams = new THREE.InstancedMesh(block, beamMaterial, walls.count * 7);
  const meshMatrix = new THREE.Matrix4();
  const dummy = new THREE.Object3D();
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), size = new THREE.Vector3();
  const tone = new THREE.Color();
  let doorIndex = 0, openingIndex = 0, beamIndex = 0;
  const add = (mesh: THREE.InstancedMesh, index: number, x: number, y: number, z: number, w: number, h: number, d: number) => {
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    mesh.setMatrixAt(index,dummy.matrix);
  };
  for (let i = 0; i < walls.count; i++) {
    walls.getMatrixAt(i, meshMatrix);
    meshMatrix.decompose(p, q, size);
    walls.setColorAt(i, tone.setHSL(0.085 + rng() * 0.063, 0.16 + rng() * 0.20, 0.59 + rng() * 0.34));
    roofs.setColorAt(i, tone.setHSL(0.08 + rng() * 0.054, 0.14 + rng() * 0.16, 0.60 + rng() * 0.32));
    for (const sign of [-1, 1]) {
      const z = p.z + (size.z / 2 + 0.014) * sign;
      add(doors, doorIndex++, p.x + size.x * 0.15, 0.58, z, 0.61, 1.02, 0.037);
      add(openings, openingIndex++, p.x - size.x * 0.23, p.y + 0.30, z, 0.31, 0.29, 0.06);
      add(openings, openingIndex++, p.x - size.x * 0.23, p.y + 0.20, z + sign * 0.025, 0.38, 0.055, 0.095);
      add(beams, beamIndex++, p.x + size.x * 0.15, 1.14, z + sign * 0.045, 0.77, 0.10, 0.15);
      for (const dx of [-0.31, 0.24]) {
        add(beams, beamIndex++, p.x + size.x * dx, p.y + size.y * 0.37, z + sign * 0.045, 0.10, 0.095, 0.22);
      }
    }
    add(beams, beamIndex++, p.x, p.y + size.y * 0.49, p.z, size.x * 0.88, 0.091, 0.11);
  }
  doors.receiveShadow = openings.receiveShadow = beams.receiveShadow = true;
  city.add(doors, openings, beams);
}

export function makeSurveySheet() {
  const canvas = document.createElement('canvas');
  canvas.width = 960; canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(1156);
  ctx.fillStyle = '#cfb089';
  ctx.fillRect(0, 0, 960, 640);
  for (let i = 0; i < 15000; i++) {
    ctx.fillStyle = rng() > 0.55 ? 'rgba(116,73,41,0.22)' : 'rgba(254,228,181,0.42)';
    ctx.fillRect(rng() * 960, rng() * 640, rng() * 4 + 0.6, rng() * 2 + 0.3);
  }
  ctx.strokeStyle = '#8d7460';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(692, 531, 390 - i * 20, 285 - i * 13, -0.35, 2.9, 4.96);
    ctx.stroke();
  }
  ctx.fillStyle = '#8d6248';
  for (let i = 0; i < 21; i++) {
    const x = 289 + (i % 6) * 53 + rng() * 10;
    const y = 139 + Math.floor(i / 6) * 41 + rng() * 8;
    ctx.fillRect(x, y, 17 + rng() * 10, 11 + rng() * 5);
  }
  ctx.strokeStyle = '#7a614d';
  ctx.lineWidth = 3;
  ctx.strokeRect(35, 32, 890, 571);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(1.63, 0.87), new THREE.MeshStandardMaterial({map, bumpMap: map, bumpScale: 0.013, color: 0xffe7c9, roughness: 0.92}));
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(0, 0.70, -0.04);
  surface.receiveShadow = true;
  return surface;
}

const down = new THREE.Vector3(0, -1, 0);
const reverse = new THREE.Quaternion();

export function reachRight(actor: BeanCharacter, worldPoint: THREE.Vector3) {
  const shoulder = actor.rightShoulder;
  const elbow = actor.rightElbow;
  const target = actor.bodyGroup.worldToLocal(worldPoint.clone());
  const direction = target.sub(shoulder.position);
  const distance = THREE.MathUtils.clamp(direction.length(), 0.015, 0.554);
  direction.normalize();
  const out = new THREE.Vector3(1, -0.31, 0);
  out.addScaledVector(direction, -out.dot(direction)).normalize();
  const mid = direction.clone().multiplyScalar(distance * 0.5);
  mid.addScaledVector(out, Math.sqrt(0.28 ** 2 - (distance * 0.5) ** 2));
  shoulder.quaternion.setFromUnitVectors(down, mid.clone().normalize());
  reverse.copy(shoulder.quaternion).invert();
  const forearm = direction.multiplyScalar(distance).sub(mid).normalize().applyQuaternion(reverse);
  elbow.quaternion.setFromUnitVectors(down, forearm);
}

export function lookToward(actor: BeanCharacter, localX: number, localZ: number, tilt = 0) {
  const yaw = Math.atan2(localX - actor.root.position.x, localZ - actor.root.position.z);
  const delta = Math.atan2(Math.sin(yaw - actor.root.rotation.y), Math.cos(yaw - actor.root.rotation.y));
  actor.headGroup.rotation.set(tilt, THREE.MathUtils.clamp(delta, -1, 1), 0);
}
