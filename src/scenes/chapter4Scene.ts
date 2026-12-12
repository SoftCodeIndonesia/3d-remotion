import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';
import {
  createGlowingBrazier,
  createTallGrassCluster,
} from '../three/cinematicEnv';
import type {SceneController} from '../three/sharedHelpers';
import { CampfireSystem } from '../three/vfx';
import {
  addBrightDesertBackdrop,
  createDesertTent,
  createInstancedBeanArmy,
  createKhandaqTrenchTerrain,
  createNamePillSprite,
  createSpearMesh,
} from './khandaqProps';
import type { HudCue } from '../HudOverlay';
import { loadChapterHorses } from '../three/ChapterHorse';
import { createSkyTexture } from '../three/textures';
import { ch04 as cue } from '../khandaq-cues.json';
import { addChapterRidges, addBackgroundRanks, addVolcanicStones, createChapterCamera, stageCostume, textureChapterGround } from './khandaqDirection';
import { lookToward, makeMadinahNeighborhoods } from './khandaqDetail';
import { makeCampProps, makeScrub } from './khandaqCinematic';

/**
 * CHAPTER 4 (V2 EPIC) — BAB 4: SEPULUH RIBU PASUKAN TERHAMBAT
 * Rich Golden-Orange Sunset (Setau Kita Image 2 epic mood!):
 * - North (z < -2.6): 480+ Instanced Al-Ahzab Coalition blocks + 16 Bedouin war tents +
 *   rearing articulated warhorse stopped cold at the deep trench lip
 * - South (z > +2.6): 180+ Instanced Muslim Defenders lining the raised earthen berm
 *   in front of Dense 3D Madinah City, enduring siege & hunger (QS. Al-Ahzab: 10-11)
 */
export async function buildChapter4Scene(durationSec: number): Promise<SceneController> {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 280);

  // Rich Golden-Orange Sunset sky, ground lowered to -3.4m so the deep trench is wide open!
  const {sunLight} = addBrightDesertBackdrop(scene, 'sunset', -3.4);
  textureChapterGround(scene, 0xb38568, 491);
  addChapterRidges(scene, 'sunset');
  const sky = scene.children.find((node) => node instanceof THREE.Mesh && node.geometry instanceof THREE.SphereGeometry) as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  const day = sky.material.map;
  const night = createSkyTexture('twilight');
  const northLight = new THREE.HemisphereLight(0xa6c0f4, 0x534356, 0);
  scene.add(northLight);

  const trench = createKhandaqTrenchTerrain(104);
  scene.add(trench.group);
  scene.add(createTallGrassCluster([{ x: 0, z: 7.6, radiusX: 18, radiusZ: 4, count: 160 }], 512));

  // === NORTH SIDE: MASSIVE AL-AHZAB ARMY (480+ Soldiers) + 16 WAR TENTS ===
  const enemyBlockLeft = createInstancedBeanArmy({
    rows: 13,
    cols: 20,
    spacingX: 0.73,
    spacingZ: 0.74,
    articulatedMarch: true,
    rankStagger: 0.19,
    hijazDress: 'mail',
    torsoColor: 0x875249,
    turbanColor: 0xfef3c7,
    bannerColor: 0x991b1b,
    bannerLabel: 'Q',
    facingY: 0,
    seed: 411,
  });
  enemyBlockLeft.group.position.set(-11.5, 0, -10.5);
  scene.add(enemyBlockLeft.group);

  const enemyBlockRight = createInstancedBeanArmy({
    rows: 13,
    cols: 20,
    spacingX: 0.73,
    spacingZ: 0.74,
    articulatedMarch: true,
    rankStagger: 0.19,
    hijazDress: 'mail',
    torsoColor: 0x926f53,
    turbanColor: 0xddc6a0,
    bannerColor: 0x9a3412,
    bannerLabel: 'G',
    facingY: 0,
    seed: 412,
  });
  enemyBlockRight.group.position.set(11.5, 0, -10.5);
  scene.add(enemyBlockRight.group);
  const reserveColumns = addBackgroundRanks(scene, [
    [-25, -12, 12, 16], [24.4, -12, 12, 17], [-38.6, -13, 14, 18], [38.2, -13, 14, 18],
    [-28, -31, 14, 26], [-5, -32, 16, 31], [18, -32, 17, 29], [41, -31, 14, 24],
    [-20, -46, 15, 41], [12, -46, 15, 42], [43, -46, 14, 37],
  ], 'coalition', 414, 0);
  const defenceColumns = addBackgroundRanks(scene, [
    [-23, 8.6, 8, 25], [-4.5, 8.6, 8, 22], [13.0, 8.6, 8, 23], [30.8, 8.6, 8, 23],
    [-23, 16.1, 10, 24], [-4.5, 16.1, 10, 24], [13, 16.1, 10, 21], [31, 16.1, 9, 22],
  ], 'madinah', 491, Math.PI);
  addVolcanicStones(scene, 991, [[-12, -4.8, 13, 1.3], [14, -5.6, 16, 1.5], [-11, 6.3, 14, 0.8]]);
  scene.add(makeScrub([{x: 3,z: -5.6,rx: 30,rz: 2.6,count: 620}], 878));

  // 16 Bedouin war tents arranged in 2 neat siege camp rows behind the army
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 8; col++) {
      const tent = createDesertTent((row + col) % 2 === 0 ? 0x7c2d12 : 0x581c1c, 0xfef3c7);
      tent.position.set(-21 + col * 6.0, 0, -18.5 - row * 5.2);
      scene.add(tent);
    }
  }

  const horses = await loadChapterHorses();
  horses.forEach(({root}) => scene.add(root));
  const campProps = makeCampProps(96);
  campProps.root.position.set(0, 0, -19);
  scene.add(campProps.root);

  const coalitionPill = createNamePillSprite('10.000 PASUKAN SEKUTU', '#B91C1C', 4.6);
  coalitionPill.position.set(0, 5.8, -11.5);
  scene.add(coalitionPill);

  const enemyCampfire = new CampfireSystem(43);
  enemyCampfire.root.position.set(0, 0, -14.2);
  scene.add(enemyCampfire.root);


  // === SOUTH SIDE: 180+ INSTANCED MUSLIM DEFENDERS ON BERM + DENSE MADINAH CITY ===
  const bermArmyL = createInstancedBeanArmy({
    rows: 2,
    cols: 18,
    spacingX: 0.75,
    spacingZ: 0.71,
    torsoColor: 0x56685f,
    hijazDress: 'mail',
    rankStagger: 0.18,
    turbanColor: 0xffffff,
    bannerColor: 0x15803d,
    bannerLabel: 'M',
    facingY: Math.PI,
    seed: 421,
  });
  bermArmyL.group.position.set(-14.0, 1.65, 4.25);
  scene.add(bermArmyL.group);

  const bermArmyR = createInstancedBeanArmy({
    rows: 2,
    cols: 18,
    spacingX: 0.75,
    spacingZ: 0.71,
    torsoColor: 0x56685f,
    hijazDress: 'mail',
    rankStagger: 0.18,
    turbanColor: 0xffffff,
    bannerColor: 0x15803d,
    bannerLabel: 'M',
    facingY: Math.PI,
    seed: 422,
  });
  bermArmyR.group.position.set(14.0, 1.65, 4.25);
  scene.add(bermArmyR.group);

  // Center Hero Muslim Defenders
  const defenders: BeanCharacter[] = [];
  const cloaks: Array<ReturnType<typeof stageCostume>> = [];
  const defPositions: [number, number, number][] = [
    [-3.2, 1.65, 4.1],
    [-1.0, 1.65, 4.1],
    [1.2, 1.65, 4.1],
    [3.4, 1.65, 4.1],
  ];
  defPositions.forEach(([dx, dy, dz], i) => {
    const ch = new BeanCharacter({
      armor: i === 1 ? 'byzantineBlue' : 'peasantBrown',
      headgear: 'none',
      expression: 'focused',
    });
    ch.root.position.set(dx, trench.height(dx, dz), dz);
    cloaks.push(stageCostume(ch, (['ivory','olive','maroon','ochre'] as const)[i]));
    ch.root.rotation.y = Math.PI + (i % 2 === 0 ? 0.25 : -0.25);
    ch.rightHandGroup.add(createSpearMesh(1.8));
    scene.add(ch.root);
    defenders.push(ch);
  });

  const defBrazier1 = createGlowingBrazier();
  defBrazier1.group.position.set(-2.1, 1.65, 4.3);
  scene.add(defBrazier1.group);
  const defBrazier2 = createGlowingBrazier();
  defBrazier2.group.position.set(2.3, 1.65, 4.3);
  scene.add(defBrazier2.group);

  // Dense 3D Madinah City behind the berm!
  const city = makeMadinahNeighborhoods();
  city.position.set(-17, 0, 34);
  scene.add(city);

  const direct = createChapterCamera(camera, [
    [
      [0,[6.0,1.20,-9.8],[-1.6,1.02,-10.2],45],
      [1.89,[5.4,1.73,-8.2],[-1.2,1.22,-8.0],43],
      [3.75,[3.7,1.77,-5.0],[-1.1,1.55,-5.92],42],
      [5.53,[3.2,2.40,-2.0],[-1.1,1.26,-4.35],44],
      [cue.trench,[4.4,5.79,0.12],[0.00,-0.99,0.15],47],
      [8.74,[9.9,10.8,4.15],[-1.52,-0.82,0.11],53],
      [cue.cavalry,[11.8,9.0,5.13],[-1.7,0.82,-5.04],48],
      [12.41,[8.3,5.78,2.62],[-1.32,1.15,-4.67],46],
      [14.3,[4.9,3.65,-0.84],[-1.1,1.08,-4.13],43],
      [cue.halt,[5.1,2.14,-0.6],[-1.05,1.24,-4.14],42],
      [17.35,[9.0,4.70,0.40],[-1.8,-0.5,-0.72],46],
      [cue.siege,[17.7,13.66,8.15],[-0.1,0.07,-10.4],52],
      [20.44,[25.0,21.48,12.76],[-1.9,0.03,-12.6],54],
      [cue.days,[23.0,23.51,16.15],[-2.4,0.13,-7.6],55],
      [cue.cold,[14.4,15.0,16.85],[-0.1,1.28,4.1],50],
      [25.86,[7.5,6.1,13.31],[-1.1,2.16,4.1],45],
      [27.42,[3.3,3.24,8.48],[-1.04,2.3,4.07],40],
      [29.47,[0.2,3.31,7.40],[-1.0,2.43,4.13],38],
      [31.07,[-2.31,3.27,7.47],[-0.96,2.45,4.13],39],
      [cue.surah,[-4.06,4.18,9.82],[-0.84,1.94,4.13],45],
      [34.21,[-5.40,4.7,10.79],[-0.94,2.11,4.13],48],
      [36.05,[-4.13,3.67,9.40],[-0.98,2.31,4.04],44],
      [cue.trial,[-3.01,3.22,7.48],[-0.97,2.48,4.19],39],
      [39.27,[-1.67,3.02,6.56],[-0.93,2.51,4.21],36],
      [41.28,[-1.91,3.18,6.42],[-0.95,2.23,4.23],39],
      [43.35,[0.16,3.29,6.77],[1.21,2.19,4.16],40],
      [45.41,[1.98,3.72,7.59],[1.22,2.34,4.23],42],
      [47.19,[4.14,5.33,8.92],[0.76,1.41,2.14],45],
      [cue.barrier,[6.83,8.08,10.29],[-0.26,-0.62,0.23],49],
      [50.08,[9.23,9.92,9.94],[-1.87,-0.32,-0.23],47],
      [cue.uncertain,[10.26,9.18,9.31],[-3.23,0.24,-3.99],47],
      [53.28,[8.7,8.02,8.40],[-2.81,0.20,-6.85],44],
      [cue.night,[6.8,6.25,8.15],[-2.42,0.67,-10.44],46],
      [57.58,[6.05,5.65,7.13],[-1.96,0.68,-11.75],46],
      [durationSec,[4.29,4.81,5.93],[-1.12,0.90,-13.2],43],
    ],
  ]);

  return {scene, camera, update(t) {
    direct(t);
    enemyCampfire.update(t, 0);
    campProps.update(t, t < cue.night ? 1.2 : 2.4);
    const evening = THREE.MathUtils.smoothstep(t, 53.6, cue.night + 1.5);
    sky.material.map = t < cue.night ? day : night;
    sunLight.color.setRGB(1 - evening * 0.36, 0.67 + evening * 0.12, 0.43 + evening * 0.41);
    sunLight.intensity = 1.58 - evening * 1.16;
    northLight.intensity = evening * 0.63;
    coalitionPill.visible = t >= cue.siege && t < cue.days;
    const step = Math.min(1, t / 5.23);
    const approach = step < 0.76 ? step / 0.88 : 1 - (1 - step) ** 2 / 0.41;
    horses.forEach(({root,move}, index) => {
      const x = [-4.4,-1.15,3.13][index];
      const z = -10.4 + approach * 6.11 - Math.abs(index - 1) * 1.15;
      root.position.set(x, 0.02, z);
      root.rotation.y = (index - 1) * 0.08 + Math.sin(t * 0.32 + index) * 0.08;
      move(t * (step < 0.94 ? 0.90 : 0.53), step < 0.94 ? 'walk' : 'idle');
    });
    const enemyStep = Math.min(4.5, t) * 0.23;
    enemyBlockLeft.group.position.z = -10.5 + enemyStep;
    enemyBlockRight.group.position.z = -10.5 + enemyStep;
    enemyBlockLeft.update(t, t < 4.5 ? 0.62 : 0);
    enemyBlockRight.update(t + 0.30, t < 4.5 ? 0.61 : 0);
    reserveColumns.forEach((rank,i) => {
      const phase = (i % 3) * 0.7;
      const u = Math.min(5.5, Math.max(0,t - phase));
      rank.group.position.z = rank.z + u * 0.39;
      rank.update(t + i * 0.30, u > 0 && u < 5.5 ? 0.56 : 0);
    });
    defenceColumns.forEach((rank,i) => rank.update(t + i * 0.37, 0));
    bermArmyL.update(t);
    bermArmyR.update(t + 0.20);
    defenders.forEach((d, idx) => {
      const p = (t + idx * 2.37) % 6.35;
      if (t < cue.cold && p < 1.3) d.setPoint(p);
      else if (t >= cue.cold && p < 2.4) d.setInspectLean(p);
      else d.setListenNod(t + idx * 0.71);
      d.setExpression(t >= cue.cold && p < 3.8 ? 'worried' : 'focused');
      lookToward(d, defPositions[idx][0] + Math.sin(t * 0.82 + idx) * 3.3, -4.4, t >= cue.trial ? 0.19 : 0.03);
      cloaks[idx]?.(t + idx * 0.39, 0.21 + evening * 0.37);
    });
  }};
}

export function getChapter4HudCues(_frames: number, fps: number): HudCue[] {
  const f = (seconds: number) => Math.round(seconds * fps);
  return [
    {id:'ch4-title', startFrame:f(0.33),endFrame:f(3.98),chapterBadge:{label:'BAB 4',title:'Pasukan Sekutu Terhambat'}},
    {id:'ch4-trench',startFrame:f(cue.trench),endFrame:f(cue.cavalry - 0.15),topText:'PARIT MEMBENTANG DI HADAPAN MEREKA'},
    {id:'ch4-siege',startFrame:f(cue.siege),endFrame:f(cue.cold - 0.15),topText:'MADINAH DIKEPUNG'},
    {id:'ch4-surah',startFrame:f(cue.surah),endFrame:f(cue.trial - 0.10),topText:'SURAH AL-AHZAB'},
  ];
}
