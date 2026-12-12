import * as THREE from "three";
import { BeanCharacter } from "../three/BeanCharacter";
import type { SceneController } from "../three/sharedHelpers";
import { dressHijazActor } from "../three/HijazDress";

const costumeColors = {
  salman: ['#426f74', 0xb9a98e],
  ivory: ['#c4b492', 0xb6a17f],
  ochre: ['#a5754a', 0xb69670],
  maroon: ['#86525a', 0xb6a18d],
  violet: ['#776379', 0xc5a987],
} as const;
function stageCostume(person: BeanCharacter, role: keyof typeof costumeColors) {
  const [dye, wrap] = costumeColors[role];
  return dressHijazActor(person, 'cloth', dye, wrap, {cloak: wrap, cloakLength: 0.62, crownHeight: 0.34});
}

// Contemporary, intimate illustration of praying for a friend. The light is
// symbolic; no angel or unseen event is depicted as a character.
export function doaDiamDiam(duration: number): SceneController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x172b39);
  scene.fog = new THREE.Fog(0x172b39, 15, 30);
  const camera = new THREE.PerspectiveCamera(43, 9 / 16, 0.1, 80);
  scene.add(new THREE.HemisphereLight(0xcce9f3, 0x405044, 2.2));
  const key = new THREE.DirectionalLight(0xffd9a3, 3.0);
  key.position.set(-4, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.PointLight(0x85d7cd, 22, 12);
  rim.position.set(2, 3, -2);
  scene.add(rim);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({color: 0x324a45, roughness: 1}),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 26),
    new THREE.MeshStandardMaterial({color: 0xb9a88c, roughness: 1}),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.y = 0.012;
  path.receiveShadow = true;
  scene.add(path);

  const wallMat = new THREE.MeshStandardMaterial({color: 0xd4b995, roughness: 0.94});
  const roofMat = new THREE.MeshStandardMaterial({color: 0x6c7d70, roughness: 0.9});
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const house = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2 + (i % 2) * 0.35, 2.5), wallMat);
      house.position.set(side * (3.5 + (i % 2) * 0.35), 1.1, -i * 4.4 - 2);
      house.castShadow = true;
      house.receiveShadow = true;
      scene.add(house);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.18, 2.75), roofMat);
      roof.position.set(house.position.x, house.position.y + 1.18, house.position.z);
      roof.castShadow = true;
      scene.add(roof);
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.8), new THREE.MeshStandardMaterial({color: 0x76573d}));
      treeTrunk.position.set(side * 2.25, 0.9, -i * 4.4 - 0.8);
      scene.add(treeTrunk);
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), new THREE.MeshStandardMaterial({color: i % 2 ? 0x3e8063 : 0x528864, roughness: 1}));
      crown.position.set(treeTrunk.position.x, 2.15, treeTrunk.position.z);
      scene.add(crown);
    }
  }

  const main = new BeanCharacter({armor: 'peasantBrown', headgear: 'none', expression: 'neutral'});
  const friend = new BeanCharacter({armor: 'peasantBrown', headgear: 'none', expression: 'worried'});
  const mainCloth = stageCostume(main, 'salman');
  const friendCloth = stageCostume(friend, 'ivory');
  main.root.position.set(-0.45, 0, 0.7);
  friend.root.position.set(1.05, 0, -2.35);
  friend.root.rotation.y = -0.45;
  scene.add(main.root, friend.root);

  // A few separated passersby provide depth without turning a personal story
  // into a mass gathering. Their motion phases and clothing vary.
  const crowd = Array.from({length: 8}, (_, i) => {
    const person = new BeanCharacter({armor: 'peasantBrown', headgear: 'none', expression: 'neutral', castShadow: false});
    stageCostume(person, (['ochre', 'maroon', 'violet', 'ivory'] as const)[i % 4]);
    person.root.scale.setScalar(0.85);
    person.root.position.set((i % 2 ? 1 : -1) * (2.25 + (i % 3) * 0.25), 0, -4.1 - i * 1.65);
    person.root.rotation.y = i % 2 ? 0.55 : -0.55;
    scene.add(person.root);
    return person;
  });

  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.025, 8, 60),
    new THREE.MeshBasicMaterial({color: 0xf6e6a8, transparent: true, opacity: 0.0}),
  );
  glow.rotation.x = Math.PI / 2;
  glow.position.set(-0.45, 0.09, 0.7);
  scene.add(glow);
  const sparkles = Array.from({length: 14}, (_, i) => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.025 + (i % 3) * 0.007, 8, 8),
      new THREE.MeshBasicMaterial({color: 0xffe9a6, transparent: true, opacity: 0}),
    );
    scene.add(dot);
    return dot;
  });
  const smooth = (a: number, b: number, t: number) => {
    const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const lerp = THREE.MathUtils.lerp;
  return {scene, camera, update(t) {
    const walk = smooth(0.2, 4.0, t);
    main.root.position.z = lerp(1.95, 0.7, walk);
    if (t < 4.1) main.setWalk(t, 2.0);
    else {
      main.setIdle(t, 0);
      const prayer = smooth(10.4, 12.2, t);
      main.leftShoulder.rotation.x = lerp(main.leftShoulder.rotation.x, -0.85, prayer);
      main.rightShoulder.rotation.x = lerp(main.rightShoulder.rotation.x, -0.85, prayer);
      main.leftElbow.rotation.x = lerp(main.leftElbow.rotation.x, -0.8, prayer);
      main.rightElbow.rotation.x = lerp(main.rightElbow.rotation.x, -0.8, prayer);
      main.headGroup.rotation.x = -0.08 * prayer;
    }
    friend.setSit(t, 0.3);
    friend.headGroup.rotation.y = Math.sin(t * 0.55) * 0.08;
    mainCloth?.(t, t < 4 ? 0.65 : 0.15);
    friendCloth?.(t + 0.4, 0.1);
    crowd.forEach((person, i) => {
      const phase = t + i * 0.73;
      if (i % 3 === 0) person.setWalk(phase, 1.1);
      else person.setIdle(phase, i);
      person.root.position.z = -4.1 - i * 1.65 + Math.sin(phase * 0.27) * (i % 3 === 0 ? 0.32 : 0.03);
    });
    const reveal = smooth(6.5, 8.4, t) * (1 - smooth(18.5, 20.8, t));
    const prayGlow = smooth(12, 14, t) * (1 - smooth(29, duration, t));
    (glow.material as THREE.MeshBasicMaterial).opacity = 0.30 * Math.max(reveal, prayGlow);
    glow.scale.setScalar(1 + t * 0.012);
    sparkles.forEach((dot, i) => {
      const a = i * 2.399 + t * 0.15;
      const radius = 0.7 + (i % 4) * 0.18;
      dot.position.set(main.root.position.x + Math.cos(a) * radius, 0.8 + (i % 5) * 0.22 + Math.sin(t * 1.1 + i) * 0.08, main.root.position.z + Math.sin(a) * radius);
      (dot.material as THREE.MeshBasicMaterial).opacity = Math.max(reveal, prayGlow) * (0.45 + 0.3 * Math.sin(t * 1.8 + i));
    });

    // Every shot has a purposeful drift. A smooth push links the opening walk
    // to the friend's reaction, then the camera returns to the quiet prayer.
    const friendShot = smooth(4.0, 7.3, t) * (1 - smooth(9.0, 11.0, t));
    const wider = smooth(20.5, 24.5, t);
    const px = lerp(-0.65 + 0.18 * Math.sin(t * 0.17), 0.78, friendShot);
    const py = lerp(1.50, 1.57, wider);
    const pz = lerp(5.0 - 0.55 * smooth(0, 3.0, t), 7.1, wider);
    camera.position.set(px, py, pz);
    camera.lookAt(lerp(-0.32, 0.88, friendShot), 1.0, lerp(0.12, -1.9, friendShot));
  }};
}
