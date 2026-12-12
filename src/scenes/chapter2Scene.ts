import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';
import { loadChapterHorses } from '../three/ChapterHorse';
import { createSatelliteMiddleEastTexture } from '../three/extraTextures';
import { createScrollMesh, type SceneController } from '../three/sharedHelpers';
import { createSkyTexture } from '../three/textures';
import { addBrightDesertBackdrop, createHighlightRing, createKhandaqTrenchTerrain, createNamePillSprite, createPickaxeMesh } from './khandaqProps';
import { addChapterRidges, addBackgroundRanks, addVolcanicStones, createChapterCamera, stageCostume, textureChapterGround } from './khandaqDirection';
import { makeCampProps, makeDigDebris, makePavilion, makeScrub } from './khandaqCinematic';
import { lookToward, makeMadinahNeighborhoods, makeSurveySheet } from './khandaqDetail';
import { ch02 as cue } from '../khandaq-cues.json';
import type { HudCue } from '../HudOverlay';

export async function buildChapter2Scene(durationSec: number): Promise<SceneController> {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 280);
  const {sunLight, ground} = addBrightDesertBackdrop(scene, 'day', -3.4);
  textureChapterGround(scene, 0xbc9e7e, 211);
  addChapterRidges(scene, 'day');
  const sky = scene.children.find((node) => node instanceof THREE.Mesh && node.geometry instanceof THREE.SphereGeometry) as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  const day = sky.material.map;
  const night = createSkyTexture('twilight');
  night.colorSpace = THREE.SRGBColorSpace;
  sky.material.color.setHex(0xe9dfd3);
  sky.material.fog = false;
  const ambient = scene.children.find((node): node is THREE.AmbientLight => node instanceof THREE.AmbientLight)!;
  scene.add(sunLight.target);

  const council = new THREE.Group();
  const camp = makeCampProps(38);
  council.add(makePavilion(), camp.root, makeScrub([{x: 0, z: -5, rx: 8, rz: 2.9, count: 540}], 884));
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 1.10), new THREE.MeshStandardMaterial({color: 0x61503b, roughness: 0.85}));
  table.position.set(0, 0.59, 0);
  table.castShadow = table.receiveShadow = true;
  const sheet = makeSurveySheet();
  council.add(table, sheet);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 32), new THREE.MeshStandardMaterial({color: 0x645441, roughness: 1}));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  council.add(floor);
  const fill = new THREE.SpotLight(0xbdd8f3, 12, 10, 0.90, 0.40);
  fill.position.set(-2.8, 2.8, 1.75);
  fill.target.position.set(-0.35, 1.1, -0.5);
  council.add(fill, fill.target);

  const salman = new BeanCharacter({armor: 'byzantineBlue', headgear: 'none', expression: 'focused'});
  salman.root.position.set(-0.85, 0, -1.09);
  salman.root.rotation.y = 0.31;
  const salmanCloak = stageCostume(salman, 'salman');
  const report = createScrollMesh();
  report.scale.setScalar(0.64);
  salman.rightHandGroup.add(report);
  const companions = (['ivory', 'maroon', 'olive'] as const).map((role, index) => {
    const subject = new BeanCharacter({armor: 'peasantBrown', headgear: 'none', expression: 'focused'});
    const positions = [[-1.82, 0, 0.33], [1.37, 0, -0.41], [1.79, 0, 0.64]] as const;
    const [x, y, z] = positions[index];
    subject.root.position.set(x, y, z);
    subject.root.rotation.y = index === 0 ? 1.31 : -1.21;
    const flutter = stageCostume(subject, role);
    council.add(subject.root);
    return {subject, flutter};
  });
  council.add(salman.root);

  const journey = new THREE.Group();
  journey.position.x = -38;
  const map = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 7.4), new THREE.MeshStandardMaterial({map: createSatelliteMiddleEastTexture(), roughness: 0.93}));
  map.rotation.x = -Math.PI / 2;
  map.position.y = 0.60;
  journey.add(map);
  const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(10.65, 0.42, 7.65), table.material);
  mapFrame.position.y = 0.37;
  journey.add(mapFrame);
  const marks = [{x: 2.85, z: -0.90, label: 'PERSIA', color: '#805830'}, {x: -0.47, z: 0, label: 'MADINAH', color: '#365750'}].map(({x,z,label,color}) => {
    const pin = createHighlightRing(0.31, 0xeab467);
    pin.position.set(x, 0.63, z);
    const pill = createNamePillSprite(label, color, 1.67);
    pill.position.set(x, 0.83, z + 0.14);
    journey.add(pin, pill);
    return {pin, pill};
  });
  const trail = new THREE.QuadraticBezierCurve3(new THREE.Vector3(2.85, 0.64, -0.90), new THREE.Vector3(0.83, 0.64, -0.77), new THREE.Vector3(-0.47, 0.64, 0));
  const route = Array.from({length: 33}, (_, i) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.046, 7, 5), new THREE.MeshBasicMaterial({color: 0xf3b86d}));
    dot.position.copy(trail.getPoint(i / 32));
    journey.add(dot);
    return dot;
  });

  const topo = new THREE.Group();
  topo.position.x = 48;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(112, 105), new THREE.MeshStandardMaterial({color: 0xc1a485, map: (ground.material as THREE.MeshStandardMaterial).map, roughness: 0.99}));
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = -0.03;
  plate.receiveShadow = true;
  topo.add(plate);
  const city = makeMadinahNeighborhoods();
  city.position.set(-2, 0, 8.4);
  city.scale.setScalar(0.79);
  topo.add(city);
  addVolcanicStones(topo, 505, [[-19, -3, 3.6, 16], [-23, 13, 4.0, 12], [22, -4, 4.8, 13], [29, 8, 4.1, 11]]);
  const hills = new THREE.MeshStandardMaterial({color: 0x706359, roughness: 1});
  for (let i = 0; i < 11; i++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), hills);
    rock.position.set(-22 + i * 5.5, 0.42, 24 + Math.cos(i) * 3.4);
    rock.scale.set(5.8, 3.2 + Math.sin(i * 2) * 1.4, 5.0);
    rock.rotation.set(0.1, i, 0.16);
    rock.castShadow = true;
    topo.add(rock);
  }
  const groundTags = [
    ['PERBUKITAN', '#635848', 10.4, 24],
    ['BATUAN VULKANIK', '#45414a', -19, -5],
    ['PERMUKIMAN MADINAH', '#5f5040', 8.2, 5.6],
    ['WILAYAH TERBUKA', '#865047', 0, -12],
  ].map(([label, color, x, z]) => {
    const pill = createNamePillSprite(String(label), String(color), label === 'WILAYAH TERBUKA' ? 5.4 : 4.7);
    pill.position.set(Number(x), 1.9, Number(z));
    topo.add(pill);
    return pill;
  });

  const demonstration = new THREE.Group();
  demonstration.position.x = 112;
  const trench = createKhandaqTrenchTerrain(54);
  demonstration.add(trench.group);
  demonstration.add(makeScrub([{x: -10, z: 8, rx: 19, rz: 3.6, count: 580}], 208));
  const horse = (await loadChapterHorses())[1];
  demonstration.add(horse.root);
  const ranks = addBackgroundRanks(demonstration, [
    [-19, 9.0, 9, 15], [-9.2, 9.0, 9, 12], [10.8, 9.0, 9, 15], [21.8, 9.0, 9, 14], [-16, 17, 9, 20], [8, 17, 9, 25],
  ], 'madinah', 501, Math.PI);
  const workers = [-5.0, -1.0, 2.0, 5.2, 8.0].map((x, index) => {
    const subject = new BeanCharacter({armor: 'peasantBrown', headgear: 'none', expression: 'focused'});
    stageCostume(subject, index % 2 === 0 ? 'ochre' : 'ivory');
    subject.root.position.set(x, trench.height(x, 0.18), 0.18);
    subject.root.rotation.y = 1.31 + (index % 2) * 0.42;
    subject.rightHandGroup.add(createPickaxeMesh());
    const grit = makeDigDebris(8);
    grit.group.position.set(x + 0.35, subject.root.position.y + 0.07, 0.2);
    demonstration.add(subject.root, grit.group);
    return {subject, grit, phase: index * 0.29};
  });
  const trenchLabel = createNamePillSprite('PARIT KHANDAQ', '#485d5d', 3.7);
  trenchLabel.position.set(0.0, 1.4, -0.6);
  demonstration.add(trenchLabel);
  scene.add(council, journey, topo, demonstration);

  const direct = createChapterCamera(camera, [
    [
      [0, [3.15, 1.99, 5.1], [-0.74, 1.02, -0.08], 49],
      [2.4, [2.25, 1.76, 4.4], [-0.19, 1.02, -0.14], 46],
      [cue.salman, [1.13, 1.64, 3.45], [-0.71, 1.27, -0.60], 41],
      [6.70, [0.42, 1.53, 2.81], [-0.83, 1.36, -0.96], 35],
      [8.83, [-0.18, 1.60, 2.74], [-0.79, 1.36, -0.87], 36],
      [cue.persia, [-0.60, 1.68, 2.62], [-0.83, 1.29, -0.81], 39],
    ],
    [
      [cue.persia, [-34.92, 3.90, 0.80], [-35.78, 0.64, -0.67], 42],
      [12.10, [-34.52, 3.42, 0.59], [-35.32, 0.64, -0.80], 36],
      [cue.journey, [-35.31, 4.15, 1.52], [-35.83, 0.64, -0.55], 45],
      [15.26, [-35.76, 4.08, 1.72], [-36.40, 0.64, -0.38], 43],
      [17.34, [-37.21, 4.36, 1.89], [-37.04, 0.64, -0.24], 45],
      [19.47, [-38.10, 3.55, 1.78], [-38.19, 0.64, -0.09], 39],
      [cue.experience, [-38.74, 3.27, 1.52], [-38.45, 0.64, 0.0], 36],
    ],
    [
      [cue.experience, [-2.25, 1.66, 2.85], [-0.60, 1.33, -0.64], 42],
      [24.42, [-1.82, 1.68, 2.51], [-0.64, 1.31, -0.58], 39],
      [26.32, [-1.07, 1.96, 2.51], [-0.36, 1.12, -0.27], 42],
      [cue.proposal, [-0.27, 2.35, 2.33], [-0.06, 0.90, -0.20], 41],
      [30.1, [0.66, 2.09, 2.45], [-0.48, 1.11, -0.53], 40],
      [32.4, [1.08, 1.85, 2.34], [-0.67, 1.31, -0.62], 39],
      [34.21, [1.35, 2.28, 1.70], [-0.23, 0.87, 0.02], 39],
      [cue.ditch, [0.86, 2.75, 1.27], [-0.06, 0.72, -0.01], 36],
      [37.62, [0.47, 2.63, 0.98], [-0.04, 0.71, -0.11], 35],
      [cue.madinah, [0.07, 2.55, 0.82], [-0.02, 0.70, -0.04], 34],
    ],
    [
      [cue.madinah, [48.5, 24.6, -35.0], [53.7, 1.0, 11.5], 52],
      [42.6, [41.0, 19.5, -24.1], [41.6, 0.85, 5.4], 50],
      [44.36, [36.3, 12.6, -18.4], [31.6, 1.1, -1.8], 45],
      [46.0, [39.6, 15.4, -16.5], [54.1, 1.1, 5.3], 46],
      [cue.gap, [49.6, 11.9, -22.7], [48.0, 0.65, -11.3], 41],
      [49.79, [53.1, 9.51, -21.3], [48.3, 0.53, -10.6], 39],
      [51.86, [56.39, 12.8, -24.5], [50.8, 0.54, -8.8], 43],
      [cue.horse, [59.05, 15.15, -27.2], [52.3, 0.52, -7.03], 45],
    ],
    [
      [cue.horse, [117.2, 2.38, -6.85], [111.85, 1.08, -8.60], 42],
      [55.65, [116.2, 1.59, -5.41], [112.1, 1.05, -5.35], 39],
      [56.65, [116.3, 2.22, -2.15], [111.95, 0.99, -3.77], 42],
      [57.72, [119.7, 5.26, 1.90], [111.6, -0.89, -0.8], 49],
      [cue.agreement, [124.4, 8.83, 6.91], [111.2, -0.35, 0.11], 47],
      [61.24, [123.4, 9.45, 9.43], [111.5, -0.09, 0.37], 45],
      [cue.work, [118.3, 4.7, 4.80], [111.3, -1.24, 0.0], 44],
      [64.50, [115.6, 0.48, 0.91], [111.1, -2.08, 0.14], 39],
      [cue.hard, [114.5, -0.64, 0.44], [110.9, -2.43, 0.14], 37],
      [68.03, [115.4, 1.4, 2.09], [110.3, -1.64, 0.19], 42],
      [durationSec, [120.8, 7.4, 7.17], [110.6, -0.36, 0.64], 49],
    ],
  ]);

  return {scene, camera, update(t) {
    direct(t);
    council.visible = t < cue.persia || (t >= cue.experience && t < cue.madinah);
    journey.visible = t >= cue.persia && t < cue.experience;
    topo.visible = t >= cue.madinah && t < cue.horse;
    demonstration.visible = t >= cue.horse;
    sky.material.map = council.visible ? night : day;
    ambient.intensity = council.visible ? 0.35 : 0.65;
    sunLight.intensity = council.visible ? 0.85 : 1.69;
    sunLight.color.setHex(council.visible ? 0xa8bcdf : 0xffe3c0);
    const x = demonstration.visible ? 112 : topo.visible ? 48 : journey.visible ? -38 : 0;
    sunLight.position.set(x - 23, 21, 16);
    sunLight.target.position.x = x;
    if (council.visible) {
      camp.update(t, 2.5);
      const speaking = t >= cue.experience;
      if (speaking) salman.setExplain(t - cue.experience);
      else salman.setListenNod(t);
      lookToward(salman, speaking ? 0.15 : 1.4, speaking ? -0.01 : -0.40, speaking ? 0.18 : 0);
      salmanCloak?.(t, 0.14);
      companions.forEach(({subject,flutter}, index) => {
        if (!speaking && index === 1 && t < 3.8) subject.setAskQuestion(t);
        else if (t > 32.15 && t < 33.25 && index === 1) subject.setConfusedReact(t - 32.15);
        else subject.setListenNod(t + index * 0.69);
        lookToward(subject, salman.root.position.x, salman.root.position.z, index * 0.04);
        flutter?.(t + index, 0.15);
      });
    }
    if (journey.visible) {
      marks[1].pill.visible = marks[1].pin.visible = t >= 17.15;
      route.forEach((dot, i) => { dot.visible = t >= cue.journey + i * 0.13; });
    }
    groundTags.forEach((tag, index) => {
      const stops = [cue.madinah, 43.87, 45.53, cue.gap, cue.horse];
      tag.visible = t >= stops[index] && t < stops[index + 1];
    });
    if (demonstration.visible) {
      const u = THREE.MathUtils.clamp((t - cue.horse) / 2.21, 0, 1);
      horse.root.position.set(0, 0.02, -9.2 + 5.19 * (1 - (1 - u) ** 1.35));
      horse.move((t - cue.horse) * 0.82, u < 0.96 ? 'gallop' : 'idle');
      horse.root.visible = t < cue.work;
      trenchLabel.visible = t >= 57.72 && t < cue.work;
      const layer = THREE.MathUtils.smoothstep(t, 56.95, 57.56) * (1 - THREE.MathUtils.smoothstep(t, 60.30, 61.2));
      trench.setXRayMode(layer * 0.58);
      ranks.forEach((rank, i) => rank.update(t + i * 0.35));
      workers.forEach(({subject,grit,phase}) => {
        const local = Math.max(0, t - cue.work);
        subject.root.visible = grit.group.visible = t >= cue.work;
        subject.setDigAction(local, phase);
        grit.update(((local * 1.45 + phase - 0.68) % 1 + 1) % 1 / 1.45);
      });
    }
  }};
}

export function getChapter2HudCues(_frames: number, fps: number): HudCue[] {
  return [
    {id: 'ch2-title', startFrame: Math.round(0.4 * fps), endFrame: Math.round(4.44 * fps), chapterBadge: {label: 'BAB 2', title: 'Strategi dari Persia'}},
    {id: 'ch2-salman', startFrame: Math.round(cue.salman * fps), endFrame: Math.round(9.90 * fps), topText: 'SALMAN AL-FARISI'},
    {id: 'ch2-proposal', startFrame: Math.round(cue.ditch * fps), endFrame: Math.round(cue.madinah * fps), topText: 'GAGASAN MENGGALI PARIT'},
  ];
}
