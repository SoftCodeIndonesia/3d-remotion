import * as THREE from 'three';
import { staticFile } from 'remotion';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { BeanCharacter } from './BeanCharacter';
import { dressHijazActor } from './HijazDress';

function smoothCoat(geometry: THREE.BufferGeometry) {
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const lookup = new Map<string, THREE.Vector3>();
  const keys: string[] = [];
  for (let i = 0; i < positions.count; i++) {
    const key = [positions.getX(i), positions.getY(i), positions.getZ(i)].map((value) => Math.round(value * 1e7)).join(',');
    keys.push(key);
    let sum = lookup.get(key);
    if (!sum) {
      sum = new THREE.Vector3();
      lookup.set(key, sum);
    }
    sum.x += normals.getX(i);
    sum.y += normals.getY(i);
    sum.z += normals.getZ(i);
  }
  for (const sum of lookup.values()) sum.normalize();
  keys.forEach((key, i) => {
    const normal = lookup.get(key)!;
    normals.setXYZ(i, normal.x, normal.y, normal.z);
  });
  normals.needsUpdate = true;
}

export async function loadChapterHorses() {
  const asset = await new GLTFLoader().loadAsync(staticFile('models/horse-quaternius.glb'));
  const walk = asset.animations.find((clip) => clip.name.endsWith('|Walk'));
  const idle = asset.animations.find((clip) => clip.name.endsWith('|Idle'));
  const gallop = asset.animations.find((clip) => clip.name.endsWith('|Gallop'));
  if (!walk) throw new Error('Horse asset has no walk animation');
  asset.scene.traverse((node) => {
    if (node instanceof THREE.Mesh && node.material instanceof THREE.MeshStandardMaterial && ['Main', 'Main_Dark', 'Muzzle'].includes(node.material.name)) {
      smoothCoat(node.geometry);
    }
  });

  return [0x573524, 0x855033, 0x40332d].map((coatColor, index) => {
    const root = new THREE.Group();
    const model = clone(asset.scene);
    model.scale.setScalar(0.41 + index * 0.012);
    root.add(model);
    model.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.castShadow = true;
      node.receiveShadow = true;
      node.frustumCulled = false;
      const tint = (original: THREE.MeshStandardMaterial) => {
        const material = original.clone();
        material.roughness = 0.81;
        if (material.name === 'Main') material.color.setHex(coatColor);
        return material;
      };
      node.material = Array.isArray(node.material) ? node.material.map(tint) : tint(node.material);
    });

    const saddle = new THREE.Group();
    const blanket = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 10),
      new THREE.MeshStandardMaterial({ color: index === 1 ? 0x9a492b : 0x59422f, roughness: 0.96 }),
    );
    blanket.scale.set(0.26, 0.115, 0.36);
    blanket.castShadow = true;
    saddle.add(blanket);
    root.add(saddle);

    const rider = new BeanCharacter({ armor: index === 1 ? 'enemyGreen' : 'enemyBrown', headgear: 'none', expression: 'focused' });
    const costumes = [
      { finish: 'charcoal', dye: '#644a54', wrap: 0xbba48a, cloak: 0x65434e, crownHeight: 0.37 },
      { finish: 'iron', dye: '#753e34', wrap: 0xd1c39e, cloak: 0x9e4635, crownHeight: 0.43 },
      { finish: 'bronze', dye: '#8e754c', wrap: 0x9b866d, cloak: 0x94713c, crownHeight: 0.33 },
    ] as const;
    const costume = costumes[index];
    const flutter = dressHijazActor(rider, 'mail', costume.dye, costume.wrap, { ...costume, cloakLength: 0.57 });
    rider.root.scale.setScalar(0.89);
    saddle.add(rider.root);
    rider.leftHip.position.x = -0.20;
    rider.rightHip.position.x = 0.20;
    const reinMaterial = new THREE.MeshStandardMaterial({ color: 0x2e241a, roughness: 0.92 });
    const reinGeometry = new THREE.CylinderGeometry(0.010, 0.010, 1, 6);
    const reins = [-1, 1].map(() => new THREE.Mesh(reinGeometry, reinMaterial));
    root.add(...reins);
    const head = model.getObjectByName('Head');
    const headPosition = new THREE.Vector3();
    const handPosition = new THREE.Vector3();
    const direction = new THREE.Vector3();
    const localY = new THREE.Vector3(0, 1, 0);

    const mixer = new THREE.AnimationMixer(model);
      const actions = {
        walk: mixer.clipAction(walk),
        idle: mixer.clipAction(idle ?? walk),
        gallop: mixer.clipAction(gallop ?? walk),
      };
      let active = actions.walk.play();
    const spine = model.getObjectByName('Torso2');
    const position = new THREE.Vector3();
      const move = (time: number, gait: keyof typeof actions = 'walk') => {
        if (actions[gait] !== active) {
          active.stop();
          active = actions[gait].reset().play();
        }
      mixer.setTime(time + index * 0.37);
      model.updateMatrixWorld(true);
      if (spine) {
        spine.getWorldPosition(position);
        root.worldToLocal(position);
      }
      saddle.position.set(0, 1.36 + (position.y - 1.25) * 0.6, position.z * 0.5 - 0.12);
      rider.setSit(time, index);
      flutter?.(time + index * 0.77, 0.9);
      rider.root.position.y = -0.40;
      rider.leftShoulder.rotation.set(-1.05, 0.08, 0.12);
      rider.rightShoulder.rotation.set(-1.09, -0.08, -0.12);
      rider.leftElbow.rotation.x = -0.30;
      rider.rightElbow.rotation.x = -0.28;
      rider.leftHip.rotation.set(-0.72, 0, 0.32);
      rider.rightHip.rotation.set(-0.72, 0, -0.32);
      rider.leftKnee.rotation.x = 0.88;
      rider.rightKnee.rotation.x = 0.88;
      rider.headGroup.rotation.y = Math.sin(time * 0.8 + index) * 0.17;
      root.updateWorldMatrix(true, true);
      if (head) {
        head.getWorldPosition(headPosition);
        root.worldToLocal(headPosition);
        const ends = [rider.leftHandGroup, rider.rightHandGroup];
        reins.forEach((rein, side) => {
          ends[side].getWorldPosition(handPosition);
          root.worldToLocal(handPosition);
          const bit = headPosition.clone();
          bit.x += side === 0 ? -0.09 : 0.09;
          bit.y -= 0.18;
          bit.z += 0.23;
          direction.subVectors(bit, handPosition);
          rein.scale.y = direction.length();
          rein.position.copy(handPosition).lerp(bit, 0.5);
          rein.quaternion.setFromUnitVectors(localY, direction.normalize());
        });
      }
    };

    return { root, move };
  });
}
