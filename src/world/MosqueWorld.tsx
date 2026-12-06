import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Box, Cyl, Hull, InkLines, blotches, canvasTex, noiseTex, rng } from '../shared/Toon3D';
import { ACTS, CUES, DUA_BEATS, FPS } from '../timeline';

export interface MoodPalette {
	floor: string;
	mat: string;
	matBorder: string;
	upperWall: string;
	wainscot: string;
	column: string;
	windowTop: string;
	windowBottom: string;
	windowStars: number;
	keyColor: string;
	keyIntensity: number;
	hemiSky: string;
	hemiGround: string;
	hemiIntensity: number;
	lampIntensity: number;
	fogColor: string;
	skyBg: string;
	castTint: string;
}

export const PALETTES: Record<'act1' | 'act2' | 'act3A' | 'act3B' | 'act4', MoodPalette> = {
	act1: {
		floor: '#158f82',
		mat: '#d81e2c',
		matBorder: '#e8c448',
		upperWall: '#0b7a5c',
		wainscot: '#e6d8a2',
		column: '#efe8d8',
		windowTop: '#fff7d8',
		windowBottom: '#ffe9aa',
		windowStars: 0,
		keyColor: '#fff2d6',
		keyIntensity: 2.3,
		hemiSky: '#d8fff4',
		hemiGround: '#0d5e54',
		hemiIntensity: 1.05,
		lampIntensity: 1.2,
		fogColor: '#0e6955',
		skyBg: '#0b7a5c',
		castTint: '1.03 0 0 0 0.01  0 1.01 0 0 0.01  0 0 0.94 0 0  0 0 0 1 0',
	},
	act2: {
		floor: '#e66e22',
		mat: '#1d5ec9',
		matBorder: '#eef2f9',
		upperWall: '#0f6db8',
		wainscot: '#ead9b8',
		column: '#f2ede4',
		windowTop: '#e7f2ff',
		windowBottom: '#d4e9ff',
		windowStars: 0,
		keyColor: '#f2f7ff',
		keyIntensity: 2.55,
		hemiSky: '#e8f4ff',
		hemiGround: '#c95c1a',
		hemiIntensity: 1.0,
		lampIntensity: 0.6,
		fogColor: '#1265a8',
		skyBg: '#0f6db8',
		castTint: '0.98 0 0 0 0  0 1.0 0 0 0  0 0 1.05 0 0.01  0 0 0 1 0',
	},
	act3A: {
		floor: '#161f7d',
		mat: '#1a68aa',
		matBorder: '#ebd05a',
		upperWall: '#0a1268',
		wainscot: '#e4c44e',
		column: '#8a86b5',
		windowTop: '#080e4a',
		windowBottom: '#1c2a96',
		windowStars: 0.9,
		keyColor: '#ffd884',
		keyIntensity: 1.15,
		hemiSky: '#3b48c4',
		hemiGround: '#1a1a5e',
		hemiIntensity: 0.68,
		lampIntensity: 4.5,
		fogColor: '#0a125c',
		skyBg: '#081058',
		castTint: '0.96 0 0 0 0.02  0 0.95 0 0 0.01  0 0 1.08 0 0.02  0 0 0 1 0',
	},
	act3B: {
		floor: '#461075',
		mat: '#d61e7c',
		matBorder: '#f0ca63',
		upperWall: '#4a0b7a',
		wainscot: '#e3ba4a',
		column: '#a876c4',
		windowTop: '#240850',
		windowBottom: '#b81d9c',
		windowStars: 1.0,
		keyColor: '#ffe0a8',
		keyIntensity: 1.35,
		hemiSky: '#a84ad8',
		hemiGround: '#320a54',
		hemiIntensity: 0.78,
		lampIntensity: 4.8,
		fogColor: '#3a0a64',
		skyBg: '#3a0a64',
		castTint: '1.04 0 0 0 0.02  0 0.92 0 0 0  0 0 1.05 0 0.02  0 0 0 1 0',
	},
	act4: {
		floor: '#86357a',
		mat: '#0e8f64',
		matBorder: '#eed066',
		upperWall: '#f4dfd0',
		wainscot: '#edd0b6',
		column: '#f5eae0',
		windowTop: '#ffb46e',
		windowBottom: '#fff0c8',
		windowStars: 0,
		keyColor: '#ffe6bd',
		keyIntensity: 2.35,
		hemiSky: '#fff0d8',
		hemiGround: '#7d3470',
		hemiIntensity: 1.05,
		lampIntensity: 2.8,
		fogColor: '#d9b5a8',
		skyBg: '#f4dfd0',
		castTint: '1.05 0 0 0 0.02  0 1.0 0 0 0.01  0 0 0.92 0 0  0 0 0 1 0',
	},
};

const lerpColorHex = (a: string, b: string, u: number) => {
	const c1 = new THREE.Color(a);
	const c2 = new THREE.Color(b);
	c1.lerp(c2, Math.max(0, Math.min(1, u)));
	return `#${c1.getHexString()}`;
};

const lerpNum = (a: number, b: number, u: number) => a + (b - a) * Math.max(0, Math.min(1, u));

export const getMoodAtTime = (t: number): MoodPalette => {
	if (t < ACTS.act2.start) return PALETTES.act1;
	if (t < ACTS.act3A.start) return PALETTES.act2;
	if (t < CUES.morphStart) return PALETTES.act3A;
	if (t < ACTS.act4.start) {
		const rawU = (t - CUES.morphStart) / CUES.morphDuration;
		const u = rawU <= 0 ? 0 : rawU >= 1 ? 1 : rawU * rawU * (3 - 2 * rawU);
		const A = PALETTES.act3A;
		const B = PALETTES.act3B;
		return {
			floor: lerpColorHex(A.floor, B.floor, u),
			mat: lerpColorHex(A.mat, B.mat, u),
			matBorder: lerpColorHex(A.matBorder, B.matBorder, u),
			upperWall: lerpColorHex(A.upperWall, B.upperWall, u),
			wainscot: lerpColorHex(A.wainscot, B.wainscot, u),
			column: lerpColorHex(A.column, B.column, u),
			windowTop: lerpColorHex(A.windowTop, B.windowTop, u),
			windowBottom: lerpColorHex(A.windowBottom, B.windowBottom, u),
			windowStars: lerpNum(A.windowStars, B.windowStars, u),
			keyColor: lerpColorHex(A.keyColor, B.keyColor, u),
			keyIntensity: lerpNum(A.keyIntensity, B.keyIntensity, u),
			hemiSky: lerpColorHex(A.hemiSky, B.hemiSky, u),
			hemiGround: lerpColorHex(A.hemiGround, B.hemiGround, u),
			hemiIntensity: lerpNum(A.hemiIntensity, B.hemiIntensity, u),
			lampIntensity: lerpNum(A.lampIntensity, B.lampIntensity, u),
			fogColor: lerpColorHex(A.fogColor, B.fogColor, u),
			skyBg: lerpColorHex(A.skyBg, B.skyBg, u),
			castTint: u > 0.5 ? B.castTint : A.castTint,
		};
	}
	return PALETTES.act4;
};

const easeOutBack = (x: number) => {
	const t = Math.max(0, Math.min(1, x));
	const c1 = 1.70158;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Arched Islamic Window with 3D Inked Frame, 4x6 Muntin Lattice & Shader Sky */
const ArchedWindow: React.FC<{
	p: [number, number, number];
	topColor: string;
	bottomColor: string;
	stars: number;
	t: number;
}> = ({ p, topColor, bottomColor, stars, t }) => {
	const w = 1.55;
	const rectH = 1.85;
	const archR = w / 2;

	const frameGeo = useMemo(() => {
		const outer = new THREE.Shape();
		const ow = w / 2 + 0.11;
		outer.moveTo(-ow, 0);
		outer.lineTo(ow, 0);
		outer.lineTo(ow, rectH);
		outer.absarc(0, rectH, ow, 0, Math.PI, false);
		outer.lineTo(-ow, 0);

		const hole = new THREE.Path();
		const iw = w / 2;
		hole.moveTo(-iw, 0.08);
		hole.lineTo(iw, 0.08);
		hole.lineTo(iw, rectH);
		hole.absarc(0, rectH, iw, 0, Math.PI, false);
		hole.lineTo(-iw, 0.08);
		outer.holes.push(hole);

		return new THREE.ExtrudeGeometry(outer, { depth: 0.14, bevelEnabled: false, curveSegments: 20 });
	}, []);

	const glassGeo = useMemo(() => {
		const sh = new THREE.Shape();
		sh.moveTo(-w / 2, 0.06);
		sh.lineTo(w / 2, 0.06);
		sh.lineTo(w / 2, rectH);
		sh.absarc(0, rectH, archR, 0, Math.PI, false);
		sh.closePath();
		return new THREE.ShapeGeometry(sh, 20);
	}, []);

	const skyMat = useMemo(
		() =>
			new THREE.ShaderMaterial({
				uniforms: {
					uTop: { value: new THREE.Color(topColor) },
					uBot: { value: new THREE.Color(bottomColor) },
					uStars: { value: stars },
					uTime: { value: t },
				},
				vertexShader: `
					varying vec2 vUv;
					void main() {
						vUv = uv;
						gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
					}
				`,
				fragmentShader: `
					uniform vec3 uTop;
					uniform vec3 uBot;
					uniform float uStars;
					uniform float uTime;
					varying vec2 vUv;
					float hash(vec2 p) {
						return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
					}
					void main() {
						float gy = clamp((vUv.y + 0.05) / 2.7, 0.0, 1.0);
						vec3 col = mix(uBot, uTop, gy);
						if (uStars > 0.01) {
							vec2 grid = vUv * vec2(12.0, 18.0) + vec2(uTime * 0.14, -uTime * 0.22);
							vec2 id = floor(grid);
							vec2 f = fract(grid) - 0.5;
							float h = hash(id);
							if (h > 0.86) {
								float d = length(f);
								float twinkle = 0.55 + 0.45 * sin(uTime * 3.0 + h * 40.0);
								float dotS = smoothstep(0.16, 0.02, d) * twinkle * uStars;
								col += vec3(1.0, 0.94, 0.85) * dotS;
							}
						}
						gl_FragColor = vec4(col, 1.0);
					}
				`,
			}),
		[]
	);

	skyMat.uniforms.uTop.value.set(topColor);
	skyMat.uniforms.uBot.value.set(bottomColor);
	skyMat.uniforms.uStars.value = stars;
	skyMat.uniforms.uTime.value = t;

	return (
		<group position={p}>
			{/* Glowing Window Sky Pane */}
			<mesh geometry={glassGeo} position={[0, 0, 0.03]} material={skyMat} />

			{/* 3D Extruded Arch Trim Frame with Ink Outlines */}
			<mesh geometry={frameGeo} position={[0, 0, 0.02]} castShadow receiveShadow>
				<meshStandardMaterial color="#f2e6b8" roughness={0.9} />
			</mesh>
			<group position={[0, 0, 0.02]}>
				<InkLines geometry={frameGeo} width={2.8} crease={30} />
			</group>

			{/* Lattice Muntin Grid (vertical + horizontal crisp ink bars) */}
			{[-0.38, 0, 0.38].map((vx) => (
				<Box
					key={`v${vx}`}
					s={[0.045, rectH + archR * Math.sqrt(Math.max(0.1, 1 - Math.pow(vx / archR, 2))) - 0.08, 0.05]}
					p={[vx, (rectH + archR * Math.sqrt(Math.max(0.1, 1 - Math.pow(vx / archR, 2)))) / 2 + 0.02, 0.06]}
					color="#1b1822"
					ink={false}
					shadow={false}
				/>
			))}
			{[0.45, 0.9, 1.35, 1.8, 2.22].map((hy, i) => {
				const barW = hy <= rectH ? w : 2 * Math.sqrt(Math.max(0.05, archR * archR - Math.pow(hy - rectH, 2)));
				return <Box key={`h${i}`} s={[barW, 0.045, 0.05]} p={[0, hy, 0.06]} color="#1b1822" ink={false} shadow={false} />;
			})}
		</group>
	);
};

/** Volumetric Golden Light Shaft + Drifting Sparkles */
const DivineLightBeam: React.FC<{ x: number; z: number; intensity: number; t: number; glowTex: THREE.Texture }> = ({
	x,
	z,
	intensity,
	t,
	glowTex,
}) => {
	const innerMat = useMemo(
		() =>
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
				side: THREE.DoubleSide,
				uniforms: {
					uIntensity: { value: intensity },
					uColorCore: { value: new THREE.Color('#fffbe0') },
					uColorEdge: { value: new THREE.Color('#ffd358') },
				},
				vertexShader: `
					varying vec2 vUv;
					varying vec3 vNormalV;
					varying vec3 vViewDir;
					void main() {
						vUv = uv;
						vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
						vNormalV = normalize(normalMatrix * normal);
						vViewDir = normalize(-mvPos.xyz);
						gl_Position = projectionMatrix * mvPos;
					}
				`,
				fragmentShader: `
					uniform float uIntensity;
					uniform vec3 uColorCore;
					uniform vec3 uColorEdge;
					varying vec2 vUv;
					varying vec3 vNormalV;
					varying vec3 vViewDir;
					void main() {
						float rim = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 1.75);
						float vFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
						float hotspot = smoothstep(0.32, 0.0, vUv.y) * 0.45;
						vec3 col = mix(uColorEdge, uColorCore, rim);
						float alpha = (rim * 0.62 + hotspot * rim) * vFade * uIntensity;
						gl_FragColor = vec4(col, alpha);
					}
				`,
			}),
		[]
	);

	innerMat.uniforms.uIntensity.value = intensity;

	const motes = useMemo(() => {
		const r = rng(404);
		return Array.from({ length: 28 }, (_, i) => ({
			angle: r() * Math.PI * 2,
			rad: 0.08 + r() * 0.55,
			y0: r() * 4.5,
			speed: 0.25 + r() * 0.35,
			size: 0.07 + r() * 0.08,
			phase: i * 0.7,
		}));
	}, []);

	if (intensity <= 0.01) return null;

	return (
		<group position={[x, 0, z]}>
			{/* Outer soft pillar */}
			<mesh position={[0, 3.3, 0]} material={innerMat}>
				<cylinderGeometry args={[0.42, 0.72, 6.6, 28, 1, true]} />
			</mesh>
			{/* Bright inner core pillar */}
			<mesh position={[0, 3.3, 0]} material={innerMat}>
				<cylinderGeometry args={[0.2, 0.36, 6.6, 24, 1, true]} />
			</mesh>
			{/* Ground contact glow disc on mat */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
				<planeGeometry args={[2.1, 2.1]} />
				<meshBasicMaterial
					map={glowTex}
					color="#ffe694"
					transparent
					opacity={Math.min(0.9, intensity * 0.75)}
					blending={THREE.AdditiveBlending}
					depthWrite={false}
				/>
			</mesh>
			{/* Drifting upward luminous dust motes */}
			{motes.map((m, i) => {
				const y = ((m.y0 + t * m.speed) % 4.6) + 0.2;
				const mx = Math.cos(m.angle + t * 0.4) * m.rad;
				const mz = Math.sin(m.angle + t * 0.4) * m.rad;
				const fade = Math.sin((y / 4.8) * Math.PI);
				return (
					<sprite key={i} position={[mx, y, mz]} scale={[m.size, m.size, 1]}>
						<spriteMaterial
							map={glowTex}
							color="#fff7c4"
							transparent
							opacity={fade * intensity * 0.85}
							blending={THREE.AdditiveBlending}
							depthWrite={false}
						/>
					</sprite>
				);
			})}
		</group>
	);
};

/** 8 Translucent Ink-Outlined Symbolic Orbs rising during Dua */
const RisingDuaOrbs: React.FC<{ t: number; morphU: number }> = ({ t, morphU }) => {
	const orbs = useMemo(() => {
		const configs = [
			{ x: -1.4, z: -1.8, r: 0.22, speed: 0.28, targetY: 3.1 },
			{ x: 1.5, z: -2.2, r: 0.32, speed: 0.24, targetY: 3.4 },
			{ x: -0.65, z: -0.8, r: 0.18, speed: 0.31, targetY: 3.7 },
			{ x: 0.85, z: -1.4, r: 0.36, speed: 0.22, targetY: 2.9 },
			{ x: -1.85, z: -2.6, r: 0.29, speed: 0.26, targetY: 3.9 },
			{ x: 1.95, z: -1.0, r: 0.16, speed: 0.33, targetY: 3.5 },
			{ x: -0.15, z: -2.4, r: 0.4, speed: 0.2, targetY: 4.1 },
			{ x: 0.5, z: -0.5, r: 0.25, speed: 0.27, targetY: 3.3 },
		];
		return DUA_BEATS.map((spawnT, i) => ({ spawnT, ...configs[i % configs.length] }));
	}, []);

	const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 24, 18), []);

	if (t < DUA_BEATS[0] || t >= ACTS.act4.start) return null;

	const colA = new THREE.Color('#3b48c8');
	const colB = new THREE.Color('#8442cc');
	const orbColor = `#${colA.lerp(colB, morphU).getHexString()}`;

	return (
		<group>
			{orbs.map((o, i) => {
				if (t < o.spawnT) return null;
				const age = t - o.spawnT;
				const pop = easeOutBack(age / 0.45);
				const riseY = 0.55 + Math.min(o.targetY, age * o.speed) + Math.sin(t * 1.4 + i) * 0.12;
				const driftX = o.x + Math.sin(t * 0.6 + i * 1.7) * 0.14;
				const s = o.r * pop;
				return (
					<group key={i} position={[driftX, riseY, o.z]} scale={[s, s, s]}>
						<mesh geometry={sphereGeo}>
							<meshStandardMaterial
								color={orbColor}
								emissive="#5438a8"
								emissiveIntensity={0.35}
								transparent
								opacity={0.72}
								roughness={0.35}
							/>
						</mesh>
						<Hull geometry={sphereGeo} t={1.06} />
					</group>
				);
			})}
		</group>
	);
};

export const MosqueWorld: React.FC<{ frame: number }> = ({ frame }) => {
	const t = frame / FPS;
	const mood = getMoodAtTime(t);
	const morphU =
		t < CUES.morphStart
			? 0
			: Math.min(1, (t - CUES.morphStart) / CUES.morphDuration);

	const tex = useMemo(() => {
		// Neutral grayscale painted checkerboard so material.color smoothly tints any Act palette
		const floorChecker = canvasTex(
			512,
			512,
			(g, r) => {
				for (let y = 0; y < 4; y++) {
					for (let x = 0; x < 4; x++) {
						const light = (x + y) % 2 === 0;
						g.fillStyle = light ? '#f2f2f2' : '#c6c6c6';
						g.fillRect(x * 128, y * 128, 128, 128);
					}
				}
				blotches(g, r, 512, 512, ['#ffffff', '#a0a0a0', '#dcdcdc'], 70, 8, 34, 0.14);
				g.strokeStyle = '#383838';
				g.lineWidth = 4;
				for (let i = 0; i <= 4; i++) {
					g.beginPath();
					g.moveTo(i * 128, 0);
					g.lineTo(i * 128, 512);
					g.stroke();
					g.beginPath();
					g.moveTo(0, i * 128);
					g.lineTo(512, i * 128);
					g.stroke();
				}
			},
			11,
			[6, 6]
		);

		const wallGrain = noiseTex('#f4f4f4', ['#ffffff', '#dedede', '#ececec'], 22, [3, 2], 180, 12, 55, 0.18);

		const matFabric = canvasTex(
			512,
			256,
			(g, r) => {
				g.fillStyle = '#ececec';
				g.fillRect(0, 0, 512, 256);
				blotches(g, r, 512, 256, ['#ffffff', '#d4d4d4'], 90, 6, 26, 0.16);
				g.strokeStyle = 'rgba(255,255,255,0.55)';
				g.lineWidth = 4;
				g.strokeRect(20, 18, 472, 220);
				g.strokeStyle = 'rgba(20,20,20,0.35)';
				g.lineWidth = 3;
				g.strokeRect(32, 28, 448, 200);
			},
			33,
			[1, 1]
		);

		const glowSprite = canvasTex(
			128,
			128,
			(g) => {
				const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
				gr.addColorStop(0, 'rgba(255,255,255,1)');
				gr.addColorStop(0.35, 'rgba(255,245,200,0.55)');
				gr.addColorStop(1, 'rgba(255,230,150,0)');
				g.fillStyle = gr;
				g.fillRect(0, 0, 128, 128);
			},
			44
		);

		const clockFace = canvasTex(
			512,
			512,
			(g) => {
				g.fillStyle = '#fcfaf4';
				g.beginPath();
				g.arc(256, 256, 250, 0, Math.PI * 2);
				g.fill();
				g.strokeStyle = '#181420';
				g.lineWidth = 10;
				g.stroke();

				g.fillStyle = '#181420';
				g.font = 'bold 42px sans-serif';
				g.textAlign = 'center';
				g.textBaseline = 'middle';
				for (let n = 1; n <= 12; n++) {
					const ang = (n / 12) * Math.PI * 2 - Math.PI / 2;
					const rx = 256 + Math.cos(ang) * 188;
					const ry = 256 + Math.sin(ang) * 188;
					g.fillText(String(n), rx, ry);
				}
				for (let k = 0; k < 60; k++) {
					const ang = (k / 60) * Math.PI * 2;
					const r1 = k % 5 === 0 ? 222 : 232;
					const r2 = 240;
					g.strokeStyle = '#181420';
					g.lineWidth = k % 5 === 0 ? 5 : 2;
					g.beginPath();
					g.moveTo(256 + Math.cos(ang) * r1, 256 + Math.sin(ang) * r1);
					g.lineTo(256 + Math.cos(ang) * r2, 256 + Math.sin(ang) * r2);
					g.stroke();
				}
			},
			55
		);

		return { floorChecker, wallGrain, matFabric, glowSprite, clockFace };
	}, []);

	const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 24, 18), []);
	const clockDiscGeo = useMemo(() => new THREE.CircleGeometry(0.76, 36), []);
	const clockRimGeo = useMemo(() => new THREE.TorusGeometry(0.79, 0.075, 14, 40), []);

	// Beam strength: Act 1B soft golden pillar; Act 3A & 3B blazing spiritual pillar
	const beamIntensity =
		t >= CUES.dudukReveal && t < ACTS.act2.start
			? Math.min(1, (t - CUES.dudukReveal) / 0.6) * 0.68
			: t >= ACTS.act3A.start && t < ACTS.act4.start
				? 0.92
				: 0;

	// Act 1A Red Cross ("bukan cuma...")
	const showRedX = t >= CUES.negation1 && t < CUES.dudukReveal - 0.15;
	const redXPop =
		t < CUES.negation2
			? easeOutBack((t - CUES.negation1) / 0.25)
			: 0.92 + 0.18 * easeOutBack((t - CUES.negation2) / 0.22);

	// Act 2 Rushed Stopwatch Badge
	const showTimer = t >= CUES.rushedUp - 0.1 && t < CUES.realize;
	const timerPop = easeOutBack((t - (CUES.rushedUp - 0.1)) / 0.22);

	// Act 4 Golden Orb Transfer & Spinning Clock
	const inAct4 = t >= ACTS.act4.start;
	const orbPassU =
		t < CUES.passOrbStart
			? 0
			: t > CUES.passOrbEnd
				? 1
				: (t - CUES.passOrbStart) / (CUES.passOrbEnd - CUES.passOrbStart);
	const smoothOrbU = orbPassU * orbPassU * (3 - 2 * orbPassU);
	const orbX = -0.26 + smoothOrbU * 0.52;
	const orbY = 1.22 + Math.sin(smoothOrbU * Math.PI) * 0.14;

	const clockProgress =
		t < CUES.clockSpinStart
			? 0
			: Math.min(1, (t - CUES.clockSpinStart) / (CUES.clockSpinEnd - CUES.clockSpinStart));
	const smoothClock = clockProgress * clockProgress * (3 - 2 * clockProgress);
	const minuteAngle = -smoothClock * Math.PI * 2 * 4.5; // spins 4.5 hours forward
	const hourAngle = minuteAngle / 12;

	return (
		<group>
			{/* Atmospheric Fog & Stylized Lighting */}
			<fog attach="fog" args={[mood.fogColor, 9, 28]} />
			<hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity]} />
			<directionalLight
				position={[-4.5, 7.5, 5.5]}
				intensity={mood.keyIntensity}
				color={mood.keyColor}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-7}
				shadow-camera-right={7}
				shadow-camera-top={7}
				shadow-camera-bottom={-7}
				shadow-bias={-0.0005}
			/>

			{/* Painted Checkerboard Floor */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
				<planeGeometry args={[24, 24]} />
				<meshStandardMaterial color={mood.floor} map={tex.floorChecker} roughness={0.92} />
			</mesh>

			{/* 3 Parallel Woven 3D Prayer Mats (Foreground, Hero Midground, Background) */}
			{[-2.25, 0.0, 2.2].map((mz, idx) => (
				<group key={idx} position={[0, 0, mz]}>
					{/* Outer border */}
					<Box s={[3.75, 0.045, 1.48]} p={[0, 0.0225, 0]} color={mood.matBorder} />
					{/* Inner woven mat */}
					<Box s={[3.45, 0.055, 1.24]} p={[0, 0.028, 0]} color={mood.mat} map={tex.matFabric} ink={false} />
				</group>
			))}

			{/* Back Wall: Upper Wall + Wainscot + Inked Molding Rail */}
			<Box s={[16, 5.8, 0.25]} p={[0, 4.6, -4.25]} color={mood.upperWall} map={tex.wallGrain} ink={false} shadow={false} />
			<Box s={[16, 1.72, 0.26]} p={[0, 0.86, -4.23]} color={mood.wainscot} map={tex.wallGrain} ink={false} />
			<Box s={[16, 0.11, 0.34]} p={[0, 1.72, -4.16]} color="#e8cf72" />

			{/* Side Walls for Parallax Containment */}
			<Box s={[0.25, 7.6, 16]} p={[-5.6, 3.8, 0]} color={mood.upperWall} map={tex.wallGrain} ink={false} shadow={false} />
			<Box s={[0.26, 1.72, 16]} p={[-5.55, 0.86, 0]} color={mood.wainscot} map={tex.wallGrain} ink={false} />
			<Box s={[0.25, 7.6, 16]} p={[5.6, 3.8, 0]} color={mood.upperWall} map={tex.wallGrain} ink={false} shadow={false} />
			<Box s={[0.26, 1.72, 16]} p={[5.55, 0.86, 0]} color={mood.wainscot} map={tex.wallGrain} ink={false} />

			{/* Two Symmetrical Arched Islamic Windows */}
			<ArchedWindow
				p={[-1.95, 1.85, -4.08]}
				topColor={mood.windowTop}
				bottomColor={mood.windowBottom}
				stars={mood.windowStars}
				t={t}
			/>
			<ArchedWindow
				p={[1.95, 1.85, -4.08]}
				topColor={mood.windowTop}
				bottomColor={mood.windowBottom}
				stars={mood.windowStars}
				t={t}
			/>

			{/* Two Stepped Cylindrical Mosque Columns */}
			{[-3.65, 3.65].map((cx, i) => (
				<group key={i} position={[cx, 0, -2.5]}>
					<Box s={[0.92, 0.22, 0.92]} p={[0, 0.11, 0]} color="#4d90c9" />
					<Box s={[0.74, 0.16, 0.74]} p={[0, 0.3, 0]} color={mood.column} />
					<Cyl p={[0, 2.75, 0]} rt={0.28} rb={0.31} h={4.75} color={mood.column} seg={18} />
					<Box s={[0.82, 0.22, 0.82]} p={[0, 5.2, 0]} color={mood.column} />
				</group>
			))}

			{/* Three Hanging Pendant Lamps */}
			{[-2.05, 0, 2.05].map((lx, i) => (
				<group key={i} position={[lx, 0, -2.85]}>
					<Box s={[0.04, 2.8, 0.04]} p={[0, 5.35, 0]} color="#191620" ink={false} shadow={false} />
					<group position={[0, 3.85, 0]} scale={[0.24, 0.24, 0.24]}>
						<mesh geometry={sphereGeo}>
							<meshStandardMaterial
								color="#fff4c4"
								emissive="#ffcf66"
								emissiveIntensity={1.6}
								roughness={0.4}
							/>
						</mesh>
						<Hull geometry={sphereGeo} t={1.08} />
					</group>
					<sprite position={[0, 3.85, 0.1]} scale={[1.35, 1.35, 1]}>
						<spriteMaterial
							map={tex.glowSprite}
							color="#ffd870"
							transparent
							opacity={Math.min(0.85, mood.lampIntensity * 0.18)}
							blending={THREE.AdditiveBlending}
							depthWrite={false}
						/>
					</sprite>
					{mood.lampIntensity > 1.5 ? (
						<pointLight position={[0, 3.55, 0.2]} intensity={mood.lampIntensity} distance={7.5} decay={1.6} color="#ffcf66" />
					) : null}
				</group>
			))}

			{/* Volumetric Golden Light Shaft (Act 1B & Act 3A-3B) */}
			<DivineLightBeam x={0.28} z={0.0} intensity={beamIntensity} t={t} glowTex={tex.glowSprite} />

			{/* Act 1A Symbolic Crimson Red Cross (✕) */}
			{showRedX ? (
				<group position={[0.62, 2.02, 0.15]} scale={[redXPop * 0.66, redXPop * 0.66, redXPop * 0.66]}>
					<Box s={[0.92, 0.2, 0.14]} p={[0, 0, 0]} r={[0, 0, Math.PI / 4]} color="#e02424" />
					<Box s={[0.92, 0.2, 0.14]} p={[0, 0, 0.01]} r={[0, 0, -Math.PI / 4]} color="#e02424" />
				</group>
			) : null}

			{/* Act 2 Symbolic Rushed 1-Second Stopwatch Badge */}
			{showTimer ? (
				<group position={[0, 1.98, 0.08]} rotation={[0, -0.35, 0]} scale={[timerPop * 0.34, timerPop * 0.34, timerPop * 0.34]}>
					<mesh geometry={clockDiscGeo}>
						<meshStandardMaterial color="#fcfaf4" roughness={0.75} />
					</mesh>
					<mesh geometry={clockRimGeo}>
						<meshStandardMaterial color="#e03228" roughness={0.6} />
					</mesh>
					<Hull geometry={clockRimGeo} t={1.06} />
					<Box s={[0.24, 0.22, 0.12]} p={[0, 0.94, 0]} color="#e03228" />
					<group position={[0, 0, 0.05]} rotation={[0, 0, -t * 7.5]}>
						<Box s={[0.09, 0.54, 0.05]} p={[0, 0.22, 0]} color="#16121d" ink={false} shadow={false} />
					</group>
					<Box s={[0.14, 0.14, 0.08]} p={[0, 0, 0.06]} color="#e03228" ink={false} shadow={false} />
				</group>
			) : null}

			{/* Act 3A-3B: 8 Rising Translucent Symbolic Spheres */}
			<RisingDuaOrbs t={t} morphU={morphU} />

			{/* Act 4: Centered Red-Rimmed Analog Clock + Shared Golden Orb */}
			{inAct4 ? (
				<group>
					{/* Analog Clock on Center Back Wall */}
					<group position={[0, 2.25, -3.95]}>
						<mesh geometry={clockDiscGeo}>
							<meshStandardMaterial map={tex.clockFace} roughness={0.85} />
						</mesh>
						<mesh geometry={clockRimGeo}>
							<meshStandardMaterial color="#d82828" roughness={0.65} />
						</mesh>
						<Hull geometry={clockRimGeo} t={1.04} />
						{/* Hour Hand */}
						<group position={[0, 0, 0.04]} rotation={[0, 0, hourAngle]}>
							<Box s={[0.055, 0.38, 0.03]} p={[0, 0.16, 0]} color="#16121d" ink={false} shadow={false} />
						</group>
						{/* Minute Hand */}
						<group position={[0, 0, 0.06]} rotation={[0, 0, minuteAngle]}>
							<Box s={[0.04, 0.56, 0.03]} p={[0, 0.24, 0]} color="#d82828" ink={false} shadow={false} />
						</group>
						<Box s={[0.09, 0.09, 0.06]} p={[0, 0, 0.07]} color="#16121d" ink={false} shadow={false} />
					</group>

					{/* Passed Glowing Golden Orb between Left & Right Characters */}
					<group position={[orbX, orbY, 0.22]} scale={[0.145, 0.145, 0.145]}>
						<mesh geometry={sphereGeo}>
							<meshStandardMaterial
								color="#ffde68"
								emissive="#ffba24"
								emissiveIntensity={1.25}
								roughness={0.35}
							/>
						</mesh>
						<Hull geometry={sphereGeo} t={1.1} />
					</group>
					<sprite position={[orbX, orbY, 0.3]} scale={[0.85, 0.85, 1]}>
						<spriteMaterial
							map={tex.glowSprite}
							color="#ffe688"
							transparent
							opacity={0.78}
							blending={THREE.AdditiveBlending}
							depthWrite={false}
						/>
					</sprite>
					<pointLight position={[orbX, orbY, 0.5]} intensity={2.2} distance={3.5} decay={1.6} color="#ffd86a" />
				</group>
			) : null}
		</group>
	);
};
