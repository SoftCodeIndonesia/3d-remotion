import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';

type Outfit = {
  shirt: number;
  trousers: number;
  skin: number;
  style: 'koko' | 'tee' | 'polo' | 'workshirt';
  shoe?: number;
};

const fabric = (color: number) => new THREE.MeshStandardMaterial({color, roughness: 0.93});

function attach(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number],
  shadow: boolean,
) {
  const piece = new THREE.Mesh(geometry, material);
  piece.position.set(...position);
  piece.castShadow = shadow;
  parent.add(piece);
  return piece;
}

export function makeResident(outfit: Outfit, worried = false, shadow = true) {
  const person = new BeanCharacter({
    armor: 'peasantBrown',
    headgear: outfit.style === 'koko' ? 'none' : 'hairCap',
    skinColor: outfit.skin,
    expression: worried ? 'worried' : 'neutral',
    castShadow: shadow,
  });
  const shirt = fabric(outfit.shirt);
  const trim = fabric(new THREE.Color(outfit.shirt).multiplyScalar(0.65).getHex());
  const trousers = fabric(outfit.trousers);
  const skin = fabric(outfit.skin);
  const shoes = fabric(outfit.shoe ?? 0x493e34);
  const torso = person.bodyGroup.children.find(child => child instanceof THREE.Mesh);
  if (torso instanceof THREE.Mesh && torso.material instanceof THREE.MeshToonMaterial) {
    // Tint the existing material and leave the silhouette and its outline in place.
    torso.material.map = null;
    torso.material.color.setHex(outfit.shirt);
    torso.material.needsUpdate = true;
    torso.scale.set(0.91, 0.96, 1.03);
  }

  const fullSleeve = outfit.style === 'koko' || outfit.style === 'workshirt';
  for (const [upper, elbow] of [
    [person.leftShoulder, person.leftElbow],
    [person.rightShoulder, person.rightElbow],
  ]) {
    for (const joint of [upper, elbow]) {
      joint.children.forEach(child => { if (child instanceof THREE.Mesh) child.visible = false; });
    }
    attach(upper, new THREE.CapsuleGeometry(0.044, 0.20, 4, 8), skin, [0, -0.124, 0], shadow);
    attach(upper, new THREE.CapsuleGeometry(0.061, fullSleeve ? 0.16 : 0.068, 4, 8),
      shirt, [0, fullSleeve ? -0.126 : -0.064, 0], shadow);
    attach(elbow, new THREE.CapsuleGeometry(0.041, 0.23, 4, 8), skin, [0, -0.125, 0], shadow);
    if (fullSleeve) {
      attach(elbow, new THREE.CapsuleGeometry(0.052, 0.158, 4, 8), shirt, [0, -0.107, 0], shadow);
      attach(elbow, new THREE.CylinderGeometry(0.052, 0.047, 0.030, 8), trim, [0, -0.219, 0], shadow);
    }
    const palm = attach(elbow, new THREE.SphereGeometry(0.050, 10, 8), skin, [0, -0.277, 0.005], shadow);
    palm.scale.set(0.82, 1.18, 0.73);
  }
  for (const [hip, knee] of [[person.leftHip, person.leftKnee], [person.rightHip, person.rightKnee]]) {
    for (const joint of [hip, knee]) {
      joint.children.forEach(child => { if (child instanceof THREE.Mesh) child.visible = false; });
    }
    attach(hip, new THREE.CapsuleGeometry(0.072, 0.145, 4, 9), trousers, [0, -0.125, 0], shadow);
    attach(knee, new THREE.CapsuleGeometry(0.058, 0.15, 4, 9), trousers, [0, -0.116, 0], shadow);
    attach(knee, new THREE.BoxGeometry(0.105, 0.035, 0.185), shoes, [0, -0.249, 0.047], shadow);
    attach(knee, new THREE.SphereGeometry(0.050, 10, 8), skin, [0, -0.222, 0.078], shadow)
      .scale.set(0.92, 0.54, 1.23);
    attach(knee, new THREE.BoxGeometry(0.103, 0.026, 0.064), shoes, [0, -0.208, 0.081], shadow)
      .rotation.y = 0.14;
  }

  if (outfit.style === 'koko') {
    const velvet = fabric(0x1b2228);
    const peci = attach(person.headGroup, new THREE.CylinderGeometry(0.249, 0.290, 0.177, 32),
      velvet, [0, 0.274, -0.011], shadow);
    peci.scale.z = 0.94;
    attach(person.headGroup, new THREE.CylinderGeometry(0.291, 0.296, 0.025, 32), fabric(0x30363b),
      [0, 0.194, -0.011], shadow).scale.z = 0.94;
    const placket = attach(person.bodyGroup, new THREE.BoxGeometry(0.044, 0.245, 0.012), trim,
      [0, 1.053, 0.237], false);
    placket.rotation.x = -0.17;
    const button = fabric(0xe5e0ce);
    for (const [y, z] of [[1.14, 0.233], [1.075, 0.247], [1.01, 0.252]]) {
      attach(person.bodyGroup, new THREE.SphereGeometry(0.012, 8, 5), button, [0, y, z], false);
    }
  } else {
    const collar = attach(person.bodyGroup, new THREE.TorusGeometry(0.135, 0.023, 6, 20),
      trim, [0, 1.243, 0.038], false);
    collar.rotation.x = -Math.PI / 2 - 0.22;
    collar.scale.y = 0.85;
    if (outfit.style !== 'tee') {
      attach(person.bodyGroup, new THREE.BoxGeometry(0.10, 0.097, 0.014), trim,
        [0.095, 1.02, 0.232], false).rotation.y = 0.22;
    }
  }
  return person;
}

export function addPhone(person: BeanCharacter) {
  const prop = new THREE.Group();
  const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.081, 0.146, 0.015), fabric(0x202930));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.128),
    new THREE.MeshBasicMaterial({color: 0x667d83}));
  glass.position.z = 0.008;
  prop.add(caseMesh, glass);
  prop.rotation.set(-0.35, Math.PI, 0.18);
  prop.position.set(0.016, -0.018, 0.038);
  person.leftHandGroup.add(prop);
}
