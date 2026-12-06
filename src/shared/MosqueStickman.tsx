import React from 'react';

/**
 * 2D Side-Profile Pill-Stickman Rig for Islamic Prayer Poses
 * Coordinate system: feet / mat contact plane at y = 0, facing +X (scale.x * facing).
 * Designed around ~315 base SVG units tall when standing (~1.8m world height via `h = ppm * 1.8`).
 */
export const INK = '#16111c';
const SKIN_LIGHT = '#fae2c0';
const SKIN_MID = '#f3cca0';
const SKIN_SHADE = '#d4a678';
const PECI_LIGHT = '#f6f6f9';
const PECI_MID = '#e4e5ec';
const PECI_SHADE = '#bfc2cf';
const LEG_FRONT = '#eee8de';
const LEG_BACK = '#beb7ad';
const SHOE_FILL = '#131118';

let stickUid = 0;
const useUid = (prefix: string) => React.useMemo(() => `${prefix}${stickUid++}`, []);

export const tone = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
		Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)))
	);
	return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

export type PoseName = 'BERDIRI' | 'BERDOA_DUDUK' | 'DUDUK_IFTIRASY' | 'SUJUD' | 'OPER_BOLA';
export type EyeState = 'normal' | 'wide' | 'closed';

export interface PoseParams {
	/** Root offset in base SVG units (mat ground y=0) */
	hipX: number;
	hipY: number;
	/** Torso tilt clockwise in degrees (0 = upright, 82 = horizontal sujud) */
	torsoDeg: number;
	/** Head extra tilt clockwise in degrees relative to torso top */
	headDeg: number;
	/** Knee position relative to root (x, y) */
	kneeX: number;
	kneeY: number;
	/** Ankle/Heel position relative to root (x, y) */
	ankleX: number;
	ankleY: number;
	/** Foot toe direction angle in deg */
	footDeg: number;
	/** Front arm elbow & hand relative to shoulder */
	elbowDX: number;
	elbowDY: number;
	handDX: number;
	handDY: number;
	/** Back arm hand relative to shoulder (for dua / reach) */
	backHandDX: number;
	backHandDY: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const lerpPose = (a: PoseParams, b: PoseParams, t: number): PoseParams => {
	const u = Math.max(0, Math.min(1, t));
	return {
		hipX: lerp(a.hipX, b.hipX, u),
		hipY: lerp(a.hipY, b.hipY, u),
		torsoDeg: lerp(a.torsoDeg, b.torsoDeg, u),
		headDeg: lerp(a.headDeg, b.headDeg, u),
		kneeX: lerp(a.kneeX, b.kneeX, u),
		kneeY: lerp(a.kneeY, b.kneeY, u),
		ankleX: lerp(a.ankleX, b.ankleX, u),
		ankleY: lerp(a.ankleY, b.ankleY, u),
		footDeg: lerp(a.footDeg, b.footDeg, u),
		elbowDX: lerp(a.elbowDX, b.elbowDX, u),
		elbowDY: lerp(a.elbowDY, b.elbowDY, u),
		handDX: lerp(a.handDX, b.handDX, u),
		handDY: lerp(a.handDY, b.handDY, u),
		backHandDX: lerp(a.backHandDX, b.backHandDX, u),
		backHandDY: lerp(a.backHandDY, b.backHandDY, u),
	};
};

export const POSES: Record<PoseName, PoseParams> = {
	BERDIRI: {
		hipX: 0,
		hipY: -124,
		torsoDeg: 0,
		headDeg: 0,
		kneeX: 3,
		kneeY: -62,
		ankleX: 0,
		ankleY: -7,
		footDeg: 0,
		elbowDX: 6,
		elbowDY: 36,
		handDX: 34,
		handDY: 26,
		backHandDX: 28,
		backHandDY: 24,
	},
	BERDOA_DUDUK: {
		hipX: -22,
		hipY: -44,
		torsoDeg: 4,
		headDeg: 6,
		kneeX: 38,
		kneeY: -10,
		ankleX: -48,
		ankleY: -8,
		footDeg: -82,
		elbowDX: 24,
		elbowDY: 26,
		handDX: 64,
		handDY: -4,
		backHandDX: 58,
		backHandDY: -10,
	},
	DUDUK_IFTIRASY: {
		hipX: -24,
		hipY: -46,
		torsoDeg: 5,
		headDeg: 11,
		kneeX: 40,
		kneeY: -10,
		ankleX: -50,
		ankleY: -8,
		footDeg: -85,
		elbowDX: 18,
		elbowDY: 30,
		handDX: 52,
		handDY: 48,
		backHandDX: 44,
		backHandDY: 46,
	},
	SUJUD: {
		hipX: -46,
		hipY: -78,
		torsoDeg: 84,
		headDeg: 22,
		kneeX: -46,
		kneeY: -11,
		ankleX: -120,
		ankleY: -9,
		footDeg: -88,
		elbowDX: 18,
		elbowDY: 34,
		handDX: 46,
		handDY: 48,
		backHandDX: 40,
		backHandDY: 48,
	},
	OPER_BOLA: {
		hipX: 0,
		hipY: -124,
		torsoDeg: 3,
		headDeg: 2,
		kneeX: 3,
		kneeY: -62,
		ankleX: 0,
		ankleY: -7,
		footDeg: 0,
		elbowDX: 34,
		elbowDY: 18,
		handDX: 86,
		handDY: 6,
		backHandDX: 26,
		backHandDY: 26,
	},
};

export interface StickmanProps {
	x: number;
	y: number;
	/** Standing pixel height (~ppm * 1.85) */
	h: number;
	tunicColor: string;
	pose: PoseParams;
	facing?: 1 | -1;
	eyes?: EyeState;
	bob?: number;
	opacity?: number;
	isGhost?: boolean;
	t?: number;
}

export const MosqueStickman: React.FC<StickmanProps> = ({
	x,
	y,
	h,
	tunicColor,
	pose,
	facing = 1,
	eyes = 'normal',
	bob = 0,
	opacity = 1,
	isGhost = false,
}) => {
	const id = useUid('ms');
	const s = h / 315;
	const p = pose;

	// Torso geometry in local torso frame (origin at hip pivot, growing upward to -120)
	const torsoH = 122;
	const torsoW = 46;
	const shoulderLocalX = 8;
	const shoulderLocalY = -92;
	const headLocalX = 2;
	const headLocalY = -torsoH - 34;

	// Convert shoulder to root space so limbs stay cleanly anchored
	const rad = (p.torsoDeg * Math.PI) / 180;
	const cosT = Math.cos(rad);
	const sinT = Math.sin(rad);
	const hipY = p.hipY + bob;
	const sx = p.hipX + shoulderLocalX * cosT - shoulderLocalY * sinT;
	const sy = hipY + shoulderLocalX * sinT + shoulderLocalY * cosT;

	const ex = sx + p.elbowDX;
	const ey = sy + p.elbowDY;
	const hx = sx + p.handDX;
	const hy = sy + p.handDY;
	const bhx = sx + p.backHandDX;
	const bhy = sy + p.backHandDY;

	// Shadow width widens when in Sujud / Duduk
	const isLow = p.hipY > -95;
	const shadowCx = isLow ? (p.hipX + p.kneeX) * 0.4 + 12 : 4;
	const shadowRx = isLow ? 92 : 46;

	return (
		<g transform={`translate(${x},${y}) scale(${s * facing},${s})`} opacity={opacity}>
			<defs>
				<radialGradient id={`${id}tun`} cx="0.32" cy="0.25" r="0.85">
					<stop offset="0" stopColor={tone(tunicColor, 1.32)} />
					<stop offset="0.58" stopColor={tunicColor} />
					<stop offset="1" stopColor={tone(tunicColor, 0.64)} />
				</radialGradient>
				<radialGradient id={`${id}head`} cx="0.35" cy="0.28" r="0.82">
					<stop offset="0" stopColor={SKIN_LIGHT} />
					<stop offset="0.6" stopColor={SKIN_MID} />
					<stop offset="1" stopColor={SKIN_SHADE} />
				</radialGradient>
				<radialGradient id={`${id}peci`} cx="0.32" cy="0.25" r="0.85">
					<stop offset="0" stopColor={PECI_LIGHT} />
					<stop offset="0.6" stopColor={PECI_MID} />
					<stop offset="1" stopColor={PECI_SHADE} />
				</radialGradient>
				{!isGhost ? (
					<radialGradient id={`${id}sh`}>
						<stop offset="0" stopColor="#120b1c" stopOpacity="0.38" />
						<stop offset="1" stopColor="#120b1c" stopOpacity="0" />
					</radialGradient>
				) : null}
			</defs>

			{/* Ground Contact Shadow */}
			{!isGhost ? <ellipse cx={shadowCx} cy={2} rx={shadowRx} ry={10} fill={`url(#${id}sh)`} /> : null}

			{/* Back Arm (subtle depth layer behind torso for dua / reach) */}
			<g>
				<path
					d={`M${sx + 6},${sy - 4} Q${(sx + bhx) / 2},${(sy + bhy) / 2 + 8} ${bhx},${bhy}`}
					stroke={INK}
					strokeWidth={18}
					strokeLinecap="round"
					fill="none"
				/>
				<path
					d={`M${sx + 6},${sy - 4} Q${(sx + bhx) / 2},${(sy + bhy) / 2 + 8} ${bhx},${bhy}`}
					stroke={tone(tunicColor, 0.78)}
					strokeWidth={10}
					strokeLinecap="round"
					fill="none"
				/>
				<circle cx={bhx} cy={bhy} r={9.5} fill={SHOE_FILL} stroke={INK} strokeWidth={2.5} />
			</g>

			{/* Far / Back Leg (shaded darker for 2D depth separation) */}
			<g transform="translate(6, -1)">
				<path
					d={`M${p.hipX},${hipY} L${p.kneeX},${p.kneeY} L${p.ankleX},${p.ankleY}`}
					stroke={INK}
					strokeWidth={22}
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
				<path
					d={`M${p.hipX},${hipY} L${p.kneeX},${p.kneeY} L${p.ankleX},${p.ankleY}`}
					stroke={LEG_BACK}
					strokeWidth={14}
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
				<g transform={`translate(${p.ankleX},${p.ankleY}) rotate(${p.footDeg})`}>
					<rect x={-7} y={-4} width={28} height={11} rx={5.5} fill={SHOE_FILL} stroke={INK} strokeWidth={2.5} />
				</g>
			</g>

			{/* Front Leg */}
			<g>
				<path
					d={`M${p.hipX},${hipY} L${p.kneeX},${p.kneeY} L${p.ankleX},${p.ankleY}`}
					stroke={INK}
					strokeWidth={23}
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
				<path
					d={`M${p.hipX},${hipY} L${p.kneeX},${p.kneeY} L${p.ankleX},${p.ankleY}`}
					stroke={LEG_FRONT}
					strokeWidth={15}
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
				<g transform={`translate(${p.ankleX},${p.ankleY}) rotate(${p.footDeg})`}>
					<rect x={-7} y={-4} width={29} height={11.5} rx={5.7} fill={SHOE_FILL} stroke={INK} strokeWidth={2.5} />
				</g>
			</g>

			{/* Pill Torso + Head Group */}
			<g transform={`translate(${p.hipX},${hipY}) rotate(${p.torsoDeg})`}>
				{/* Pill Tunic Body */}
				<rect
					x={-torsoW}
					y={-torsoH}
					width={torsoW * 2}
					height={torsoH + 14}
					rx={torsoW}
					fill={`url(#${id}tun)`}
					stroke={INK}
					strokeWidth={4.5}
				/>
				{/* Signature horizontal light pocket/waist accent line */}
				<line
					x1={-16}
					y1={-40}
					x2={24}
					y2={-40}
					stroke="#f4f2ec"
					strokeWidth={4}
					strokeLinecap="round"
					opacity={0.92}
				/>
				{/* Subtle inner rim highlight */}
				<path
					d={`M${torsoW - 8},${-torsoH + 22} C${torsoW - 4},${-torsoH / 2} ${torsoW - 8},-20 ${torsoW - 18},-4`}
					stroke={tone(tunicColor, 1.48)}
					strokeWidth={3.5}
					strokeLinecap="round"
					fill="none"
					opacity={0.48}
				/>

				{/* Head + Snug Low-Seated Peci */}
				<g transform={`translate(${headLocalX},${headLocalY}) rotate(${p.headDeg})`}>
					{/* Head sphere/oval */}
					<ellipse cx={0} cy={0} rx={42} ry={40} fill={`url(#${id}head)`} stroke={INK} strokeWidth={4.5} />

					{/* Peci seated low across top ~38% of skull */}
					<path
						d="M-38,-14 C-37,-38 -18,-47 4,-47 C24,-47 40,-37 40,-14 C16,-11 -16,-11 -38,-14 Z"
						fill={`url(#${id}peci)`}
						stroke={INK}
						strokeWidth={4.2}
						strokeLinejoin="round"
					/>
					<path
						d="M-34,-16 C-14,-13 14,-13 36,-16"
						stroke={PECI_SHADE}
						strokeWidth={2.2}
						fill="none"
						opacity={0.7}
					/>

					{/* Minimalist Side-Profile Face (+X facing) */}
					{eyes === 'closed' ? (
						<path d="M16,-3 Q23,2 29,-3" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />
					) : eyes === 'wide' ? (
						<g>
							<circle cx={23} cy={-3} r={8.5} fill="#ffffff" stroke={INK} strokeWidth={3} />
							<circle cx={24.5} cy={-3} r={4.2} fill={INK} />
						</g>
					) : (
						<circle cx={23} cy={-3} r={5.4} fill={INK} />
					)}

					{/* Straight calm mouth */}
					<line x1={14} y1={14} x2={34} y2={14} stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
				</g>
			</g>

			{/* Front Arm (drawn on top of torso so it stays attached and visible) */}
			<g>
				<path
					d={`M${sx},${sy} Q${ex},${ey} ${hx},${hy}`}
					stroke={INK}
					strokeWidth={19}
					strokeLinecap="round"
					fill="none"
				/>
				<path
					d={`M${sx},${sy} Q${ex},${ey} ${hx},${hy}`}
					stroke={tunicColor}
					strokeWidth={11}
					strokeLinecap="round"
					fill="none"
				/>
				<circle cx={hx} cy={hy} r={10.5} fill={SHOE_FILL} stroke={INK} strokeWidth={2.5} />
			</g>
		</g>
	);
};

export interface GhostStickmanProps {
	frame: number;
	motionIntensity: number;
	renderPropsAtFrame: (f: number) => Omit<StickmanProps, 'opacity' | 'isGhost'>;
}

/**
 * Renders 3 translucent onion-skin ghost copies trailing behind rapid character motion.
 */
export const GhostStickman: React.FC<GhostStickmanProps> = ({
	frame,
	motionIntensity,
	renderPropsAtFrame,
}) => {
	const mainProps = renderPropsAtFrame(frame);
	const m = Math.max(0, Math.min(1, motionIntensity));
	const offsets =
		m > 0.08
			? [
					{ df: 3.6, op: 0.1 * m },
					{ df: 2.2, op: 0.2 * m },
					{ df: 1.0, op: 0.34 * m },
			  ]
			: [];

	return (
		<g>
			{offsets.map(({ df, op }) => {
				const fSample = Math.max(0, frame - df);
				const p = renderPropsAtFrame(fSample);
				return <MosqueStickman key={df} {...p} opacity={op} isGhost />;
			})}
			<MosqueStickman {...mainProps} opacity={1} />
		</g>
	);
};
