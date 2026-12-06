import * as THREE from 'three';

/**
 * Creates a translucent slanted volumetric sunlight / moonlight shaft
 * with custom additive gradient fade + subtle drifting dust motes.
 */
export function createVolumetricShaft(opts = {}) {
  const width = opts.width ?? 2.4;
  const height = opts.height ?? 6.2;
  const color = new THREE.Color(opts.color ?? '#FFF3D6');
  const opacity = opts.opacity ?? 0.19;

  const group = new THREE.Group();

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: color },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        // Soft edge fade horizontally and gradual attenuation downward
        float horiz = sin(vUv.x * 3.14159265);
        horiz = pow(max(0.0, horiz), 1.6);
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float shimmer = 0.92 + 0.08 * sin(vUv.x * 12.0 + uTime * 0.9);
        float alpha = horiz * vert * uOpacity * shimmer;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const plane1 = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  const plane2 = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  plane2.rotation.y = Math.PI * 0.38;
  group.add(plane1, plane2);

  // Subtle floating dust motes inside the light shaft
  const moteCount = opts.motes ?? 36;
  const positions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * width * 0.85;
    positions[i * 3 + 1] = (Math.random() - 0.5) * height * 0.82;
    positions[i * 3 + 2] = (Math.random() - 0.5) * width * 0.6;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: opts.color ?? '#FFF6DC',
    size: 0.055,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  group.userData.update = (t) => {
    mat.uniforms.uTime.value = t;
    motes.position.y = Math.sin(t * 0.65) * 0.18;
    motes.rotation.y = t * 0.08;
  };
  group.userData.setOpacity = (val) => {
    mat.uniforms.uOpacity.value = val;
    moteMat.opacity = Math.min(0.8, val * 3.2);
  };
  group.userData.setColor = (hex) => {
    mat.uniforms.uColor.value.set(hex);
    moteMat.color.set(hex);
  };

  return group;
}

/**
 * Master Cinematic Lighting Controller implementing Warm-vs-Cool & Bi-Color presets.
 */
export class LightingRig {
  constructor(scene) {
    this.scene = scene;

    // Primary shadow-casting directional key light
    this.keyLight = new THREE.DirectionalLight(0xffe9c8, 3.0);
    this.keyLight.position.set(5.5, 8.5, 6.0);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 36;
    const d = 11;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0006;
    this.keyLight.shadow.normalBias = 0.03;

    // Cool/colored hemisphere bounce (ensures shadows are never muddy grey or dead black)
    this.hemiLight = new THREE.HemisphereLight(0x9ec4ff, 0x3f4e74, 0.9);

    // Subtle rim light to carve 3D edges off dark backgrounds
    this.rimLight = new THREE.DirectionalLight(0xffd28a, 0.75);
    this.rimLight.position.set(-6, 5, -6);

    // Practical warm/colored point light (lamps, phone screen, doorway glow)
    this.practicalA = new THREE.PointLight(0xff9b38, 0, 11, 2);
    this.practicalB = new THREE.PointLight(0x38bdf8, 0, 9, 2);

    this.scene.add(this.keyLight, this.hemiLight, this.rimLight, this.practicalA, this.practicalB);
  }

  applyPreset(name, overrides = {}) {
    const presets = {
      goldenDay: {
        bg: 0x87b4eb,
        fogColor: 0xbfd4ee,
        fogDensity: 0.012,
        keyColor: 0xffe6bd,
        keyIntensity: 3.0,
        keyPos: [5.5, 8.5, 6.2],
        hemiSky: 0x9ec8ff,
        hemiGround: 0x45557a,
        hemiIntensity: 0.92,
        rimColor: 0xffd28e,
        rimIntensity: 0.65,
        rimPos: [-5.5, 5.2, -5.5],
        pA: [0xffaa44, 0, [0, 2, 0]],
        pB: [0x38bdf8, 0, [0, 2, 0]],
      },
      warmCafe: {
        bg: 0x261d19,
        fogColor: 0x2a1f1a,
        fogDensity: 0.02,
        keyColor: 0xffdda8,
        keyIntensity: 2.4,
        keyPos: [4.2, 7.2, 5.8],
        hemiSky: 0x7ba4d8,
        hemiGround: 0x5c3e2b,
        hemiIntensity: 0.85,
        rimColor: 0xffb259,
        rimIntensity: 0.95,
        rimPos: [-4, 4, -4],
        pA: [0xffb454, 3.2, [0, 3.1, 0.5]],
        pB: [0xff9933, 0, [0, 2, 0]],
      },
      nightClosedDoor: {
        bg: 0x0b1228,
        fogColor: 0x0d1632,
        fogDensity: 0.024,
        keyColor: 0x7cb0ff,
        keyIntensity: 1.15,
        keyPos: [-4.5, 7.2, 4.5],
        hemiSky: 0x263f82,
        hemiGround: 0x0e1429,
        hemiIntensity: 0.68,
        rimColor: 0x5d8ce0,
        rimIntensity: 0.55,
        rimPos: [-5, 4, -4],
        pA: [0xff9a36, 5.8, [1.55, 1.55, 0.55]],
        pB: [0x38bdf8, 0, [0, 1.2, 0.5]],
      },
      stressDesk: {
        bg: 0x0a1024,
        fogColor: 0x0c1328,
        fogDensity: 0.026,
        keyColor: 0x628ad6,
        keyIntensity: 0.9,
        keyPos: [-4.0, 6.5, 4.2],
        hemiSky: 0x213670,
        hemiGround: 0x0d1224,
        hemiIntensity: 0.62,
        rimColor: 0xffb25e,
        rimIntensity: 0.55,
        rimPos: [4, 4, -3],
        pA: [0xffa642, 6.2, [0.0, 2.75, 0.35]],
        pB: [0x4cc9ff, 2.2, [-0.55, 1.25, 0.65]],
      },
      sunriseBuild: {
        bg: 0xd99b72,
        fogColor: 0xe6b48c,
        fogDensity: 0.011,
        keyColor: 0xffd596,
        keyIntensity: 3.15,
        keyPos: [6.5, 6.2, 6.5],
        hemiSky: 0x9ab4e6,
        hemiGround: 0x5c473e,
        hemiIntensity: 0.92,
        rimColor: 0xffe4a8,
        rimIntensity: 0.95,
        rimPos: [-6, 4.5, -5],
        pA: [0xffb44c, 0, [0, 2, 0]],
        pB: [0x38bdf8, 0, [0, 2, 0]],
      },
      coldSplit: {
        bg: 0x151e34,
        fogColor: 0x18223a,
        fogDensity: 0.02,
        keyColor: 0x9cb8e2,
        keyIntensity: 1.55,
        keyPos: [-4.5, 7.0, 5.5],
        hemiSky: 0x45608e,
        hemiGround: 0x1e2538,
        hemiIntensity: 0.72,
        rimColor: 0x7aa4df,
        rimIntensity: 0.65,
        rimPos: [5, 4, -4],
        pA: [0xffa84c, 1.8, [1.8, 1.9, 0.2]],
        pB: [0x38bdf8, 3.8, [-0.35, 1.4, 0.85]],
      },
      goldenFinale: {
        bg: 0x3b4d7c,
        fogColor: 0x9b7f7c,
        fogDensity: 0.009,
        keyColor: 0xffcf88,
        keyIntensity: 3.1,
        keyPos: [7.0, 5.2, 6.5],
        hemiSky: 0x8ea4dc,
        hemiGround: 0x523b3b,
        hemiIntensity: 0.95,
        rimColor: 0xffe19c,
        rimIntensity: 1.15,
        rimPos: [-5.5, 4.8, -5.5],
        pA: [0xffab3e, 5.2, [1.5, 1.8, 1.2]],
        pB: [0xffc46b, 2.6, [-2.4, 1.7, 0.8]],
      },
    };

    const p = { ...(presets[name] || presets.goldenDay), ...overrides };
    this.scene.background = new THREE.Color(p.bg);
    this.scene.fog = new THREE.FogExp2(p.fogColor, p.fogDensity);

    this.keyLight.color.setHex(p.keyColor);
    this.keyLight.intensity = p.keyIntensity;
    this.keyLight.position.set(...p.keyPos);

    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;

    this.rimLight.color.setHex(p.rimColor);
    this.rimLight.intensity = p.rimIntensity;
    this.rimLight.position.set(...p.rimPos);

    this.practicalA.color.setHex(p.pA[0]);
    this.practicalA.intensity = p.pA[1];
    this.practicalA.position.set(...p.pA[2]);

    this.practicalB.color.setHex(p.pB[0]);
    this.practicalB.intensity = p.pB[1];
    this.practicalB.position.set(...p.pB[2]);
  }
}
