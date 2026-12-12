import * as THREE from 'three';
import type { BeanCharacter } from './BeanCharacter';
import { mulberry32 } from './textures';

export type HijazDress = 'mail' | 'leather' | 'cloth';
const palette = {
  mail: ['#79776d', '#56564e', '#aaa698'],
  leather: ['#91714d', '#624633', '#ab8963'],
  cloth: ['#a28d69', '#675f49', '#cbb790'],
};
export type MailFinish = 'iron' | 'blueIron' | 'bronze' | 'charcoal';
const mailColors: Record<MailFinish, [string, string, string]> = {
  iron: ['#a09a88', '#5e5d54', '#c3bb9d'],
  blueIron: ['#758d91', '#38494c', '#a8b8b3'],
  bronze: ['#a78252', '#5a4134', '#d1ab70'],
  charcoal: ['#6d6968', '#383339', '#aaa09a'],
};
const cache = new Map<string, THREE.CanvasTexture>();

export function hijazGarmentTexture(style: HijazDress, dyedCloth = '#82775e', finish: MailFinish = 'iron') {
  const key = style + dyedCloth + finish;
  const cached = cache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(189);
  const [light, dark, rim] = style === 'mail' ? mailColors[finish] : palette[style];
  const dye = new THREE.Color(dyedCloth);
  const tintRatio = style === 'cloth' ? 0.86 : style === 'leather' ? 0.69 : 0;
  const tintedLight = '#' + new THREE.Color(light).lerp(dye, tintRatio).getHexString();
  const tintedDark = '#' + new THREE.Color(dark).lerp(dye.clone().multiplyScalar(0.64), tintRatio).getHexString();
  ctx.fillStyle = dyedCloth;
  ctx.fillRect(0, 0, 512, 512);
  const broad = ctx.createLinearGradient(0, 91, 0, 456);
  broad.addColorStop(0, tintedLight);
  broad.addColorStop(1, tintedDark);
  ctx.fillStyle = broad;
  ctx.fillRect(0, 101, 512, 327);
  if (style === 'mail') {
    for (let y = 108, row = 0; y < 420; y += 12, row++) {
      for (let x = -(row % 2) * 7; x < 526; x += 14) {
        ctx.beginPath();
        ctx.ellipse(x, y, 7.1, 4.6, row % 2 ? 0.31 : -0.33, 0, Math.PI * 2);
        ctx.strokeStyle = '#343630';
        ctx.lineWidth = 3.3;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x - 0.8, y - 1.05, 6.6, 4.4, row % 2 ? 0.31 : -0.33, Math.PI, Math.PI * 1.88);
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.65;
        ctx.stroke();
      }
    }
  } else if (style === 'cloth') {
    ctx.strokeStyle = 'rgba(229,208,173,0.12)';
    ctx.lineWidth = 1.3;
    for (let x = 0; x < 512; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 100);
      ctx.bezierCurveTo(x + 1, 203, x - 2, 295, x + 2, 428);
      ctx.stroke();
    }
  } else if (style === 'leather') {
    ctx.strokeStyle = '#574331';
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 39) {
      ctx.beginPath();
      ctx.moveTo(x, 103);
      ctx.lineTo(x + 3, 427);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 11500; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(237,218,182,0.14)' : 'rgba(26,21,15,0.12)';
    ctx.fillRect(rng() * 512, rng() * 512, rng() * 2.4 + 1, 1);
  }
  ctx.fillStyle = dyedCloth;
  ctx.fillRect(0, 91, 512, 11);
  ctx.fillRect(0, 427, 512, 16);
  const hem = new THREE.Color(dyedCloth).lerp(new THREE.Color(0xb6a287), 0.48);
  ctx.fillStyle = '#' + hem.getHexString();
  ctx.fillRect(0, 92, 512, 3);
  ctx.fillRect(0, 439, 512, 3);
  ctx.fillStyle = '#4e3827';
  ctx.fillRect(0, 298, 512, 21);
  ctx.fillStyle = '#987455';
  ctx.fillRect(0, 300, 512, 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}

export function fitHijazGarment(geometry: THREE.CapsuleGeometry) {
  geometry.computeBoundingBox();
  const {min, max} = geometry.boundingBox!;
  const uv = geometry.getAttribute('uv');
  const position = geometry.getAttribute('position');
  for (let index = 0; index < uv.count; index++) {
    uv.setY(index, (position.getY(index) - min.y) / (max.y - min.y));
  }
  uv.needsUpdate = true;
}

interface CostumeDetails {
  finish?: MailFinish;
  cloak?: number;
  cloakLength?: number;
  crownHeight?: number;
  shoulderWrap?: number;
}

export function dressHijazActor(
  actor: BeanCharacter, dress: HijazDress, dye: string, wrapColor: number, details: CostumeDetails = {},
) {
  const torso = actor.bodyGroup.children.find((child): child is THREE.Mesh<THREE.CapsuleGeometry, THREE.MeshToonMaterial | THREE.MeshStandardMaterial> =>
    child instanceof THREE.Mesh && child.geometry instanceof THREE.CapsuleGeometry && child.material instanceof THREE.MeshToonMaterial);
  if (torso) {
    fitHijazGarment(torso.geometry);
    const map = hijazGarmentTexture(dress, dye, details.finish);
    if (dress === 'mail') {
      const prior = torso.material;
      torso.material = new THREE.MeshStandardMaterial({map, bumpMap: map, bumpScale: 0.02, metalness: 0.18, roughness: 0.76});
      prior.dispose();
    } else {
      torso.material.map = map;
    }
  }
  const textile = new THREE.MeshStandardMaterial({color: wrapColor, roughness: 0.93, side: THREE.DoubleSide});
  const shade = new THREE.MeshStandardMaterial({
    color: new THREE.Color(wrapColor).multiplyScalar(0.73), roughness: 1,
  });
  const crownHeight = details.crownHeight ?? 0.40;
  const crown = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.316, 0),
    new THREE.Vector2(0.355, 0.055), new THREE.Vector2(0.329, 0.127),
    new THREE.Vector2(0.278, crownHeight * 0.56), new THREE.Vector2(0.185, crownHeight * 0.83),
    new THREE.Vector2(0.095, crownHeight * 0.97), new THREE.Vector2(0.021, crownHeight),
    new THREE.Vector2(0, crownHeight),
  ], 32), textile);
  crown.position.set(0, 0.125, -0.014);
  crown.rotation.z = -0.08;
  crown.castShadow = true;
  actor.headGroup.add(crown);

  for (const [index, radius] of [0.326, 0.317, 0.279, 0.221, 0.145].entries()) {
    const fold = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.027 - index * 0.0025, 7, 32), index % 2 === 0 ? textile : shade);
    fold.rotation.set(Math.PI / 2 + (index % 2 === 0 ? 0.11 : -0.10), 0.04 * index, 0.18);
    fold.position.set(-0.009 - index * 0.004, 0.160 + index * crownHeight * 0.170, -0.016);
    fold.scale.set(1, 0.98, 0.66);
    actor.headGroup.add(fold);
  }

  const scarf = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.37, 2, 5), textile);
  const points = scarf.geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i);
    points.setXYZ(i, points.getX(i) * (0.84 + y) - y * 0.18, y, Math.sin(y * 12) * 0.03);
  }
  scarf.geometry.computeVertexNormals();
  scarf.position.set(-0.20, 0.002, -0.289);
  scarf.rotation.x = -0.19;
  actor.headGroup.add(scarf);

  if (details.shoulderWrap !== undefined) {
    const wrapMaterial = new THREE.MeshStandardMaterial({
      color: details.shoulderWrap, roughness: 0.97, side: THREE.DoubleSide,
    });
    const strap = new THREE.PlaneGeometry(1, 1, 3, 20);
    const points = strap.getAttribute('position');
    const uv = strap.getAttribute('uv');
    for (let i = 0; i < points.count; i++) {
      const along = uv.getY(i);
      const across = (uv.getX(i) - 0.5) * 0.112;
      const x = -0.176 + along * 0.353 + across * 0.7;
      const y = 1.208 - along * 0.502 + across * 0.72;
      const roundTop = Math.max(0, Math.abs(y - 0.88) - 0.18);
      const z = Math.sqrt(Math.max(0.011, 0.26 ** 2 - x * x - roundTop * roundTop)) + 0.012;
      points.setXYZ(i, x, y, z);
    }
    strap.computeVertexNormals();
    const panel = new THREE.Mesh(strap, wrapMaterial);
    panel.receiveShadow = true;
    actor.bodyGroup.add(panel);
  }

  const { cloak, cloakLength = 0.91 } = details;
  if (cloak === undefined) return;
  const material = new THREE.MeshStandardMaterial({color: cloak, vertexColors: true, roughness: 1, side: THREE.DoubleSide});
  const fabric = new THREE.PlaneGeometry(1, 1, 18, 13);
  const coordinates = fabric.getAttribute('position');
  const uv = fabric.getAttribute('uv');
  const colors: number[] = [];
  for (let i = 0; i < coordinates.count; i++) {
    const x = uv.getX(i), y = uv.getY(i);
    const edge = x <= 0.06 || x >= 0.94 || y <= 0.077;
    const tone = edge ? 1.28 : 0.85 + Math.sin(x * 49) * 0.105;
    colors.push(tone, tone * (edge ? 1.09 : 0.98), tone * (edge ? 0.86 : 0.97));
  }
  fabric.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mantle = new THREE.Mesh(fabric, material);
  mantle.castShadow = true;
  mantle.receiveShadow = true;
  mantle.frustumCulled = false;
  actor.bodyGroup.add(mantle);

  const clasp = new THREE.Mesh(
    new THREE.SphereGeometry(0.041, 10, 8),
    new THREE.MeshStandardMaterial({color: 0xb08a51, metalness: 0.28, roughness: 0.54}),
  );
  clasp.position.set(-0.18, 1.139, 0.176);
  actor.bodyGroup.add(clasp);
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), material.clone());
  shoulder.material.vertexColors = false;
  shoulder.scale.set(0.141, 0.054, 0.176);
  shoulder.rotation.z = -0.25;
  shoulder.position.set(-0.187, 1.158, -0.01);
  actor.bodyGroup.add(shoulder);

  const animate = (time: number, movement: number) => {
    const strength = 0.022 + movement * 0.037;
    for (let i = 0; i < coordinates.count; i++) {
      const cross = uv.getX(i) * 2 - 1;
      const drop = 1 - uv.getY(i);
      const billow = (Math.sin(cross * 7.5 + time * 5.0 - drop * 3.8) * strength + movement * 0.13) * drop ** 1.4;
      coordinates.setXYZ(i,
        cross * (0.238 + drop * 0.09) - 0.045 + Math.sin(time * 3.0 - drop * 2.7) * strength * drop,
        1.173 - drop * cloakLength - cross * 0.046,
        -0.079 - drop * 0.27 - (1 - cross * cross) * 0.065 - billow - Math.sin(cross * 15) * 0.025 * drop,
      );
    }
    coordinates.needsUpdate = true;
    fabric.computeVertexNormals();
  };
  animate(0, 0);
  return animate;
}
