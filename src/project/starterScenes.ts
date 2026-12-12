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

const strideLength = 0.82;
const stance = 0.58;
const legLength = 0.28;
const { clamp, lerp, euclideanModulo } = THREE.MathUtils;

function ease(start: number, end: number, t: number) {
  const progress = clamp((t - start) / (end - start), 0, 1);
  return progress * progress * (3 - 2 * progress);
}

function walk(person: BeanCharacter, distance: number, t: number, weight = 1) {
  person.setIdle(t);
  person.headGroup.rotation.set(0, 0, 0);
  const cycle = distance / strideLength;
  const swing = Math.sin(cycle * Math.PI * 2);
  // Travel and foot phase use the same distance. During stance the ankle
  // moves back by the distance traveled by the root, keeping it planted.
  const bodyY = -0.022 - 0.012 * Math.cos(cycle * Math.PI * 4);
  person.bodyGroup.position.y = lerp(-0.038, bodyY, weight);
  person.leftShoulder.rotation.x = lerp(0.10, -0.30 * swing, weight);
  person.rightShoulder.rotation.x = lerp(0.10, 0.30 * swing, weight);
  person.leftElbow.rotation.x = lerp(-0.20, -0.38 - 0.16 * swing, weight);
  person.rightElbow.rotation.x = lerp(-0.20, -0.38 + 0.16 * swing, weight);

  const legs = [
    [person.leftHip, person.leftKnee],
    [person.rightHip, person.rightKnee],
  ] as const;
  legs.forEach(([hip, knee], index) => {
    const phase = euclideanModulo(cycle + index * 0.5, 1);
    const airborne = clamp((phase - stance) / (1 - stance), 0, 1);
    const reach = strideLength * stance / 2;
    const forward = phase < stance
      ? reach - phase * strideLength
      : lerp(-reach, reach, ease(0, 1, airborne));
    const lift = Math.sin(Math.PI * airborne) ** 2 * 0.105;
    const down = 0.54 + person.bodyGroup.position.y - 0.045 - lift * weight;
    const z = forward * weight;
    const extension = Math.min(Math.hypot(z, down), legLength * 2);
    const bend = Math.acos(extension / (legLength * 2));
    hip.rotation.x = -Math.atan2(z, down) - bend;
    knee.rotation.x = 2 * bend;
  });
}

type Position = [number, number, number];
type Shot = {
  start: number;
  end: number;
  positions: [Position, Position, Position];
  focus: [Position, Position, Position];
  fov: number;
};

function cameraRail(points: Position[]) {
  return new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
}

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
  scene.add(main.root, friend.root);
  const bench = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({color: 0x80553b, roughness: 0.87});
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 0.50), wood);
  seat.position.y = 0.39;
  bench.add(seat);
  for (const x of [-0.42, 0.42]) {
    const support = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.39), wood);
    support.position.set(x, 0.17, 0);
    bench.add(support);
  }
  bench.position.set(1.20, 0, -3.55);
  bench.rotation.y = -0.30;
  bench.traverse(object => {
    if (object instanceof THREE.Mesh) object.castShadow = true;
  });
  scene.add(bench);

  const passersby = Array.from({length: 8}, (_, index) => {
    const person = new BeanCharacter({armor: 'peasantBrown', headgear: 'none', castShadow: false});
    const cloth = stageCostume(person, (['ochre', 'maroon', 'violet', 'ivory'] as const)[index % 4]);
    const scale = 0.77 + (index % 4) * 0.035;
    const direction = index % 2 === 0 ? 1 : -1;
    const x = direction * (0.77 + (index % 3) * 0.25);
    const speed = 0.79 + (index % 5) * 0.054;
    person.root.scale.setScalar(scale);
    person.root.rotation.y = direction === 1 ? 0 : Math.PI;
    scene.add(person.root);
    return {person, cloth, scale, direction, x, speed};
  });

  // The cuts follow the narration. Within each shot, both the camera
  // and its point of interest travel on a continuous rail.
  const shots: Shot[] = [
    {start: 0, end: 3.75, fov: 47,
      positions: [[0.66, 0.56, 0.45], [0.2, 1.16, 1.85], [0.85, 1.46, 4.20]],
      focus: [[-0.37, 0.70, -2.72], [-0.37, 1.03, -1.30], [-0.50, 1.12, 0.31]]},
    {start: 3.75, end: 7.85, fov: 43,
      positions: [[1.35, 1.57, 4.72], [0.49, 1.70, 4.10], [-1.35, 1.46, 3.54]],
      focus: [[-0.46, 1.10, 0.32], [-0.56, 1.21, 0.77], [-1.05, 1.15, 1.44]]},
    {start: 7.85, end: 11.55, fov: 45,
      positions: [[0.52, 1.63, -0.12], [0.18, 1.26, -0.83], [-0.48, 1.28, -1.47]],
      focus: [[1.02, 0.92, -3.25], [1.13, 0.98, -3.34], [1.18, 1.14, -3.28]]},
    {start: 11.55, end: 16.45, fov: 39,
      positions: [[0.40, 1.20, 4.24], [-0.54, 1.37, 4.03], [-1.63, 1.58, 3.77]],
      focus: [[-1.04, 1.03, 1.41], [-1.02, 1.14, 1.43], [-1.02, 1.22, 1.47]]},
    {start: 16.45, end: 19.75, fov: 43,
      positions: [[-0.71, 1.30, -0.14], [0.12, 1.49, -0.42], [1.28, 1.69, -0.95]],
      focus: [[1.14, 1.02, -3.38], [1.18, 1.08, -3.38], [1.11, 1.04, -3.15]]},
    {start: 19.75, end: 24.90, fov: 42,
      positions: [[0.48, 1.10, 3.67], [-0.53, 1.31, 3.85], [-1.72, 1.76, 4.25]],
      focus: [[-1.02, 1.01, 1.58], [-1.04, 1.26, 1.46], [-1.04, 1.18, 1.42]]},
    {start: 24.90, end: 29.10, fov: 46,
      positions: [[-1.60, 1.41, 4.33], [-0.88, 1.99, 5.25], [0.48, 2.49, 6.22]],
      focus: [[-0.92, 1.02, 1.26], [-0.48, 0.99, 0.51], [-0.08, 0.91, -0.20]]},
    {start: 29.10, end: duration, fov: 43,
      positions: [[1.23, 1.51, 5.15], [0.36, 1.38, 4.48], [-0.58, 1.31, 3.93]],
      focus: [[-0.51, 1.10, 0.59], [-0.52, 1.13, 0.62], [-0.52, 1.16, 0.62]]},
  ];
  const rails = shots.map(shot => ({
    ...shot, positionRail: cameraRail(shot.positions), focusRail: cameraRail(shot.focus),
  }));
  const focus = new THREE.Vector3();

  return {scene, camera, update(t) {
    // Three sets of steps: down the lane, to the quiet edge, and back.
    const approach = Math.min(t * 0.93, 3.13);
    const aside = clamp((t - 5.42) * 0.90, 0, 1.32);
    const returnToLane = clamp((t - 25.70) * 0.91, 0, 0.99);
    main.root.position.set(-0.38 - aside * 0.495 + returnToLane * 0.52, 0,
      -2.82 + approach + aside * 0.869 - returnToLane * 0.854);

    const walkingIn = (1 - ease(3.09, 3.37, t));
    const steppingAside = ease(5.42, 5.66, t) * (1 - ease(6.65, 6.89, t));
    const leaving = ease(25.70, 25.94, t) * (1 - ease(26.55, 26.79, t));
    const movement = Math.max(walkingIn, steppingAside, leaving);
    walk(main, t < 5.42 ? approach : t < 25.70 ? aside : returnToLane, t, movement);

    const glance = ease(2.20, 2.51, t) * (1 - ease(4.55, 4.93, t));
    const quietTurn = ease(5.01, 5.54, t) * (1 - ease(6.72, 7.16, t));
    const turnBack = ease(24.95, 25.70, t) * (1 - ease(26.75, 27.50, t));
    main.root.rotation.y = 0.38 * glance - 0.52 * quietTurn + 2.59 * turnBack;
    main.headGroup.rotation.y = 0.42 * glance - 0.13 * quietTurn;
    const firstPrayer = ease(11.74, 12.42, t) * (1 - ease(15.60, 16.25, t));
    const examplePrayer = ease(19.80, 20.48, t) * (1 - ease(24.62, 25.23, t));
    const prayer = Math.max(firstPrayer, examplePrayer);
    const breath = Math.sin(t * 3.3) * 0.045;
    const secondPhrase = ease(22.95, 23.24, t) * (1 - ease(23.72, 24.06, t));
    main.leftShoulder.rotation.set(lerp(main.leftShoulder.rotation.x, -0.88 + breath, prayer), 0.23 * prayer, lerp(0.16, 0.24, prayer));
    main.rightShoulder.rotation.set(lerp(main.rightShoulder.rotation.x, -0.91 + breath - 0.13 * secondPhrase, prayer), -0.23 * prayer, lerp(-0.16, -0.24, prayer));
    main.leftElbow.rotation.x = lerp(main.leftElbow.rotation.x, -1.47 + breath, prayer);
    main.rightElbow.rotation.x = lerp(main.rightElbow.rotation.x, -1.42 - breath, prayer);
    main.headGroup.rotation.x = prayer * (0.17 + 0.09 * secondPhrase) + glance * 0.055;
    mainCloth?.(t, 0.14 + 0.48 * movement);

    friend.root.position.set(1.20, 0, -3.35);
    friend.root.rotation.y = -0.30;
    friend.setSit(t, 0.8);
    const settles = ease(7.95, 8.46, t);
    const lookDown = settles * (1 - ease(10.35, 11.08, t));
    const rub = ease(8.48, 8.94, t) * (1 - ease(10.02, 10.48, t));
    const braces = ease(17.03, 17.49, t) * (1 - ease(18.87, 19.57, t));
    friend.bodyGroup.rotation.x = 0.06 + 0.20 * lookDown + 0.26 * braces;
    friend.headGroup.rotation.set(0.06 + 0.28 * lookDown + 0.18 * braces, -0.19 * (1 - lookDown) + 0.20 * braces, -0.07 * rub);
    friend.leftShoulder.rotation.x -= 0.17 * braces;
    friend.rightShoulder.rotation.set(-0.22 - 0.93 * rub - 0.12 * braces, -0.12 - 0.31 * rub, -0.14 - 0.15 * rub);
    friend.rightElbow.rotation.x = -0.35 - (1.24 + 0.12 * Math.sin(t * 8)) * rub;
    friendCloth?.(t + 0.4, 0.15);

    passersby.forEach(({person, cloth, scale, direction, x, speed}, index) => {
      const distance = t * speed + index * 3.24;
      const depth = euclideanModulo(distance, 25);
      const z = direction === 1 ? -27 + depth : -2 - depth;
      const benchClearance = direction === 1 ? 0.41 * (1 - ease(0.3, 1.55, Math.abs(z + 3.45))) : 0;
      person.root.position.set(x - benchClearance + Math.sin(distance * 0.41) * 0.06, 0, z);
      walk(person, distance / scale, t);
      person.headGroup.rotation.y = Math.sin(t * 1.29 + index * 1.74) * 0.13;
      person.root.visible = depth > 0.10 && depth < 24.9;
      cloth?.(t + index, 0.48);
    });

    const rail = rails.find(shot => t < shot.end) ?? rails[rails.length - 1];
    const progress = clamp((t - rail.start) / (rail.end - rail.start), 0, 1);
    rail.positionRail.getPointAt(progress, camera.position);
    rail.focusRail.getPointAt(progress, focus);
    camera.lookAt(focus);
    if (camera.fov !== rail.fov) {
      camera.fov = rail.fov;
      camera.updateProjectionMatrix();
    }
  }};
}
