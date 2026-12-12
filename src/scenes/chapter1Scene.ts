import * as THREE from 'three';
import { BeanCharacter } from '../three/BeanCharacter';
import { createTallGrassCluster } from '../three/cinematicEnv';
import {
  createRoadmapCardTexture,
  createSatelliteMiddleEastTexture,
  createSpeechBubbleSprite,
  createWorldMapBumpTexture,
} from '../three/extraTextures';
import { addEdgeLines, addInkOutline } from '../three/outline';
import {
  animateSpeechBubbles,
  createScrollMesh,
  SceneController,
  SpeechBubbleCue,
  springOut,
} from '../three/sharedHelpers';
import { createSandstoneBrickTexture } from '../three/textures';
import {
  addBrightDesertBackdrop,
  applyDirectorShots,
  createDenseMadinahCity,
  createHighlightRing,
  createInstancedBeanArmy,
  createNamePillSprite,
  createSpearMesh,
  createWarHorse,
  DirectorShot,
  WarHorseRig,
} from './khandaqProps';
import { HudCue } from '../HudOverlay';

/**
 * CHAPTER 1 (V2 EPIC) — HOOK + BAB 1: ANCAMAN TERHADAP MADINAH
 * Bright crisp desert daylight + massive InstancedMesh army formations:
 * - Zone A (x: -26..+14): 420+ Instanced Al-Ahzab Coalition (Crimson + Orange blocks & banners)
 *   + articulated hero cavalry facing Dense 3D Madinah City & 140+ Muslim Defenders
 * - Zone B (x: +20..+30): Salman Al-Farisi proposing the trench with glowing golden line
 * - Zone C (x: +48): Sunlit 3D Arabia Map with converging coalition arrows & 3 gold roadmap cards
 */
export function buildChapter1Scene(durationSec: number): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 280);

  // Bright crisp desert daylight sky & sunlit terrain (Setau Kita style!)
  addBrightDesertBackdrop(scene, 'day', 0);

  // Lush desert scrub & grass flanking the desert approach road
  scene.add(
    createTallGrassCluster(
      [
        { x: -12, z: -10, radiusX: 18, radiusZ: 4, count: 220 },
        { x: -12, z: 10, radiusX: 18, radiusZ: 4, count: 220 },
        { x: 18, z: 7, radiusX: 10, radiusZ: 4, count: 120 },
      ],
      101
    )
  );

  // Dusty desert approach road leading toward Madinah
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xb08b5e, roughness: 0.95 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(-8, 0.02, 0);
  road.receiveShadow = true;
  scene.add(road);

  // === ZONE A: MASSIVE INSTANCED AL-AHZAB ARMY (420+ Soldiers!) ===
  const quraisyArmy = createInstancedBeanArmy({
    rows: 14,
    cols: 16,
    spacingX: 0.95,
    spacingZ: 0.95,
    torsoColor: 0xb91c1c, // Bold Crimson
    turbanColor: 0xfef3c7,
    bannerColor: 0x991b1b,
    bannerLabel: 'Q',
    facingY: Math.PI / 2,
    seed: 111,
  });
  quraisyArmy.group.position.set(-16, 0, -2.5);
  scene.add(quraisyArmy.group);

  const ghatafanArmy = createInstancedBeanArmy({
    rows: 10,
    cols: 14,
    spacingX: 0.95,
    spacingZ: 0.95,
    torsoColor: 0xc2410c, // Burnt Orange
    turbanColor: 0xfde68a,
    bannerColor: 0x9a3412,
    bannerLabel: 'G',
    facingY: Math.PI / 2,
    seed: 222,
  });
  ghatafanArmy.group.position.set(-18, 0, 9.5);
  scene.add(ghatafanArmy.group);

  // Name Pill floating over the massive coalition army
  const coalitionPill = createNamePillSprite('KOALISI AL-AHZAB (10.000)', '#B91C1C', 4.6);
  coalitionPill.position.set(-14, 5.2, 0);
  scene.add(coalitionPill);

  // Foreground Articulated Hero Warhorses leading the advance
  const horses: WarHorseRig[] = [];
  const riders: BeanCharacter[] = [];
  const horseCoords: [number, number, number][] = [
    [-6.2, 0, -2.2],
    [-4.8, 0, 0.2],
    [-6.5, 0, 2.4],
  ];
  horseCoords.forEach(([hx, hy, hz], idx) => {
    const horse = createWarHorse(idx === 1 ? 0x9a2b14 : 0x5c341d, 0x991b1b);
    horse.group.position.set(hx, hy, hz);
    horse.group.rotation.y = Math.PI / 2;
    scene.add(horse.group);
    horses.push(horse);

    const rider = new BeanCharacter({
      armor: idx % 2 === 0 ? 'enemyBrown' : 'enemyGreen',
      headgear: 'turban',
      expression: 'angryGreedy',
    });
    rider.root.position.set(hx, 1.08, hz);
    rider.root.rotation.y = Math.PI / 2 - 0.25;
    rider.rightHandGroup.add(createSpearMesh(2.0));
    scene.add(rider.root);
    riders.push(rider);
  });

  // === MUSLIM DEFENDERS (140+ Instanced Blue/Emerald Soldiers) in front of Dense Madinah ===
  const muslimArmy = createInstancedBeanArmy({
    rows: 10,
    cols: 12,
    spacingX: 0.92,
    spacingZ: 0.92,
    torsoColor: 0x1d4ed8, // Royal Blue
    turbanColor: 0xffffff,
    bannerColor: 0x15803d,
    bannerLabel: 'M',
    facingY: -Math.PI / 2,
    seed: 333,
  });
  muslimArmy.group.position.set(8.5, 0, 0);
  scene.add(muslimArmy.group);

  const muslimPill = createNamePillSprite('PASUKAN MUSLIMIN (3.000)', '#1D4ED8', 4.2);
  muslimPill.position.set(8.5, 4.6, 0);
  scene.add(muslimPill);

  // Sprawling Dense 3D Madinah City behind defenders!
  const madinahCity = createDenseMadinahCity(404);
  madinahCity.position.set(27, 0, 0);
  madinahCity.rotation.y = -Math.PI / 2;
  scene.add(madinahCity);

  // === ZONE B: Salman Al-Farisi Foreground Moment (x = +19, z = +14) ===
  const salmanZone = new THREE.Group();
  salmanZone.position.set(19, 0, 14);
  scene.add(salmanZone);

  const salman = new BeanCharacter({
    armor: 'byzantineBlue',
    headgear: 'turban',
    expression: 'focused',
  });
  salman.root.position.set(0, 0, 0);
  salman.root.rotation.y = -0.3;
  salman.rightHandGroup.add(createScrollMesh());
  salmanZone.add(salman.root);

  const salmanNamePill = createNamePillSprite('SALMAN AL-FARISI', '#1E3A8A', 2.4);
  salmanNamePill.position.set(0, 2.38, 0);
  salmanZone.add(salmanNamePill);

  const comp1 = new BeanCharacter({
    armor: 'peasantBrown',
    headgear: 'turban',
    expression: 'worried',
  });
  comp1.root.position.set(1.7, 0, 0.5);
  comp1.root.rotation.y = -0.5;
  salmanZone.add(comp1.root);

  const comp2 = new BeanCharacter({
    armor: 'peasantBrown',
    headgear: 'turban',
    expression: 'confused',
  });
  comp2.root.position.set(-1.7, 0, 0.6);
  comp2.root.rotation.y = 0.5;
  salmanZone.add(comp2.root);

  // Glowing golden trench line drawn on the sand + yellow highlight ring
  const trenchLine = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.08, 0.34),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  trenchLine.position.set(0, 0.05, 2.1);
  trenchLine.scale.set(0.01, 1, 1);
  salmanZone.add(trenchLine);

  const salmanRing = createHighlightRing(1.5, 0xfacc15);
  salmanRing.position.set(0, 0.06, 2.1);
  salmanZone.add(salmanRing);

  const salmanBubble = createSpeechBubbleSprite('Kita gali', 'SEBUAH PARIT!', '#B91C1C', 'left');
  salmanBubble.position.set(0.95, 2.3, 0.1);
  salmanZone.add(salmanBubble);

  // === ZONE C: Sunlit 3D Tabletop Map of Arabia & Coalition Routes (x = +58) ===
  const mapGroup = new THREE.Group();
  mapGroup.position.set(58, 0, 0);
  scene.add(mapGroup);

  const tableBase = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.72, 7.8),
    new THREE.MeshStandardMaterial({
      map: createSandstoneBrickTexture(3, 1),
      roughness: 0.82,
    })
  );
  tableBase.position.y = 0.36;
  tableBase.receiveShadow = true;
  addInkOutline(tableBase, 1.015);
  mapGroup.add(tableBase);

  const mapSurface = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.14, 7.0),
    new THREE.MeshStandardMaterial({
      map: createSatelliteMiddleEastTexture(),
      bumpMap: createWorldMapBumpTexture(),
      bumpScale: 0.2,
      roughness: 0.78,
    })
  );
  mapSurface.position.y = 0.78;
  mapSurface.receiveShadow = true;
  addEdgeLines(mapSurface, 0x1c1410, 30);
  mapGroup.add(mapSurface);

  // Madinah marker + yellow highlight ring on map
  const madinahDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.4 })
  );
  madinahDome.position.set(-0.4, 0.88, -0.3);
  addInkOutline(madinahDome, 1.06);
  mapGroup.add(madinahDome);

  const mapRing = createHighlightRing(0.85, 0xfacc15);
  mapRing.position.set(-0.4, 0.9, -0.3);
  mapGroup.add(mapRing);

  const makeRouteArrow = (start: THREE.Vector3, end: THREE.Vector3, color: number) => {
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const g = new THREE.Group();
    g.position.copy(start);
    g.lookAt(end);
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, len),
      new THREE.MeshStandardMaterial({ color })
    );
    shaft.position.set(0, 0.08, len / 2);
    addEdgeLines(shaft, 0x111111, 25);
    g.add(shaft);
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.65, 4),
      new THREE.MeshStandardMaterial({ color })
    );
    head.rotation.x = Math.PI / 2;
    head.position.set(0, 0.08, len + 0.2);
    addInkOutline(head, 1.06);
    g.add(head);
    return g;
  };

  const routeQuraisy = makeRouteArrow(
    new THREE.Vector3(-1.4, 0.88, 2.8),
    new THREE.Vector3(-0.5, 0.88, 0.4),
    0xdc2626
  );
  const routeGhatafan = makeRouteArrow(
    new THREE.Vector3(3.8, 0.88, -0.8),
    new THREE.Vector3(0.4, 0.88, -0.3),
    0xea580c
  );
  const routeNadhir = makeRouteArrow(
    new THREE.Vector3(2.2, 0.88, -2.7),
    new THREE.Vector3(0.2, 0.88, -0.8),
    0xb91c1c
  );
  mapGroup.add(routeQuraisy, routeGhatafan, routeNadhir);

  const cardData: [string, string, string, number][] = [
    ['1', 'KOALISI AL-AHZAB', '10.000 Pasukan', -3.2],
    ['2', 'STRATEGI PARIT', 'Usul Salman Al-Farisi', 0.0],
    ['3', 'PERTOLONGAN ALLAH', 'Titik Balik Sejarah', 3.2],
  ];
  const roadmapCards = cardData.map(([num, title, sub, cx]) => {
    const tex = createRoadmapCardTexture(num, title, sub, '#f59e0b');
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 1.55, 0.09),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 })
    );
    card.position.set(cx, 1.72, -2.65);
    addEdgeLines(card, 0xfacc15, 25);
    mapGroup.add(card);
    return card;
  });

  // 10 Fast-Cut Setau Kita / Shot-Director Shots (5–9s each, hard cuts + 1 clean move per shot!)
  const D = durationSec;
  const shots: DirectorShot[] = [
    // Shot 1: Rapid Aerial Pull-Out revealing 420+ Al-Ahzab vs 140+ Muslimin & Dense Madinah
    {
      start: 0,
      end: D * 0.09,
      posStart: [-5.5, 6.2, 11.5],
      posEnd: [-1.5, 13.0, 21.5],
      lookStart: [-5.0, 1.2, 0.0],
      lookEnd: [-1.0, 1.0, 0.0],
    },
    // Shot 2: Low-Angle Hero Tracking on advancing cavalry & crimson banners
    {
      start: D * 0.09,
      end: D * 0.17,
      posStart: [2.4, 2.3, 6.8],
      posEnd: [1.0, 2.1, 5.8],
      lookStart: [-5.2, 1.5, 0.2],
      lookEnd: [-4.2, 1.5, 0.2],
    },
    // Shot 3: Wide symmetrical face-off showing 3,000 vs 10,000 imbalance
    {
      start: D * 0.17,
      end: D * 0.26,
      posStart: [0.0, 8.2, 22.0],
      posEnd: [0.0, 7.6, 20.5],
      lookStart: [0.0, 1.2, 0.0],
      lookEnd: [0.0, 1.2, 0.0],
    },
    // Shot 4: Eye-Level Medium Two-Shot on Salman Al-Farisi stepping forward
    {
      start: D * 0.26,
      end: D * 0.34,
      posStart: [19.0, 2.2, 19.6],
      posEnd: [19.0, 2.1, 18.6],
      lookStart: [19.0, 1.25, 14.0],
      lookEnd: [19.0, 1.25, 14.0],
    },
    // Shot 5: 45° Push-In on the glowing golden trench line & Salman's speech bubble
    {
      start: D * 0.34,
      end: D * 0.44,
      posStart: [17.2, 3.2, 20.2],
      posEnd: [18.4, 2.7, 19.0],
      lookStart: [19.0, 0.9, 14.8],
      lookEnd: [19.0, 1.15, 14.6],
    },
    // Shot 6: Orthographic-style Top-Down Map of Arabia (Bab 1 — 5 H / 627 M)
    {
      start: D * 0.44,
      end: D * 0.56,
      posStart: [58.0, 10.6, 4.8],
      posEnd: [58.0, 9.2, 5.2],
      lookStart: [58.0, 0.85, -0.2],
      lookEnd: [58.0, 0.85, -0.2],
    },
    // Shot 7: 45° Tactical Push-In watching Bani Nadhir & Quraisy arrows converge
    {
      start: D * 0.56,
      end: D * 0.68,
      posStart: [61.5, 6.2, 7.2],
      posEnd: [60.0, 5.2, 6.2],
      lookStart: [57.8, 1.0, -0.3],
      lookEnd: [57.8, 1.0, -0.3],
    },
    // Shot 8: Opposite diagonal angle as Ghatafan arrow joins (10,000 Al-Ahzab)
    {
      start: D * 0.68,
      end: D * 0.80,
      posStart: [54.2, 5.4, 6.8],
      posEnd: [55.6, 4.8, 6.2],
      lookStart: [58.0, 1.0, -0.3],
      lookEnd: [58.0, 1.0, -0.3],
    },
    // Shot 9: Hero framing on 3 standing gold roadmap cards + Madinah
    {
      start: D * 0.80,
      end: D + 2,
      posStart: [58.0, 3.6, 8.2],
      posEnd: [58.0, 3.4, 7.2],
      lookStart: [58.0, 1.5, -1.6],
      lookEnd: [58.0, 1.5, -1.6],
    },
  ];

  const bubbleCues: SpeechBubbleCue[] = [
    {
      sp: salmanBubble,
      start: D * 0.34,
      end: D * 0.435,
      width: 2.4,
    },
  ];

  const update = (t: number) => {
    applyDirectorShots(camera, t, shots);
    animateSpeechBubbles(bubbleCues, t);

    quraisyArmy.update(t, 1);
    ghatafanArmy.update(t + 0.4, 1);
    muslimArmy.update(t, 0);

    const marchOffset = Math.min(t * 0.25, 3.2);
    horses.forEach((h, i) => {
      h.group.position.x = horseCoords[i][0] + marchOffset;
      h.setGallop(t + i * 0.35, 8.0);
      riders[i].root.position.x = h.group.position.x;
      riders[i].root.position.y = 1.08 + h.group.position.y;
      riders[i].setPoint(t + i);
    });

    if (t < D * 0.28) {
      salman.setIdle(t);
      comp1.setListenNod(t);
      comp2.setConfusedReact(t);
      salmanNamePill.visible = true;
    } else {
      salman.setExplain(t);
      comp1.setShockRecoil(t - D * 0.28);
      comp2.setListenNod(t);
      salmanNamePill.visible = t < D * 0.295; // Hide pill cleanly while speech bubble is active
    }

    const lineGrow = Math.max(0.01, Math.min(1, (t - D * 0.28) / 1.4));
    trenchLine.scale.x = lineGrow;
    salmanRing.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
    mapRing.scale.setScalar(1 + 0.1 * Math.sin(t * 4));

    const a1 = Math.max(0.02, Math.min(1, (t - D * 0.48) / 2.2));
    const a2 = Math.max(0.02, Math.min(1, (t - D * 0.56) / 2.2));
    const a3 = Math.max(0.02, Math.min(1, (t - D * 0.64) / 2.2));
    routeNadhir.scale.set(1, 1, a1);
    routeQuraisy.scale.set(1, 1, a2);
    routeGhatafan.scale.set(1, 1, a3);

    roadmapCards.forEach((c, idx) => {
      const s = springOut(t, D * (0.82 + idx * 0.04), 0.55);
      c.scale.setScalar(Math.max(0.001, s));
    });
  };

  return { scene, camera, update };
}

export function getChapter1HudCues(durationFrames: number): HudCue[] {
  const f = (pct: number) => Math.round(durationFrames * pct);
  return [
    {
      id: 'ch1-hook-title',
      startFrame: f(0.01),
      endFrame: f(0.16),
      topText: '10.000 PASUKAN',
      redBanner: 'MENUJU MADINAH',
    },
    {
      id: 'ch1-stat-imbalance',
      startFrame: f(0.17),
      endFrame: f(0.26),
      topText: '3.000 VS 10.000',
      statBar: {
        label: 'RASIO PASUKAN MADINAH',
        valueText: '3.000 / 10.000 (30%)',
        fromPct: 100,
        toPct: 30,
        color: '#EF4444',
      },
    },
    {
      id: 'ch1-stamp-no-army',
      startFrame: f(0.27),
      endFrame: f(0.335),
      stamp: {
        text: 'TAMBAH PASUKAN? ✖',
        color: '#DC2626',
        rotateDeg: -7,
        topPct: 24,
      },
    },
    // 0.34–0.435 speech bubble active -> keep top HUD clear
    {
      id: 'ch1-bab1-badge',
      startFrame: f(0.45),
      endFrame: f(0.67),
      chapterBadge: { label: 'BAB 1', title: 'Ancaman Terhadap Madinah' },
      locationPill: { text: 'MADINAH — 5 HIJRIAH (627 M)', leftPct: 50, topPct: 86 },
    },
    {
      id: 'ch1-ahzab-checklist',
      startFrame: f(0.68),
      endFrame: f(0.81),
      chapterBadge: { label: 'PERANG AL-AHZAB', title: 'Koalisi 10.000 Pasukan' },
      checklist: {
        title: 'SEKUTU PENYERANG:',
        items: [
          { text: 'BANI NADHIR (PENGGAGAS)', ok: false, delayFrames: 4 },
          { text: 'KAUM QURAISY MEKKAH', ok: false, delayFrames: 26 },
          { text: 'KABILAH GHATAFAN & SEKUTU', ok: false, delayFrames: 50 },
        ],
        leftPx: 48,
        topPx: 140,
      },
    },
    {
      id: 'ch1-question',
      startFrame: f(0.82),
      endFrame: f(0.99),
      topText: 'BAGAIMANA MEMPERTAHANKAN MADINAH?',
      topPx: 38,
    },
  ];
}
