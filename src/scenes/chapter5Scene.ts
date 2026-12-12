import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';
import {
  addMoonlitTwilightBackdrop,
  createTallGrassCluster,
} from '../three/cinematicEnv';
import { addEdgeLines } from '../three/outline';
import {
  SceneController,
  springOut,
} from '../three/sharedHelpers';
import { createSandstoneBrickTexture, createSkyTexture } from '../three/textures';
import { CampfireSystem } from '../three/vfx';
import {
  createCookingCauldron,
  createDesertTent,
  createInstancedBeanArmy,
  createKhandaqTrenchTerrain,
  createNamePillSprite,
  createStormWindSystem,
  createWarBanner,
} from './khandaqProps';
import type { HudCue } from '../HudOverlay';
import { ch05 as cue } from '../khandaq-cues.json';
import { addChapterRidges, addBackgroundRanks, addVolcanicStones, createChapterCamera, stageCostume, textureChapterGround } from './khandaqDirection';
import { makeCampProps, makeScrub } from './khandaqCinematic';
import { lookToward, makeMadinahNeighborhoods, makeSurveySheet } from './khandaqDetail';

/**
 * CHAPTER 5 (V2 EPIC) — BAB 5: MALAM PERTOLONGAN ALLAH + PENUTUP
 * Dramatic Contrast:
 * - Zone A (x: 0): Freezing Storm Night over a HUGE 15-tent coalition camp + 240+ instanced
 *   retreating coalition soldiers, flying cauldrons, dying fires, watched by Hudzaifah bin Al-Yaman
 * - Zone B (x: +56): Warm Golden-Lit Hikmah Showcase with miniature Dense Madinah & Khandaq
 *   + 4 luminous Golden Pillar Cards (Ilmu, Ikhtiar, Persatuan, Tawakal)
 */
export function buildChapter5Scene(durationSec: number): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 280);

  // Night storm sky for maximum dramatic contrast after bright daylight Chapters 1–4!
  addMoonlitTwilightBackdrop(scene, [-22, 20, -72]);
  textureChapterGround(scene, 0x796865, 501);
  addChapterRidges(scene, 'night');
  const dome = scene.children.find((node) => node instanceof THREE.Mesh && node.geometry instanceof THREE.SphereGeometry) as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  const nightSky = dome.material.map;
  const dawnSky = createSkyTexture('sunset');
  dome.material.fog = false;

  const stormMoon = new THREE.DirectionalLight(0x93c5fd, 1.3);
  stormMoon.position.set(-14, 22, 12);
  stormMoon.castShadow = true;
  scene.add(stormMoon);

  // === ZONE A: Freezing Storm Night at Massive Al-Ahzab Camp (x = 0) ===
  const stormWind = createStormWindSystem(180);
  scene.add(stormWind.group);

  // 15 Coalition camp tents in 3 rows shaking in the storm!
  const tents: THREE.Group[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const tent = createDesertTent((r + c) % 2 === 0 ? 0x7c2d12 : 0x581c1c, 0xfef3c7);
      tent.position.set(-11 + c * 5.5, 0, -4.5 - r * 4.8);
      scene.add(tent);
      tents.push(tent);
    }
  }

  // 240+ Instanced Coalition Army retreating northward in chaos!
  const retreatingArmy = createInstancedBeanArmy({
    rows: 15,
    cols: 28,
    articulatedMarch: true,
    rankStagger: 0.19,
    hijazDress: 'mail',
    distant: true,
    spacingX: 1.0,
    spacingZ: 1.0,
    torsoColor: 0xb91c1c,
    turbanColor: 0xfef3c7,
    bannerColor: 0x991b1b,
    bannerLabel: 'Q',
    facingY: Math.PI,
    seed: 515,
  });
  retreatingArmy.group.position.set(0, 0, -12.5);
  scene.add(retreatingArmy.group);
  const retreatingRanks = addBackgroundRanks(scene, [
    [-23, -13.1, 13, 22], [20.6, -13.1, 12, 18], [-39.5, -16.0, 14, 20], [35, -17, 13, 19],
    [-23, -29, 15, 26], [-2, -32, 15, 27], [17, -30, 16, 25], [38, -32, 15, 27],
    [-23, -45, 15, 28], [1.1, -46, 15, 31], [24, -44, 14, 29], [48, -45, 14, 25],
  ], 'coalition', 586, Math.PI);
  const nightDressing = makeCampProps(97);
  nightDressing.root.position.set(2.6, 0, -6.2);
  scene.add(nightDressing.root, makeScrub([{x: 0, z: 3.2, rx: 14, rz: 2.8, count: 660}], 506));
  addVolcanicStones(scene, 506, [[0.8, -5, 9, 1.1], [-8, 3.5, 3.1, 2.6], [6.2, 1.8, 4.4, 2.6]]);

  const campFire = new CampfireSystem(57);
  campFire.root.position.set(-0.2, 0, -1.8);
  scene.add(campFire.root);

  const cauldron1 = createCookingCauldron(false);
  cauldron1.position.set(-2.2, 0.25, -2.0);
  scene.add(cauldron1);
  const cauldron2 = createCookingCauldron(false);
  cauldron2.position.set(2.4, 0.25, -2.4);
  scene.add(cauldron2);

  const tornBanner = createWarBanner(0xb91c1c, 3.5);
  tornBanner.position.set(1.6, 0, -3.5);
  scene.add(tornBanner);

  // Foreground panicked coalition soldiers fleeing
  const fleeingEnemies: BeanCharacter[] = [];
  const cloaks: Array<ReturnType<typeof stageCostume>> = [];
  const enemyStarts: [number, number, number][] = [
    [-3.6, 0, -2.5],
    [0.5, 0, -3.0],
    [3.4, 0, -2.2],
  ];
  enemyStarts.forEach(([ex, ey, ez], i) => {
    const ch = new BeanCharacter({
      armor: i % 2 === 0 ? 'enemyBrown' : 'enemyGreen',
      headgear: 'none',
      expression: 'sweatPanic',
    });
    ch.root.position.set(ex, ey, ez);
    cloaks.push(stageCostume(ch, (['olive','maroon','ochre'] as const)[i]));
    ch.root.rotation.y = Math.PI + (i % 2 === 0 ? 0.25 : -0.25);
    scene.add(ch.root);
    fleeingEnemies.push(ch);
  });

  // Hudzaifah bin Al-Yaman scouting from behind rock outcrop + Name Pill!
  const scoutRock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.15, 0),
    new THREE.MeshStandardMaterial({ color: 0x4b3f35, roughness: 0.92 })
  );
  scoutRock.scale.set(1.4, 0.85, 1.0);
  scoutRock.position.set(-4.6, 0.55, 3.2);
  scene.add(scoutRock);

  const hudzaifah = new BeanCharacter({
    armor: 'byzantineBlue',
    headgear: 'none',
    expression: 'focused',
  });
  const scoutCloak = stageCostume(hudzaifah, 'scout');
  hudzaifah.root.position.set(-3.3, 0, 3.4);
  hudzaifah.root.rotation.y = Math.PI * 0.82;
  scene.add(hudzaifah.root);

  const hudzaifahPill = createNamePillSprite('HUDZAIFAH BIN AL-YAMAN', '#1E3A8A', 2.8);
  hudzaifahPill.position.set(-3.3, 2.38, 3.4);
  scene.add(hudzaifahPill);

  // === ZONE B: Warm Golden-Lit Hikmah Showcase (x = +56) ===
  const showcase = new THREE.Group();
  showcase.position.set(56, 0, 0);
  scene.add(showcase);

  const dawnKey = new THREE.PointLight(0xffe0a3, 7.5, 32);
  dawnKey.position.set(0, 9.5, 6.5);
  showcase.add(dawnKey);
  const dawnFill = new THREE.PointLight(0xfde68a, 4.5, 24);
  dawnFill.position.set(-6, 5, 4);
  showcase.add(dawnFill);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.8, 0.75, 36),
    new THREE.MeshStandardMaterial({
      map: createSandstoneBrickTexture(6, 1),
      roughness: 0.78,
    })
  );
  pedestal.position.y = 0.375;
  showcase.add(pedestal);

  // Miniature Dense Madinah + Khandaq Diorama
  const miniGroup = new THREE.Group();
  miniGroup.position.set(0, 0.8, 0.4);
  miniGroup.scale.setScalar(0.18);
  const miniTrench = createKhandaqTrenchTerrain(36);
  miniGroup.add(miniTrench.group);
  const miniCity = makeMadinahNeighborhoods();
  miniCity.position.set(-16, 0, 15);
  miniCity.scale.setScalar(0.64);
  miniGroup.add(miniCity);
  showcase.add(miniGroup);

  const salmanEnd = new BeanCharacter({
    armor: 'byzantineBlue',
    headgear: 'none',
    expression: 'happySmile',
  });
  stageCostume(salmanEnd, 'salman');
  salmanEnd.root.position.set(-4.6, 0.75, 1.8);
  salmanEnd.root.rotation.y = 0.45;
  showcase.add(salmanEnd.root);

  const compEnd = new BeanCharacter({
    armor: 'peasantBrown',
    headgear: 'none',
    expression: 'happySmile',
  });
  stageCostume(compEnd, 'ivory');
  compEnd.root.position.set(4.6, 0.75, 1.8);
  compEnd.root.rotation.y = -0.45;
  showcase.add(compEnd.root);

  const plan = makeSurveySheet();
  plan.position.set(-4.1, 0.21, 2.2);
  plan.rotation.y = 0.2;
  showcase.add(plan);
  const pillarSpecs: [string, string, string, number, number][] = [
    ['1', 'ILMU', 'Gagasan Salman', -4.3, -2.5],
    ['2', 'IKHTIAR', 'Kerja Keras Parit', -1.45, -3.5],
    ['3', 'PERSATUAN', 'Musyawarah & Jihad', 1.45, -3.5],
    ['4', 'TAWAKAL', 'Pertolongan Allah', 4.3, -2.5],
  ];
  const pillarCards = pillarSpecs.map(([, title, sub, px, pz]) => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 480;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#6e5337';
    ctx.fillRect(0,0,768,480);
    ctx.fillStyle = '#b68d58';
    ctx.fillRect(16,16,736,448);
    ctx.fillStyle = '#252323';
    ctx.fillRect(25,25,718,430);
    ctx.fillStyle = '#f6dfab';
    ctx.textAlign = 'center';
    ctx.font = 'bold 83px Arial, sans-serif';
    ctx.fillText(title,384,231,690);
    ctx.fillStyle = '#cfb997';
    ctx.font = '40px Arial, sans-serif';
    ctx.fillText(sub,384,317,650);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.48, 0.1),
      new THREE.MeshBasicMaterial({map: tex})
    );
    card.position.set(px, 2.45, pz);
    card.lookAt(px, 2.45, 8);
    addEdgeLines(card, 0xfacc15, 25);
    showcase.add(card);
    return card;
  });


  showcase.add(
    createTallGrassCluster([{ x: 0, z: 8.2, radiusX: 9, radiusZ: 3.5, count: 80 }], 610)
  );

  // 8 Punchy Hard-Cut Director Shots + Storm Shake + Serene Hikmah Outro
  const direct = createChapterCamera(camera, [
    [
      [0,[1.5,1.40,5.34],[0.3,0.52,-1.79],45],
      [2.3,[0.94,1.34,4.63],[-0.15,0.50,-1.82],42],
      [cue.wind,[-0.15,2.21,5.55],[-1.75,0.96,-4.42],47],
      [6.58,[-1.24,2.28,6.27],[-1.41,1.24,-4.89],49],
      [cue.scout,[-2.57,1.57,6.10],[-4.55,1.11,3.26],42],
      [10.57,[-2.84,1.49,5.63],[-3.82,1.16,3.41],37],
      [12.72,[-2.24,1.50,5.08],[-3.36,1.23,3.50],35],
      [14.59,[-1.82,1.49,5.24],[-3.27,1.16,3.51],36],
      [16.55,[-2.03,2.02,5.43],[-2.07,1.03,-0.12],44],
      [cue.camp,[-0.55,3.65,6.46],[-0.81,0.80,-4.75],48],
      [19.97,[2.75,3.66,5.25],[0.46,0.75,-5.52],46],
      [22.0,[3.41,2.50,1.66],[1.99,0.36,-2.15],39],
      [23.76,[5.30,2.41,1.88],[3.38,0.40,-2.22],42],
      [cue.retreat,[6.4,2.53,4.73],[3.27,1.0,-2.56],45],
      [27.14,[5.72,2.32,4.61],[1.52,1.06,-4.55],46],
      [29.18,[4.45,6.15,6.15],[0.92,1.13,-8.31],47],
      [30.35,[5.3,13.12,8.56],[0.42,0.69,-11.78],51],
      [cue.verse,[3.4,19.69,13.07],[0.13,0.38,-15.47],53],
      [34.63,[-0.38,21.88,13.48],[-2.21,0.33,-17.93],50],
      [36.41,[-3.52,19.85,10.55],[-3.41,0.28,-18.73],51],
      [cue.aid,[-5.3,16.57,8.12],[-2.34,0.15,-20.34],49],
      [40.42,[-6.48,13.40,6.5],[-3.58,0.44,-19.56],47],
      [42.43,[-7.15,11.56,4.62],[-3.90,0.55,-20.94],46],
      [44.10,[-8.13,12.15,4.18],[-2.74,0.40,-25.6],49],
      [cue.return,[-9.53,13.96,4.09],[-6.43,0.39,-29.3],50],
      [47.46,[-12.3,20.71,5.13],[-10.07,0.18,-32],52],
      [49.37,[-12.8,23.06,4.54],[-8.41,0.31,-34.4],53],
      [51.5,[-9.2,22.62,2.45],[-7.90,0.40,-36.7],52],
      [cue.turningPoint,[-4.7,21.13,0.21],[-4.11,0.42,-36.3],50],
    ],
    [
      [cue.turningPoint,[59.9,6.35,10.41],[55.27,0.90,0.28],48],
      [56.22,[58.1,5.72,9.22],[55.83,1.05,0.48],46],
      [58.35,[56.37,4.87,8.49],[55.48,1.27,0.93],42],
      [cue.greeting,[53.54,3.87,7.59],[53.56,1.84,1.18],43],
      [61.6,[52.70,3.42,7.01],[53.41,1.75,1.15],41],
      [cue.lesson,[52.3,4.34,8.03],[55.63,1.42,0.77],45],
      [65.21,[53.2,5.98,9.58],[55.83,0.98,0.52],46],
      [67.32,[55.7,6.30,9.69],[55.81,0.84,0.10],45],
      [69.26,[55.00,5.30,8.20],[53.81,1.14,0.63],44],
      [cue.salman,[52.11,2.95,5.88],[51.53,1.89,1.62],39],
      [72.35,[51.52,2.58,5.15],[51.51,1.93,1.61],35],
      [cue.agreement,[52.05,3.29,5.09],[51.94,1.01,1.73],38],
      [75.95,[53.58,3.96,5.20],[52.13,0.90,1.51],40],
      [cue.effort,[55.56,4.15,6.11],[55.69,1.01,0.22],41],
      [79.22,[56.69,4.52,6.65],[56.09,0.90,0.70],43],
      [81.01,[57.92,4.79,6.89],[56.84,0.89,0.29],44],
      [cue.help,[58.56,5.04,7.53],[56.52,1.21,0.16],46],
      [84.64,[58.22,5.77,8.47],[56.26,1.35,0.48],47],
      [86.72,[56.81,5.45,9.22],[55.57,1.67,-0.20],48],
      [cue.principles,[54.77,4.85,9.19],[54.7,1.91,-1.8],47],
      [cue.knowledge - 0.14,[52.1,3.04,4.21],[51.72,2.46,-2.50],35],
      [cue.effortPillar - 0.05,[54.48,3.09,3.69],[54.41,2.45,-3.33],34],
      [cue.unity - 0.03,[57.35,3.1,3.70],[57.46,2.45,-3.35],34],
      [cue.trust,[60.31,3.00,4.15],[60.29,2.45,-2.49],35],
      [93.38,[60.86,3.6,5.6],[60.32,2.32,-2.45],39],
      [95.42,[58.10,4.30,7.89],[56.7,1.75,-1.32],44],
      [cue.share,[56.75,4.32,9.04],[56.21,1.59,-0.38],45],
      [100.38,[54.8,3.99,8.08],[55.25,1.33,0.44],43],
      [102.36,[53.85,3.67,7.58],[54.47,1.43,0.25],42],
      [104.35,[54.37,4.18,8.35],[55.33,1.36,0.1],43],
      [106.48,[56.2,4.47,9.10],[55.8,1.42,0.18],44],
      [cue.end,[57.9,5.20,9.68],[56.05,1.38,0.48],45],
      [110.3,[58.58,5.68,10.67],[56.41,1.36,0.56],46],
      [durationSec,[58.98,6.05,11.59],[56.49,1.36,0.68],47],
    ],
  ]);

  return {scene, camera, update(t) {
    direct(t);
    const storm = 0.22 + THREE.MathUtils.smoothstep(t, 0, cue.wind + 3) * 0.75;
    const gust = storm * (0.65 + 0.35 * Math.sin(t * 0.61) ** 2);
    stormWind.update(t, t < cue.turningPoint ? gust : 0);
    const extinguish = THREE.MathUtils.smoothstep(t, cue.camp + 0.8, 24.70);
    campFire.update(t, extinguish);
    nightDressing.update(t, 1.4 * (1 - extinguish));
    tents.forEach((tent, i) => {
      tent.rotation.z = -gust * (0.09 + 0.08 * Math.sin(t * 7 + i * 1.3));
      tent.rotation.x = gust * 0.055 * Math.cos(t * 6 + i);
    });
    tornBanner.rotation.z = -gust * (0.28 + 0.18 * Math.sin(t * 9));

    const roll = Math.max(0, t - 21.53);
    cauldron1.rotation.z = -Math.min(2.3, roll * 1.58);
    cauldron1.position.x = -2.2 + Math.min(3.53, roll * 1.25);
    cauldron2.rotation.z = -Math.min(2.45, Math.max(0,roll - 0.65) * 1.64);
    cauldron2.position.x = 2.4 + Math.min(4.08, Math.max(0,roll - 0.65) * 1.35);

    const scoutProgress = THREE.MathUtils.smoothstep(t, cue.scout, 11.94);
    hudzaifah.root.position.set(-5.1 + 1.8 * scoutProgress, 0, 3.9 - 0.45 * scoutProgress);
    if (scoutProgress > 0 && scoutProgress < 1) hudzaifah.setWalk(t - cue.scout, 7.4);
    else hudzaifah.setInspectLean(t * 0.96);
    scoutCloak?.(t, 0.60 + gust * 0.40);
    lookToward(hudzaifah, -0.8 + Math.sin(t * 0.71), -5.5, 0.10);
    hudzaifah.root.visible = t < 19;
    hudzaifahPill.visible = t > 9.55 && t < 14.68;

    const retreat = Math.max(0, t - cue.retreat);
    retreatingArmy.update(t, retreat > 0 ? 1 : 0);
    retreatingArmy.group.position.z = -12.5 - retreat * 0.79;
    retreatingRanks.forEach((rank, i) => {
      const phase = Math.max(0, retreat - (i % 4) * 0.77);
      rank.group.position.x = rank.x + Math.sin(t * 0.54 + i) * 0.15;
      rank.group.position.z = rank.z - phase * (0.70 + (i % 3) * 0.08);
      rank.update(t + i * 0.37, phase > 0 ? 0.91 : 0);
    });
    fleeingEnemies.forEach((ch, idx) => {
      if (t < cue.retreat + idx * 0.49) {
        if ((t + idx * 0.8) % 3.2 < 1.42) ch.setPanic(t + idx * 0.4);
        else ch.setListenNod(t + idx * 0.61);
      } else {
        const dt = Math.max(0, retreat - idx * 0.49);
        ch.setWalk(dt + idx * 0.3, 8.5);
        ch.root.position.x = enemyStarts[idx][0] + Math.sin(dt * 1.1 + idx) * 0.42;
        ch.root.position.z = enemyStarts[idx][2] - dt * (0.98 + idx * 0.09);
      }
      cloaks[idx]?.(t + idx * 0.54, gust);
    });

    showcase.visible = t >= cue.turningPoint;
    dome.material.map = showcase.visible ? dawnSky : nightSky;
    if (scene.fog) scene.fog.color.setHex(showcase.visible ? 0xb38e78 : 0x2f3e57);
    nightDressing.root.visible = !showcase.visible;
    retreatingArmy.group.visible = !showcase.visible;
    retreatingRanks.forEach((rank) => {rank.group.visible = !showcase.visible;});
    const pillarTimes = [cue.knowledge, cue.effortPillar, cue.unity, cue.trust];
    pillarCards.forEach((card, idx) => {
      card.visible = t >= pillarTimes[idx];
      card.scale.setScalar(Math.max(0.001, springOut(t, pillarTimes[idx], 0.38)));
    });
    salmanEnd.setProudAnswer(t);
    compEnd.setListenNod(t + 0.47);
  }};
}

export function getChapter5HudCues(_frames: number, fps: number): HudCue[] {
  const f = (seconds: number) => Math.round(seconds * fps);
  return [
    {id:'ch5-title',startFrame:f(0.45),endFrame:f(4.55),chapterBadge:{label:'BAB 5',title:'Malam Pertolongan'}},
    {id:'ch5-verse',startFrame:f(cue.verse),endFrame:f(cue.aid + 1.5),topText:'SURAH AL-AHZAB · AYAT 9'},
    {id:'ch5-share',startFrame:f(cue.share + 2.1),endFrame:f(107.59),topText:'BAGIKAN KISAH INI'},
    {id:'ch5-end',startFrame:f(cue.end),endFrame:f(111.15),topText:"WALLAHU A’LAM BISH SHAWAB"},
  ];
}
