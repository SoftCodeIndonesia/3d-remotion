import * as THREE from 'three';

const surface = (color: number) => new THREE.MeshStandardMaterial({color, roughness: 0.88});
type Dimensions = [number, number, number];

function box(parent: THREE.Object3D, size: Dimensions, position: Dimensions, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function archShape(width: number, height: number) {
  const radius = width / 2;
  const shoulder = height - radius;
  const shape = new THREE.Shape();
  shape.moveTo(-radius, 0);
  shape.lineTo(radius, 0);
  shape.lineTo(radius, shoulder);
  shape.absarc(0, shoulder, radius, 0, Math.PI, false);
  shape.closePath();
  return shape;
}

function archPanel(parent: THREE.Object3D, position: Dimensions, width: number, height: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(archShape(width, height)), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

export function createMosqueSet() {
  const hall = new THREE.Group();
  const plaster = surface(0xded5b7);
  const column = surface(0xbfcac0);
  const panel = surface(0x6a8a7f);
  const darkGreen = surface(0x386960);
  const brass = surface(0xb59255);
  const rug = surface(0x397269);
  const lightGlass = new THREE.MeshBasicMaterial({color: 0xafdad5});
  const clearGlass = new THREE.MeshBasicMaterial({color: 0xe8ddae});
  const wood = surface(0x7a6247);

  box(hall, [10, 0.12, 18], [0, -0.065, -1], surface(0xbab09a));
  box(hall, [10, 5.80, 0.20], [0, 2.90, -6.9], plaster);
  for (const x of [-4.9, 4.9]) {
    box(hall, [0.18, 5.8, 17], [x, 2.90, -1.0], plaster);
    box(hall, [0.19, 0.76, 16.9], [x * 0.985, 0.4, -1.0], panel);
  }
  box(hall, [9.7, 0.68, 0.06], [0, 0.34, -6.77], panel);
  box(hall, [10, 0.14, 17], [0, 5.79, -1], plaster);

  for (const x of [-2.9, 0, 2.9]) {
    archPanel(hall, [x, 0.85, -6.76], 1.98, 3.96, brass);
    archPanel(hall, [x, 0.97, -6.75], 1.82, 3.75, darkGreen);
    archPanel(hall, [x, 1.06, -6.73], 1.58, 3.55, lightGlass);
    archPanel(hall, [x, 2.58, -6.72], 1.47, 1.98, clearGlass);
    box(hall, [0.052, 3.38, 0.066], [x, 2.79, -6.71], darkGreen);
    for (const y of [1.52, 2.02, 2.55, 3.14, 3.67, 4.17]) {
      const width = y < 4.0 ? 1.55 : 1.32;
      box(hall, [width, 0.050, 0.048], [x, y, -6.70], darkGreen);
    }
    for (const dx of [-0.40, 0.40]) {
      box(hall, [0.044, 3.03, 0.041], [x + dx, 2.58, -6.68], darkGreen);
    }
  }

  for (const x of [-3.23, 3.23]) {
    for (const z of [-5.25, -0.85, 4.1]) {
      box(hall, [0.60, 0.18, 0.60], [x, 0.085, z], darkGreen);
      box(hall, [0.43, 4.8, 0.43], [x, 2.55, z], column);
      box(hall, [0.72, 0.20, 0.70], [x, 4.94, z], brass);
      box(hall, [0.61, 0.15, 0.62], [x, 5.1, z], plaster);
    }
  }

  for (let row = 0; row < 9; row++) {
    const z = -5.86 + row * 1.38;
    box(hall, [9.42, 0.012, 1.36], [0, 0.001, z], rug);
    for (const edge of [-0.61, 0.61]) {
      box(hall, [9.36, 0.002, 0.032], [0, 0.010, z + edge], brass);
    }
    for (let mark = -4; mark <= 4; mark++) {
      box(hall, [0.022, 0.002, 1.15], [mark * 1.04 + 0.51, 0.009, z], darkGreen);
    }
  }

  for (const z of [-5.2, -2.65, 1.3]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.97, 8), brass);
    cord.position.set(0, 5.23, z);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.12, 18), brass);
    rim.position.set(0, 4.70, z);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.36, 18),
      new THREE.MeshStandardMaterial({color: 0xffd991, emissive: 0xd49f59, emissiveIntensity: 0.38}));
    bulb.position.set(0, 4.50, z);
    hall.add(cord, rim, bulb);
  }

  // The window wall is behind the worshipper. The prayer rug points into the hall.
  const prayerMat = surface(0x875345);
  const matBorder = surface(0xc4a66d);
  box(hall, [1.18, 0.012, 1.72], [-0.14, 0.015, 0.18], prayerMat);
  for (const x of [-0.67, 0.39]) {
    box(hall, [0.027, 0.002, 1.55], [x, 0.022, 0.18], matBorder);
  }
  for (const z of [-0.59, 0.95]) {
    box(hall, [1.08, 0.002, 0.033], [-0.14, 0.022, z], matBorder);
  }

  const rack = new THREE.Group();
  rack.position.set(-3.68, 0, -4.62);
  box(rack, [0.86, 0.85, 0.36], [0, 0.425, 0], wood);
  for (const y of [0.34, 0.66]) box(rack, [0.75, 0.07, 0.38], [0, y, 0.10], brass);
  for (let i = 0; i < 7; i++) {
    box(rack, [0.065, 0.23 + (i % 3) * 0.02, 0.18], [-0.28 + i * 0.079, 0.79, 0.025],
      i % 2 === 0 ? darkGreen : prayerMat);
  }
  hall.add(rack);

  const windowLight = new THREE.PointLight(0xffdeb0, 19, 7);
  windowLight.position.set(-1.8, 2.4, 2.6);
  hall.add(windowLight);
  return hall;
}
