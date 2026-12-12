import * as THREE from 'three';

const paint = (color: number) => new THREE.MeshStandardMaterial({color, roughness: 0.88});
type Dimensions = [number, number, number];

function block(parent: THREE.Object3D, size: Dimensions, position: Dimensions, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = size[1] > 0.07;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sign(label: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#245653';
  context.fillRect(0, 0, 512, 128);
  context.strokeStyle = '#e8c276';
  context.lineWidth = 5;
  context.strokeRect(12, 12, 488, 104);
  context.fillStyle = '#fff2c7';
  context.font = 'bold 63px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, 256, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map: texture});
}

function pottedPlant(parent: THREE.Object3D, x: number, z: number, scale: number, variant: number) {
  const pot = new THREE.Group();
  pot.position.set(x, 0, z);
  pot.scale.setScalar(scale);
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.29, 12), paint(0x9e5944));
  planter.position.y = 0.145;
  planter.castShadow = true;
  pot.add(planter);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.174, 0.022, 12), paint(0x534739));
  soil.position.y = 0.291;
  pot.add(soil);
  const leaves = new THREE.SphereGeometry(1, 9, 6);
  const leavesMaterials = [paint(0x477751), paint(0x36674d), paint(0x6e8d50)];
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.4 + variant;
    const leaf = new THREE.Mesh(leaves, leavesMaterials[i % 3]);
    const spread = 0.10 + i % 3 * 0.05;
    leaf.position.set(Math.cos(angle) * spread, 0.43 + i * 0.056, Math.sin(angle) * spread);
    leaf.scale.set(0.087, 0.23 - i * 0.013, 0.046);
    leaf.rotation.set(0.43, angle, -0.79);
    leaf.castShadow = true;
    pot.add(leaf);
  }
  parent.add(pot);
}

function parkedScooter(parent: THREE.Object3D, x: number, z: number) {
  const scooter = new THREE.Group();
  scooter.position.set(x, 0, z);
  scooter.rotation.y = 0.23;
  const rubber = paint(0x292c2d);
  const mint = paint(0x5d9e95);
  const vinyl = paint(0x353539);
  const metal = paint(0x9da9a7);
  for (const wheelZ of [-0.39, 0.40]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.164, 0.047, 8, 20), rubber);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(0, 0.205, wheelZ);
    scooter.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 18), metal);
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(tire.position);
    scooter.add(hub);
  }
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.36, 5, 14), mint);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.38, -0.15);
  body.castShadow = true;
  scooter.add(body);
  block(scooter, [0.29, 0.072, 0.43], [0, 0.559, -0.16], vinyl);
  block(scooter, [0.19, 0.35, 0.13], [0, 0.54, 0.36], mint).rotation.x = -0.19;
  block(scooter, [0.35, 0.035, 0.039], [0, 0.745, 0.34], metal);
  block(scooter, [0.145, 0.083, 0.051], [0, 0.65, 0.445], paint(0xffe9b9));
  parent.add(scooter);
}

export function addKampungSet(scene: THREE.Object3D) {
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(75, 75), paint(0x616f58));
  yard.rotation.x = -Math.PI / 2;
  yard.receiveShadow = true;
  scene.add(yard);

  const concrete = paint(0xa29b87);
  const road = paint(0x777c79);
  const wood = paint(0x6d4b37);
  const windowFrame = paint(0x473f36);
  const glass = paint(0x486265);
  const brickColors = [paint(0x9d4935), paint(0xb46141), paint(0xa95238)];
  const stucco = [paint(0xe5cda4), paint(0x8aafa2), paint(0xe2ad86), paint(0xb0bc9b)];
  const thresholds = [paint(0xc5ad84), paint(0xaaa895)];
  block(scene, [3.14, 0.035, 47], [0, -0.006, -10], road);
  for (const x of [-1.7, 1.7]) {
    block(scene, [0.32, 0.055, 44], [x, -0.014, -10], concrete);
    for (let i = 0; i < 22; i++) {
      block(scene, [0.31, 0.002, 0.016], [x, 0.015, 5.3 - i * 1.58], road);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const wallDepth = 3.0 + (i % 3) * 0.30;
      const x = side * (3.13 + (i % 3) * 0.12);
      const z = side === -1 ? 0.3 - i * 4.72 : -4.40 - i * 4.72;
      const wallHeight = 2.15 + (i % 2) * 0.22;
      const wall = stucco[(i + (side === 1 ? 2 : 0)) % stucco.length];
      block(scene, [2.5, wallHeight, wallDepth], [x, wallHeight / 2, z], wall);
      const ridge = wallHeight + 0.47;
      for (const slope of [-1, 1]) {
        const roof = block(scene, [1.52, 0.105, wallDepth + 0.45], [x + slope * 0.70, ridge - 0.24, z],
          brickColors[i % brickColors.length]);
        roof.rotation.z = -slope * 0.34;
        for (let row = 0; row < 4; row++) {
          const edge = block(roof, [0.055, 0.042, wallDepth + 0.44], [-0.51 + row * 0.34, 0.059, 0],
            brickColors[(row + i + 1) % brickColors.length]);
          edge.castShadow = false;
        }
      }
      const gable = new THREE.Shape();
      gable.moveTo(-1.24, 0);
      gable.lineTo(0, 0.43);
      gable.lineTo(1.24, 0);
      gable.closePath();
      const roofEnd = new THREE.Mesh(
        new THREE.ExtrudeGeometry(gable, {depth: wallDepth, bevelEnabled: false}), wall,
      );
      roofEnd.position.set(x, wallHeight, z - wallDepth / 2);
      scene.add(roofEnd);
      const insideX = x - side * 1.260;
      block(scene, [0.06, 1.52, 0.69], [insideX, 0.82, z + 0.60], wood);
      block(scene, [0.10, 0.085, 0.79], [insideX, 1.61, z + 0.60], thresholds[i % 2]);
      block(scene, [0.068, 0.70, 0.86], [insideX, 1.23, z - 0.44], windowFrame);
      for (const dz of [-0.208, 0.208]) {
        block(scene, [0.075, 0.57, 0.348], [insideX - side * 0.025, 1.23, z - 0.44 + dz], glass);
      }
      block(scene, [0.16, 0.07, 0.93], [insideX, 0.86, z - 0.44], thresholds[i % 2]);
      if (i % 2 === 0 || side === -1) pottedPlant(scene, side * 1.77, z + 1.03, 0.80 + (i % 3) * 0.13, i);
    }
  }

  // House veranda sits nearly flush with the pedestrian lane.
  const ceramic = [paint(0x9c6049), paint(0xaa6e53), paint(0xb98160)];
  for (let x = 0; x < 5; x++) {
    for (let z = 0; z < 7; z++) {
      block(scene, [0.210, 0.010, 0.210], [-0.68 - x * 0.219, 0.014, 0.93 + z * 0.219],
        ceramic[(x + 2 * z) % ceramic.length]);
    }
  }
  block(scene, [0.88, 0.052, 1.96], [-1.47, 2.08, 1.46], paint(0x526c65)).rotation.z = -0.14;
  block(scene, [0.075, 2.0, 0.075], [-1.84, 1.01, 2.34], wood);
  pottedPlant(scene, -1.70, 2.51, 1.0, 2);

  // The warung frontage, striped awning and bench frame the friend's reaction.
  const canopy = [paint(0x9b5b43), paint(0xe3c79d)];
  for (let i = 0; i < 9; i++) {
    const strip = block(scene, [1.09, 0.042, 0.177], [1.81, 2.04, -4.19 + i * 0.18], canopy[i % 2]);
    strip.rotation.z = 0.13;
    block(scene, [0.045, 0.13, 0.177], [1.27, 1.92, -4.19 + i * 0.18], canopy[i % 2]);
  }
  const shopSign = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.265), sign('WARUNG'));
  shopSign.position.set(1.59, 1.69, -4.26);
  shopSign.rotation.y = -0.16;
  scene.add(shopSign);
  for (const z of [-4.25, -3.64]) {
    block(scene, [0.055, 1.91, 0.055], [1.88, 0.955, z], wood);
  }
  block(scene, [0.21, 0.63, 0.69], [2.02, 0.315, -3.93], paint(0x7b9c88));
  block(scene, [0.30, 0.06, 0.77], [2.01, 0.65, -3.93], wood);
  parkedScooter(scene, -1.31, -6.8);

  const power = paint(0x5d554d);
  for (const z of [-7.6, -18.7]) {
    block(scene, [0.10, 3.65, 0.10], [1.73, 1.825, z], power);
    block(scene, [0.58, 0.065, 0.065], [1.73, 3.37, z], power);
  }
  for (const x of [1.53, 1.90]) {
    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 3.39, -7.6),
      new THREE.Vector3(x, 3.06, -13.1),
      new THREE.Vector3(x, 3.39, -18.7),
    ]);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 18, 0.012, 5, false), power));
  }
}
