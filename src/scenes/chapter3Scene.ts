import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';
import {
  createOrnateMedallionCarpetTexture,
  createTallGrassCluster,
} from '../three/cinematicEnv';
import {
  createOilLamp,
  SceneController,
} from '../three/sharedHelpers';
import { mulberry32 } from '../three/textures';
import {
  addBrightDesertBackdrop,
  createCookingCauldron,
  createDatePalm,
  createDirtBasketMesh,
  createInstancedBeanArmy,
  createKhandaqTrenchTerrain,
  createMadinahHouse,
  createMajelisRoom,
  createNamePillSprite,
  createPickaxeMesh,
} from './khandaqProps';
import type { HudCue } from '../HudOverlay';
import { ch03 as cue } from '../khandaq-cues.json';
import { addChapterRidges, addBackgroundRanks, addVolcanicStones, createChapterCamera, stageCostume, textureChapterGround } from './khandaqDirection';
import { makeCampProps, makeDigDebris, makeScrub } from './khandaqCinematic';
import { gritTexture, lookToward, makeMadinahNeighborhoods } from './khandaqDetail';

/**
 * CHAPTER 3 (V2 EPIC) — BAB 3: PENGORBANAN DI BALIK PARIT
 * Bright sunlit desert daylight:
 * - Zone A (x: -14..+8): Hundreds of instanced trench workers + foreground hero diggers & basket carriers
 * - Zone B (x: +14): Giant stubborn white boulder shattering in a golden light burst
 * - Zone C (x: +48): Warm sunlit Jabir bin Abdullah's home (small meal)
 * - Zone D (x: +82): Bright sunlit Madinah courtyard filled with 100+ joyful companions at the blessed feast!
 */
export function buildChapter3Scene(durationSec: number): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 280);

  // Bright desert daylight, ground lowered to -3.4m so trench pit is completely open!
  addBrightDesertBackdrop(scene, 'day', -3.4);

  // === ZONE A & B: Long Sunlit Khandaq Trench Construction ===
  textureChapterGround(scene, 0xb89979, 412);
  addChapterRidges(scene, 'day');
  const trench = createKhandaqTrenchTerrain(82);
  trench.group.position.set(2, 0, 0);
  scene.add(trench.group);
  scene.add(createTallGrassCluster([{ x: 0, z: 7.4, radiusX: 16, radiusZ: 4, count: 160 }], 303));

  // Background instanced workforce along the trench berm (120+ companions working!)
  const spectators = addBackgroundRanks(scene, [
    [-22, 8.5, 8, 17], [-9, 9.0, 8, 13], [3, 9.4, 8, 15], [19, 8.6, 8, 16], [-12, 15.2, 9, 24], [13, 15.1, 7, 21],
  ], 'civilians', 313, Math.PI);
  const coalition = addBackgroundRanks(scene, [
    [-15, -13, 12, 24], [4, -14, 12, 24], [23, -15, 12, 24], [-11, -24, 14, 25], [11, -25, 16, 30],
  ], 'coalition', 319, 0);
  addVolcanicStones(scene, 442, [[-12, 4.8, 15, 1.8], [12, 6.5, 14, 1.4], [6.2, -5.8, 19, 1.9]]);
  scene.add(makeScrub([{x: 2, z: -8, rx: 24, rz: 3, count: 480}], 77));

  // 4 Hero Diggers inside the trench with pickaxes attached to rightHandGroup
  const diggers: BeanCharacter[] = [];
  const diggerCoords: [number, number, number, number][] = [
    [-24.0, -3.1, -0.4, 0.35], [-21.0, -3.1, 0.3, 1.40],
    [-18.4, -3.1, 0.20, 0.95], [-15.2, -3.1, -0.30, 0.77],
    [-12.0, -3.1, 0.1, 0.65], [-9.2, -3.1, -0.1, 1.05],
    [-6.0, -3.1, -0.4, 0.35],
    [-2.5, -3.1, 0.3, -0.3],
    [1.2, -3.1, -0.3, 0.25],
    [4.6, -3.1, 0.4, -0.35], [7.7, -3.1, -0.2, 1.3], [10.3, -3.1, 0.22, 0.77], [18, -3.1, 0.09, 0.9],
  ];
  const digDebris: ReturnType<typeof makeDigDebris>[] = [];
  diggerCoords.forEach(([dx, , dz, rot], i) => {
    const ch = new BeanCharacter({
      armor: 'peasantBrown',
      headgear: 'none',
      expression: 'focused',
    });
    ch.root.position.set(dx, trench.height(dx - 2, dz), dz);
    stageCostume(ch, (['ochre','ivory','scout','violet'] as const)[i % 4]);
    const grit = makeDigDebris(8);
    grit.group.position.set(dx + 0.27, ch.root.position.y + 0.08, dz + 0.36);
    scene.add(grit.group);
    digDebris.push(grit);
    ch.root.rotation.y = rot;
    ch.rightHandGroup.add(createPickaxeMesh());
    scene.add(ch.root);
    diggers.push(ch);
  });

  // 2 Dirt-basket carriers walking along the berm
  const carriers: BeanCharacter[] = [];
  for (let i = 0; i < 7; i++) {
    const c = new BeanCharacter({
      armor: i === 0 ? 'byzantineBlue' : 'peasantBrown',
      headgear: 'none',
      expression: 'worried',
    });
    c.root.position.set(-28 + i * 6, 1.50, 3.8);
    stageCostume(c, (['ivory','ochre','scout'] as const)[i % 3]);
    c.root.rotation.y = Math.PI / 2 - 0.2;
    c.chestPropGroup.add(createDirtBasketMesh());
    scene.add(c.root);
    carriers.push(c);
  }

  // Flying dirt clods
  const boulderGroup = new THREE.Group();
  boulderGroup.position.set(14, trench.height(12, 0) + 0.55, 0);
  scene.add(boulderGroup);

  const boulderMat = new THREE.MeshStandardMaterial({
    color: 0x736158, roughness: 0.97, bumpMap: gritTexture(440, 2), bumpScale: 0.14,
  });
  const mainBoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1.22, 1), boulderMat);
  mainBoulder.scale.set(1.25, 0.9, 1.1);
  boulderGroup.add(mainBoulder);

  const rng = mulberry32(909);
  const shards: { mesh: THREE.Mesh; dir: THREE.Vector3 }[] = [];
  for (let i = 0; i < 12; i++) {
    const sm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + rng() * 0.2, 0), boulderMat);
    sm.visible = false;
    boulderGroup.add(sm);
    const ang = (i / 12) * Math.PI * 2;
    shards.push({
      mesh: sm,
      dir: new THREE.Vector3(Math.cos(ang) * 2.3, 1.5 + rng() * 1.5, Math.sin(ang) * 2.3),
    });
  }

  const boulderLight = new THREE.PointLight(0xfde047, 0, 16);
  boulderLight.position.set(14, -1.2, 0);
  scene.add(boulderLight);

  const boulderCompL = new BeanCharacter({
    armor: 'peasantBrown',
    headgear: 'none',
    expression: 'worried',
  });
  stageCostume(boulderCompL, 'ochre');
  boulderCompL.root.position.set(11.6, trench.height(9.6, 0.5), 0.5);
  boulderCompL.root.rotation.y = 0.65;
  boulderCompL.rightHandGroup.add(createPickaxeMesh());
  scene.add(boulderCompL.root);

  const boulderCompR = new BeanCharacter({
    armor: 'byzantineBlue',
    headgear: 'none',
    expression: 'shocked',
  });
  stageCostume(boulderCompR, 'ivory');
  boulderCompR.root.position.set(16.2, trench.height(14.2, 0.5), 0.5);
  boulderCompR.root.rotation.y = -0.65;
  scene.add(boulderCompR.root);

  // === ZONE C: Jabir bin Abdullah's Home (x = +48) ===
  const jabirZone = new THREE.Group();
  jabirZone.position.set(48, 0, 0);
  scene.add(jabirZone);
  jabirZone.add(createMajelisRoom(11.0, 4.8, 8.6));

  const jabirCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 4.8),
    new THREE.MeshStandardMaterial({
      map: createOrnateMedallionCarpetTexture(),
      roughness: 0.9,
    })
  );
  jabirCarpet.rotation.x = -Math.PI / 2;
  jabirCarpet.position.set(0, 0.02, 0.4);
  jabirZone.add(jabirCarpet);

  const jLamp = createOilLamp(51);
  jLamp.group.position.set(-2.8, 0.05, -2.2);
  jabirZone.add(jLamp.group);

  const cauldron = createCookingCauldron(true);
  cauldron.position.set(0, 0.06, -0.4);
  jabirZone.add(cauldron);

  const blessingGlow = new THREE.PointLight(0xfbbf24, 3.0, 11);
  blessingGlow.position.set(0, 1.8, -0.4);
  jabirZone.add(blessingGlow);

  const jabir = new BeanCharacter({ armor: 'peasantBrown', headgear: 'none', expression: 'worried' });
  const jabirCloak = stageCostume(jabir, 'ochre');
  jabir.root.position.set(-1.3, 0, 0.3);
  jabir.root.rotation.y = 0.4;
  jabirZone.add(jabir.root);

  const jabirPill = createNamePillSprite('JABIR BIN ABDULLAH', '#92400E', 2.4);
  jabirPill.position.set(-1.3, 2.35, 0.3);
  jabirZone.add(jabirPill);

  const wife = new BeanCharacter({ armor: 'byzantineBlue', headgear: 'none', expression: 'worried' });
  const wifeCloak = stageCostume(wife, 'violet');
  wife.root.position.set(1.3, 0, 0.2);
  wife.root.rotation.y = -0.4;
  jabirZone.add(wife.root);

  const homeProps = makeCampProps(52);
  homeProps.root.position.set(0.35, 0, -1.0);
  jabirZone.add(homeProps.root);


  // === ZONE D: Bright Sunlit Courtyard Feast with 100+ Companions (x = +84) ===
  const courtyardGroup = new THREE.Group();
  courtyardGroup.position.set(84, 0, 0);
  scene.add(courtyardGroup);

  const sand = (scene.getObjectByName('backdropGround') as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>).material;
  const courtFloor = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.2, 26),
    new THREE.MeshStandardMaterial({ color: 0xdcc299, roughness: 0.92 })
  );
  courtFloor.material = sand;
  courtFloor.position.y = -0.10;
  courtFloor.receiveShadow = true;
  courtyardGroup.add(courtFloor);

  // Madinah houses & palms framing the sunlit courtyard
  const hCenter = createMadinahHouse(4.6, 3.2, 3.4);
  hCenter.position.set(0, 0, -6.5);
  courtyardGroup.add(hCenter);
  const hLeft = createMadinahHouse(3.8, 2.7, 3.2);
  hLeft.position.set(-6.4, 0, -5.8);
  courtyardGroup.add(hLeft);
  const hRight = createMadinahHouse(3.8, 2.7, 3.2);
  hRight.position.set(6.4, 0, -5.8);
  courtyardGroup.add(hRight);

  for (const px of [-9.5, -3.6, 3.6, 9.5]) {
    const palm = createDatePalm(4.4, 80 + Math.abs(px) * 3);
    palm.position.set(px, 0, -3.5);
    courtyardGroup.add(palm);
  }

  // Blessed central cauldron + golden glow
  const feastCauldron = createCookingCauldron(true);
  feastCauldron.position.set(0, 0.04, -1.6);
  courtyardGroup.add(feastCauldron);
  const feastGlow = new THREE.PointLight(0xfde047, 3.5, 14);
  feastGlow.position.set(0, 2.0, -1.6);
  courtyardGroup.add(feastGlow);

  // Large crowd of 100+ instanced peaceful companions gathered in the courtyard!
  const crowdLeft = createInstancedBeanArmy({
    rows: 13,
    cols: 11,
    spacingX: 0.78,
    spacingZ: 0.84,
    distant: true,
    rankStagger: 0.19,
    articulatedMarch: true,
    hijazDress: 'cloth',
    torsoColor: 0x886849,
    turbanColor: 0xfef3c7,
    bannerColor: 0x15803d,
    bannerLabel: '',
    facingY: 0.4,
    seed: 701,
    withWeapons: false,
  });
  crowdLeft.group.position.set(-7.1, 0, 5.1);
  courtyardGroup.add(crowdLeft.group);

  const crowdRight = createInstancedBeanArmy({
    rows: 13,
    cols: 11,
    spacingX: 0.78,
    spacingZ: 0.84,
    distant: true,
    rankStagger: 0.19,
    articulatedMarch: true,
    hijazDress: 'cloth',
    torsoColor: 0x6a7668,
    turbanColor: 0xffffff,
    bannerColor: 0x15803d,
    bannerLabel: '',
    facingY: -0.4,
    seed: 702,
    withWeapons: false,
  });
  crowdRight.group.position.set(7.1, 0, 5.1);
  courtyardGroup.add(crowdRight.group);

  // Foreground joyful smiling hero companions
  const streets = makeMadinahNeighborhoods();
  streets.position.set(9, 0, -13);
  streets.rotation.y = Math.PI / 2;
  streets.scale.setScalar(0.79);
  courtyardGroup.add(streets);
  const groups = addBackgroundRanks(courtyardGroup, [
    [-12.8, 8, 9, 12], [12.8, 8, 9, 12], [-7.5, 14, 10, 15], [7.5, 14, 10, 15],
  ], 'civilians', 711, Math.PI);
  const feastGuests: BeanCharacter[] = [];
  const guestPositions: [number, number, number][] = [
    [-2.0, 0, 0.4],
    [-0.9, 0, 1.5],
    [0.9, 0, 1.5],
    [2.0, 0, 0.4],
    [0.0, 0, 2.6],
  ];
  guestPositions.forEach(([gx, gy, gz], idx) => {
    const g = new BeanCharacter({
      armor: idx % 2 === 0 ? 'byzantineBlue' : 'peasantBrown',
      headgear: 'none',
      expression: 'happySmile',
    });
    stageCostume(g, (['ivory','ochre','olive','violet','maroon'] as const)[idx]);
    g.root.position.set(gx, gy, gz);
    g.root.rotation.y = Math.atan2(-gx, -1.6 - gz) * 0.4;
    courtyardGroup.add(g.root);
    feastGuests.push(g);
  });

  // 8 Punchy Hard-Cut Director Shots with Explosive Camera Shake on boulder shatter!
  const direct = createChapterCamera(camera, [
    [
      [0, [5.6, 5.20, 10.2], [-3.2, -1.06, 0.0], 49],
      [1.75, [2.19, 3.65, 6.89], [-1.78, -1.17, 0.01], 45],
      [3.25, [1.46, 0.25, 1.33], [-2.02, -1.78, 0.02], 44],
      [4.95, [0.27, -1.31, 0.60], [-2.33, -2.17, 0.22], 39],
      [6.67, [-0.65, -0.86, 0.80], [-3.7, -2.03, 0.07], 41],
      [cue.service, [-2.08, 0.28, 1.21], [-5.13, -1.83, -0.04], 45],
      [10.0, [-3.32, 0.88, 1.76], [-6.5, -1.79, -0.08], 45],
      [cue.together, [-4.80, 2.90, 5.51], [-7.5, -0.62, 0.26], 49],
      [13.8, [-7.81, 4.19, 5.42], [-10.66, -0.55, 0.17], 46],
      [cue.hunger, [-10.08, 2.99, 6.83], [-12.9, 1.93, 3.72], 37],
      [18.4, [-11.9, 2.87, 6.31], [-12.86, 1.88, 3.7], 37],
      [cue.boulder, [-10.1, 3.1, 6.10], [-5.1, -0.71, 0.17], 46],
      [22.05, [2.4, 5.42, 5.67], [10.4, -0.47, 0.10], 50],
      [24.15, [18.63, 2.18, 3.10], [13.57, -1.75, 0.05], 45],
      [26.22, [18.58, 1.12, 2.13], [13.48, -1.76, 0.02], 44],
      [cue.strike, [18.12, 0.19, 1.61], [13.47, -1.96, 0.0], 43],
      [30.2, [17.66, -0.15, 1.24], [13.85, -2.10, -0.01], 43],
      [32.45, [17.20, -0.25, 1.54], [13.89, -2.10, 0.03], 46],
      [33.12, [17.40, 0.76, 2.49], [13.70, -1.94, 0.04], 48],
      [cue.jabir, [18.40, 2.18, 3.62], [13.92, -1.66, 0.0], 47],
    ],
    [
      [cue.jabir, [44.9, 1.70, 4.01], [46.16, 1.15, 0.47], 42],
      [36.8, [45.8, 1.55, 3.55], [46.25, 1.24, 0.41], 37],
      [38.75, [46.09, 1.46, 2.94], [46.84, 1.35, 0.40], 36],
      [40.57, [47.01, 1.57, 3.13], [48.45, 1.18, 0.11], 45],
      [cue.little, [48.08, 2.15, 2.43], [48.0, 0.54, -0.4], 40],
      [44.80, [48.20, 1.69, 1.81], [48.07, 0.48, -0.4], 34],
      [cue.invitation, [49.03, 1.58, 2.51], [47.91, 1.15, 0.35], 43],
      [49.25, [48.54, 1.55, 2.50], [46.89, 1.30, 0.28], 39],
      [cue.arrival, [47.85, 1.66, 2.9], [46.19, 1.17, 0.31], 41],
    ],
    [
      [cue.arrival, [84.15, 1.56, 8.9], [84.16, 1.02, 3.66], 45],
      [53.5, [84.0, 2.28, 7.0], [84.16, 1.03, 2.45], 43],
      [55.11, [84.8, 3.67, 6.35], [83.9, 0.96, -0.77], 44],
      [cue.feast, [85.40, 11.2, 17.1], [83.60, 0.80, 4.55], 52],
      [59.04, [82.9, 12.89, 18.5], [84.0, 0.86, 4.82], 50],
      [61.04, [80.45, 7.1, 10.15], [84.0, 0.78, -0.65], 47],
      [cue.enough, [81.25, 2.8, 4.24], [83.85, 0.67, -1.15], 39],
      [64.99, [82.12, 1.83, 3.48], [83.76, 0.69, -1.06], 36],
      [66.87, [84.11, 1.87, 3.42], [85.09, 1.03, 0.48], 43],
      [cue.finish, [85.42, 2.42, 4.01], [84.0, 0.94, -1.15], 45],
    ],
    [
      [cue.finish, [10.05, 5.13, 10.97], [3.6, -0.64, 0.0], 49],
      [71.12, [7.15, 3.60, 7.71], [0.34, -0.94, 0.29], 46],
      [73.32, [6.84, 4.91, 5.90], [-3.51, -0.67, 0.17], 48],
      [cue.coalition, [8.51, 8.26, 7.19], [1.21, 0.67, -9.67], 51],
      [77.35, [12.30, 11.63, 9.05], [0.92, 0.43, -12.59], 53],
      [durationSec, [14.30, 16.33, 9.81], [0.13, 0.56, -13.48], 54],
    ],
  ]);

  return {scene, camera, update(t) {
    direct(t);
    const workVisible = t < cue.jabir || t >= cue.finish;
    trench.group.visible = workVisible;
    jabirZone.visible = t >= cue.jabir && t < cue.arrival;
    courtyardGroup.visible = t >= cue.arrival && t < cue.finish;
    if (workVisible) {
      spectators.forEach((rank,i) => { rank.group.visible = true; rank.update(t + i * 0.28, t < cue.hunger ? 0.35 : 0); });
      coalition.forEach((rank,i) => {
        rank.group.visible = t >= cue.coalition;
        if (rank.group.visible) {
          rank.group.position.z = rank.z + (t - cue.coalition) * 0.83;
          rank.update(t + i * 0.17, 1);
        }
      });
      diggers.forEach((d, idx) => {
        const phase = idx * 0.27;
        d.root.visible = true;
        if (t >= cue.hunger && t < cue.boulder && idx % 4 === 0) d.setInspectLean(t + idx * 0.4);
        else d.setDigAction(t, phase);
        digDebris[idx].group.visible = t < cue.hunger || t >= cue.boulder || idx % 4 !== 0;
        digDebris[idx].update(((t * 1.45 + phase - 0.68) % 1 + 1) % 1 / 1.45);
      });
      carriers.forEach((carrier, index) => {
        carrier.root.visible = true;
        const travel = ((t * 0.82 + index * 5.3) % 39 + 39) % 39 - 26;
        carrier.root.position.set(travel, trench.height(travel - 2, 4.03), 4.03);
        carrier.setCarryWalk(t, index * 0.53, 5.25);
      });
    } else {
      spectators.forEach((rank) => { rank.group.visible = false; });
      coalition.forEach((rank) => { rank.group.visible = false; });
      diggers.forEach((d,i) => { d.root.visible = digDebris[i].group.visible = false; });
      carriers.forEach((carrier) => { carrier.root.visible = false; });
    }
    const boulderVisible = t >= cue.boulder && t < cue.jabir;
    boulderGroup.visible = boulderCompL.root.visible = boulderCompR.root.visible = boulderVisible;
    if (boulderVisible) {
      const dt = t - cue.shatter;
      const quake = dt >= 0 ? Math.exp(-dt * 11) : 0;
      camera.position.x += Math.sin(dt * 58) * quake * 0.09;
      camera.position.y += Math.cos(dt * 67) * quake * 0.055;
      mainBoulder.visible = dt < 0;
      boulderLight.intensity = dt >= 0 ? 2.1 * Math.exp(-dt * 10) : 0;
      shards.forEach(({mesh, dir}) => {
        mesh.visible = dt >= 0;
        const travel = Math.min(1, dt * 1.47);
        mesh.position.set(dir.x * travel, Math.max(-0.46, dir.y * travel - 2.6 * travel ** 2), dir.z * travel);
        mesh.rotation.set(travel * 3.7, travel * 2.9, 0);
      });
      if (t < cue.strike) boulderCompL.setDigAction(t);
      else boulderCompL.setInspectLean(t);
      boulderCompR.setListenNod(t);
    }
    if (jabirZone.visible) {
      jLamp.update(t);
      homeProps.update(t, 1.5);
      jabirPill.visible = t < 38.22;
      const walk = THREE.MathUtils.smoothstep(t, 38.60, 40.18);
      jabir.root.position.x = -2.60 + 1.30 * walk;
      if (t >= 38.6 && t < 40.18) jabir.setWalk(t - 38.6, 7.8);
      else if (t >= 40.18 && t < 42.6) jabir.setAskQuestion(t - 40.18);
      else jabir.setListenNod(t);
      wife.setInspectLean(t + 0.45);
      lookToward(jabir, 1.12, 0.15);
      lookToward(wife, t < cue.little ? jabir.root.position.x : 0.1, -0.36, t >= cue.little ? 0.22 : 0.07);
      jabirCloak?.(t, t >= 38.6 && t < 40.18 ? 0.65 : 0.15);
      wifeCloak?.(t, 0.12);
      blessingGlow.intensity = 1.8 + 0.55 * Math.sin(t * 4);
    }
    if (courtyardGroup.visible) {
      crowdLeft.update(t, t < cue.feast ? 0.5 : 0);
      crowdRight.update(t + 0.24, t < cue.feast ? 0.55 : 0);
      groups.forEach((rank,i) => { rank.update(t + i * 0.31, t < cue.feast ? 0.4 : 0); });
      feastGuests.forEach((g, idx) => {
        const delay = cue.arrival + 0.64 * idx;
        const u = THREE.MathUtils.smoothstep(t, delay, delay + 1.96);
        const [x, y, z] = guestPositions[idx];
        g.root.position.set(x, y, z + 2.1 * (1 - u));
        if (u < 1) g.setWalk(t - delay, 7.8);
        else if (t > cue.feast && Math.floor((t + idx * 0.6) / 1.3) % 4 === 0) g.setInspectLean(t);
        else g.setListenNod(t + idx * 0.43);
        lookToward(g, 0, -1.26, 0.05 + idx * 0.02);
      });
      feastGlow.intensity = 2.4 + 0.42 * Math.sin(t * 3.5);
    }
  }};
}

export function getChapter3HudCues(_frames: number, fps: number): HudCue[] {
  const f = (seconds: number) => Math.round(seconds * fps);
  return [
    {id: 'ch3-title', startFrame: f(0.35), endFrame: f(4.50), chapterBadge: {label: 'BAB 3', title: 'Pengorbanan di Balik Parit'}},
    {id: 'ch3-boulder', startFrame: f(24.16), endFrame: f(28.19), topText: 'SEBUAH BATU BESAR'},
    {id: 'ch3-crowd', startFrame: f(cue.feast), endFrame: f(cue.enough - 0.22), topText: 'SEKITAR SERIBU ORANG'},
  ];
}
