import * as THREE from "three";
import type { BeanCharacter } from "../three/BeanCharacter";
import type { SceneController } from "../three/sharedHelpers";
import { makeResident } from './kampungCostumes';
import { createMosqueSet } from './mosqueSet';
import { addKampungSet } from './kampungSet';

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

const lowerLegAxis = new THREE.Vector3(0, -1, 0);

function foldLeg(hip: THREE.Group, knee: THREE.Group, upper: THREE.Vector3, lower: THREE.Vector3) {
  hip.quaternion.setFromUnitVectors(lowerLegAxis, upper.normalize());
  lower.normalize().applyQuaternion(hip.quaternion.clone().invert());
  knee.quaternion.setFromUnitVectors(lowerLegAxis, lower);
}

function sitForPrayer(person: BeanCharacter, t: number) {
  const breath = Math.sin(t * 2.65);
  const settles = ease(7.2, 7.95, t);
  person.bodyGroup.position.y = -0.372 + 0.009 * breath + 0.027 * (1 - settles);
  person.bodyGroup.rotation.set(0.035 + 0.015 * (1 - settles), 0, 0.009 * breath);
  foldLeg(person.leftHip, person.leftKnee,
    new THREE.Vector3(-0.19, -0.070, 0.194), new THREE.Vector3(0.246, -0.057, 0.121));
  foldLeg(person.rightHip, person.rightKnee,
    new THREE.Vector3(0.21, -0.061, 0.177), new THREE.Vector3(-0.230, -0.070, 0.143));

  const begins = 0.80 * ease(10.80, 11.60, t);
  const secondPhrase = ease(22.87, 23.16, t) * (1 - ease(23.82, 24.16, t));
  const spokenPrayer = 0.20 * ease(19.7, 20.45, t);
  const prayer = (begins + spokenPrayer) * (1 - ease(24.7, 25.48, t));
  const closingNod = ease(25.4, 26.0, t) * (1 - ease(26.05, 26.54, t));
  person.leftShoulder.rotation.set(lerp(-0.36, -0.91 + 0.028 * breath, prayer), 0.22, 0.19);
  person.rightShoulder.rotation.set(lerp(-0.35, -0.95 + 0.031 * breath - 0.10 * secondPhrase, prayer), -0.22, -0.20);
  person.leftElbow.rotation.set(lerp(-0.24, -1.44, prayer), 0, 0);
  person.rightElbow.rotation.set(lerp(-0.21, -1.40 - 0.06 * secondPhrase, prayer), 0, 0);
  person.headGroup.rotation.set(0.065 + 0.13 * prayer + 0.12 * closingNod, -0.08 * (1 - prayer), 0.011 * breath);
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
  scene.background = new THREE.Color(0x69959e);
  scene.fog = new THREE.Fog(0x90aaab, 10, 25);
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

  const outside = new THREE.Group();
  scene.add(outside);
  addKampungSet(outside);
  const indoor = createMosqueSet();
  scene.add(indoor);
  const outfit = {shirt: 0x34726b, trousers: 0x303e49, skin: 0xb87f55, style: 'koko'} as const;
  const main = makeResident(outfit);
  outside.add(main.root);

  const worshipper = makeResident({...outfit, barefoot: true});
  worshipper.root.position.set(-0.20, 0, 0);
  worshipper.root.rotation.y = 0.08;
  indoor.add(worshipper.root);
  const outdoorBackground = new THREE.Color(0x69959e);
  const indoorBackground = new THREE.Color(0xcbd1b9);
  const outdoorFog = new THREE.Fog(0x90aaab, 10, 25);
  const indoorFog = new THREE.Fog(0xd8dcc3, 8, 20);

  const passersby = Array.from({length: 8}, (_, index) => {
    const person = makeResident({
      shirt: [0xb1995e, 0x698d99, 0x877b98, 0x66754e][index % 4],
      trousers: [0x504f52, 0x35484e, 0x675e51][index % 3],
      skin: [0xac7654, 0xc19067, 0x915d46][index % 3],
      style: (['polo', 'tee', 'workshirt'] as const)[index % 3],
    }, false, false);
    const scale = 0.77 + (index % 4) * 0.035;
    const direction = index % 2 === 0 ? 1 : -1;
    const x = direction * (0.77 + (index % 3) * 0.25);
    const speed = 0.79 + (index % 5) * 0.054;
    person.root.scale.setScalar(scale);
    person.root.rotation.y = direction === 1 ? 0 : Math.PI;
    outside.add(person.root);
    return {person, scale, direction, x, speed};
  });

  // The cuts follow the narration. Within each shot, both the camera
  // and its point of interest travel on a continuous rail.
  const shots: Shot[] = [
    {start: 0, end: 3.75, fov: 47,
      positions: [[0.66, 0.56, 0.45], [0.2, 1.16, 1.85], [0.85, 1.46, 4.20]],
      focus: [[-0.37, 0.70, -2.72], [-0.37, 1.03, -1.30], [-0.50, 1.12, 0.31]]},
    {start: 3.75, end: 7.18, fov: 43,
      positions: [[1.30, 1.53, 4.59], [0.49, 1.67, 4.07], [-1.28, 1.45, 3.52]],
      focus: [[-0.46, 1.10, 0.32], [-0.53, 1.19, 0.58], [-1.05, 1.15, 1.44]]},
    {start: 7.18, end: 11.95, fov: 43,
      positions: [[1.22, 2.31, 4.45], [0.84, 1.98, 3.95], [0.42, 1.77, 3.68]],
      focus: [[-0.10, 1.03, -0.23], [-0.12, 1.11, -0.03], [-0.10, 1.21, 0.00]]},
    {start: 11.95, end: 17.25, fov: 45,
      positions: [[0.62, 1.63, 3.46], [-0.18, 1.52, 3.33], [-0.87, 1.63, 3.48]],
      focus: [[-0.07, 1.23, 0.12], [-0.02, 1.26, 0.10], [0.02, 1.28, 0.09]]},
    {start: 17.25, end: 25.13, fov: 44,
      positions: [[-1.27, 1.67, 3.69], [-0.62, 1.55, 3.37], [0.34, 1.65, 3.20]],
      focus: [[0.03, 1.26, 0.04], [-0.01, 1.24, 0.10], [-0.01, 1.25, 0.12]]},
    {start: 25.13, end: duration, fov: 43,
      positions: [[0.38, 1.73, 3.32], [0.93, 2.04, 4.01], [1.34, 2.18, 4.64]],
      focus: [[-0.11, 1.04, 0.05], [-0.12, 1.01, -0.12], [-0.14, 1.17, -0.28]]},
  ];
  const rails = shots.map(shot => ({
    ...shot, positionRail: cameraRail(shot.positions), focusRail: cameraRail(shot.focus),
  }));
  const focus = new THREE.Vector3();

  return {scene, camera, update(t) {
    const insideMosque = t >= 7.18;
    indoor.visible = insideMosque;
    outside.visible = !insideMosque;
    scene.background = insideMosque ? indoorBackground : outdoorBackground;
    scene.fog = insideMosque ? indoorFog : outdoorFog;

    if (insideMosque) {
      sitForPrayer(worshipper, t);
    } else {
      const approach = Math.min(t * 0.93, 3.13);
      const aside = clamp((t - 5.42) * 0.90, 0, 1.32);
      main.root.position.set(-0.38 - aside * 0.495, 0, -2.82 + approach + aside * 0.869);
      const walkingIn = 1 - ease(3.09, 3.37, t);
      const steppingAside = ease(5.42, 5.66, t) * (1 - ease(6.65, 6.89, t));
      walk(main, t < 5.42 ? approach : aside, t, Math.max(walkingIn, steppingAside));
      const glance = ease(2.20, 2.51, t) * (1 - ease(4.55, 4.93, t));
      const quietTurn = ease(5.01, 5.54, t) * (1 - ease(6.72, 7.16, t));
      main.root.rotation.y = 0.38 * glance - 0.52 * quietTurn;
      main.headGroup.rotation.set(0.055 * glance, 0.42 * glance - 0.13 * quietTurn, 0);

      passersby.forEach(({person, scale, direction, x, speed}, index) => {
        const distance = t * speed + index * 3.24;
        const depth = euclideanModulo(distance, 25);
        const z = direction === 1 ? -27 + depth : -2 - depth;
        person.root.position.set(x + Math.sin(distance * 0.41) * 0.06, 0, z);
        walk(person, distance / scale, t);
        person.headGroup.rotation.y = Math.sin(t * 1.29 + index * 1.74) * 0.13;
        person.root.visible = depth > 0.10 && depth < 24.9;
      });
    }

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
