import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Shell, flashAt } from '../shared/Shell';
import { clamp01, depth, easeOut, mixCam, projector, push, smoother, type Cam, type V } from '../shared/cam';
import { GhostStickman, POSES, lerpPose, type EyeState, type PoseParams } from '../shared/MosqueStickman';
import { Subtitles } from '../shared/Subtitles';
import { MosqueWorld, getMoodAtTime } from '../world/MosqueWorld';
import { ACTS, CUES, FPS, secToFrame } from '../timeline';

const HERO_POS: V = [0, 0.06, 0];
const LEFT_POS: V = [-0.68, 0.06, 0.15];
const RIGHT_POS: V = [0.68, 0.06, 0.15];

const CAM: Record<string, Cam> = {
	act1A_start: { pos: [-2.05, 1.85, 4.35], look: [0.35, 1.0, 0.0], fov: 38, roll: 0 },
	act1A_end: { pos: [-1.75, 1.72, 3.95], look: [0.38, 0.96, 0.0], fov: 38, roll: 0 },
	act1B_start: { pos: [-1.4, 1.38, 4.95], look: [0.22, 1.1, 0.0], fov: 38, roll: 0 },
	act1B_end: { pos: [-0.85, 1.3, 4.65], look: [0.18, 1.18, -0.2], fov: 38, roll: 0 },
	act2_highStart: { pos: [-2.35, 3.45, 4.05], look: [0.05, 0.72, 0.0], fov: 38, roll: 0 },
	act2_highEnd: { pos: [-2.05, 3.15, 3.75], look: [0.05, 0.75, 0.0], fov: 38, roll: 0 },
	act2_glideDown: { pos: [-1.55, 1.35, 3.4], look: [0.08, 0.85, 0.0], fov: 38, roll: 0 },
	act3_start: { pos: [-2.2, 0.95, 2.75], look: [0.12, 0.75, -0.25], fov: 38, roll: 0 },
	act3_mid: { pos: [-0.25, 1.12, 4.35], look: [0.05, 1.35, -1.2], fov: 38, roll: 0 },
	act3_end: { pos: [0.95, 1.22, 5.85], look: [0.0, 2.15, -2.0], fov: 38, roll: 0 },
	act4_start: { pos: [0.0, 1.56, 6.3], look: [0.0, 1.48, -1.2], fov: 38, roll: 0 },
	act4_end: { pos: [0.0, 1.52, 5.55], look: [0.0, 1.54, -1.4], fov: 38, roll: 0 },
};

const camAt = (f: number): Cam => {
	const t = f / FPS;

	if (t < CUES.dudukReveal - 0.15) {
		const u = smoother(t / (CUES.dudukReveal - 0.15));
		return mixCam(CAM.act1A_start, CAM.act1A_end, u);
	}
	if (t < ACTS.act2.start) {
		const u = smoother((t - (CUES.dudukReveal - 0.15)) / (ACTS.act2.start - (CUES.dudukReveal - 0.15)));
		return mixCam(CAM.act1B_start, CAM.act1B_end, u);
	}
	if (t < CUES.realize - 0.3) {
		const u = smoother((t - ACTS.act2.start) / (CUES.realize - 0.3 - ACTS.act2.start));
		return mixCam(CAM.act2_highStart, CAM.act2_highEnd, u);
	}
	if (t < ACTS.act3A.start) {
		const u = easeOut((t - (CUES.realize - 0.3)) / (ACTS.act3A.start - (CUES.realize - 0.3)));
		return mixCam(CAM.act2_highEnd, CAM.act2_glideDown, u);
	}
	if (t < CUES.morphStart) {
		const u = smoother((t - ACTS.act3A.start) / (CUES.morphStart - ACTS.act3A.start));
		return mixCam(CAM.act3_start, CAM.act3_mid, u);
	}
	if (t < ACTS.act4.start) {
		const u = smoother((t - CUES.morphStart) / (ACTS.act4.start - CUES.morphStart));
		return mixCam(CAM.act3_mid, CAM.act3_end, u);
	}
	const u = smoother((t - ACTS.act4.start) / (ACTS.act4.end - ACTS.act4.start));
	return push(mixCam(CAM.act4_start, CAM.act4_end, u), u * 0.08);
};

const heroPoseAtTime = (t: number): { pose: PoseParams; eyes: EyeState; color: string; motion: number } => {
	const smooth = (a: number, b: number) => smoother(clamp01((t - a) / (b - a)));

	// Act 1: Emerald (#10A37F)
	if (t < ACTS.act2.start) {
		let pose = POSES.BERDOA_DUDUK;
		let motion = 0;

		if (t >= 5.2 && t < 6.2) {
			const u = smooth(5.2, 6.2);
			pose = lerpPose(POSES.BERDOA_DUDUK, POSES.SUJUD, u);
			motion = Math.sin(u * Math.PI) * 0.9;
		} else if (t >= 6.2 && t < 6.85) {
			pose = POSES.SUJUD;
		} else if (t >= 6.85 && t < 7.65) {
			const u = easeOut(clamp01((t - 6.85) / 0.8));
			pose = lerpPose(POSES.SUJUD, POSES.DUDUK_IFTIRASY, u);
			motion = Math.sin(u * Math.PI) * 0.95;
		} else if (t >= 7.65) {
			pose = POSES.DUDUK_IFTIRASY;
		}

		const eyes: EyeState = t >= 6.85 && t < 7.5 ? 'wide' : 'normal';
		return { pose, eyes, color: '#10a37f', motion };
	}

	// Act 2: Rushed Golden Ochre (#EEA31A)
	if (t < ACTS.act3A.start) {
		let pose = POSES.SUJUD;
		let motion = 0;
		let eyes: EyeState = 'normal';

		if (t >= 15.25 && t < 15.65) {
			const u = easeOut(clamp01((t - 15.25) / 0.4));
			pose = lerpPose(POSES.SUJUD, POSES.DUDUK_IFTIRASY, u);
			motion = Math.sin(u * Math.PI);
		} else if (t >= 15.65 && t < 16.2) {
			pose = POSES.DUDUK_IFTIRASY;
		} else if (t >= 16.2 && t < 16.7) {
			const u = easeOut(clamp01((t - 16.2) / 0.5));
			pose = lerpPose(POSES.DUDUK_IFTIRASY, POSES.SUJUD, u);
			motion = Math.sin(u * Math.PI);
		} else if (t >= 16.7 && t < 18.9) {
			pose = POSES.SUJUD;
		} else if (t >= 18.9 && t < 20.1) {
			const u = smoother(clamp01((t - 18.9) / 1.2));
			pose = lerpPose(POSES.SUJUD, POSES.DUDUK_IFTIRASY, u);
			motion = Math.sin(u * Math.PI) * 0.55;
			eyes = 'wide';
		} else if (t >= 20.1) {
			pose = POSES.DUDUK_IFTIRASY;
			eyes = t < 21.8 ? 'wide' : 'normal';
		}

		return { pose, eyes, color: '#eea31a', motion };
	}

	// Act 3A & 3B: Khusyuk Royal Violet (#6342F5)
	const eyes: EyeState = t < CUES.morphStart ? 'closed' : 'normal';
	return { pose: POSES.DUDUK_IFTIRASY, eyes, color: '#6342f5', motion: 0 };
};

export const DudukShort: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const c = camAt(f);
	const P = projector(c);
	const mood = getMoodAtTime(t);

	const cast: { d: number; n: React.ReactNode }[] = [];
	const add = (p: V, n: React.ReactNode) => cast.push({ d: depth(c, p), n });

	if (t < ACTS.act4.start) {
		const hero = heroPoseAtTime(t);
		add(
			HERO_POS,
			<GhostStickman
				key="hero"
				frame={f}
				motionIntensity={hero.motion}
				renderPropsAtFrame={(sf) => {
					const st = sf / FPS;
					const sh = heroPoseAtTime(st);
					const q = P(HERO_POS);
					const bob = Math.sin(st * 2.2) * 2.5;
					return {
						x: q.x,
						y: q.y,
						h: q.ppm * 1.85,
						tunicColor: sh.color,
						pose: sh.pose,
						facing: 1,
						eyes: sh.eyes,
						bob,
						t: st,
					};
				}}
			/>
		);
	} else {
		// Act 4: Symmetrical 2-character passing CTA
		const qL = P(LEFT_POS);
		const qR = P(RIGHT_POS);

		const passIn = clamp01((t - CUES.passOrbStart) / 0.55);
		const passOutL = clamp01((t - (CUES.passOrbStart + 1.4)) / 0.65);
		const leftU = passIn * (1 - passOutL);
		const leftPose = lerpPose(POSES.BERDIRI, POSES.OPER_BOLA, smoother(leftU));

		const recvIn = clamp01((t - (CUES.passOrbStart + 0.9)) / 0.55);
		const rightU = recvIn * 0.72; // right character holds hands forward cradling the orb
		const rightPose = lerpPose(POSES.BERDIRI, POSES.OPER_BOLA, smoother(rightU));

		add(
			LEFT_POS,
			<GhostStickman
				key="left"
				frame={f}
				motionIntensity={Math.abs(passIn - passOutL) * 0.4}
				renderPropsAtFrame={(sf) => {
					const st = sf / FPS;
					const pIn = clamp01((st - CUES.passOrbStart) / 0.55);
					const pOut = clamp01((st - (CUES.passOrbStart + 1.4)) / 0.65);
					return {
						x: qL.x,
						y: qL.y,
						h: qL.ppm * 1.85,
						tunicColor: '#ee961b',
						pose: lerpPose(POSES.BERDIRI, POSES.OPER_BOLA, smoother(pIn * (1 - pOut))),
						facing: 1,
						eyes: 'normal',
						bob: Math.sin(st * 2.0) * 2.0,
						t: st,
					};
				}}
			/>
		);
		add(
			RIGHT_POS,
			<GhostStickman
				key="right"
				frame={f}
				motionIntensity={recvIn * 0.25}
				renderPropsAtFrame={(sf) => {
					const st = sf / FPS;
					const rIn = clamp01((st - (CUES.passOrbStart + 0.9)) / 0.55);
					return {
						x: qR.x,
						y: qR.y,
						h: qR.ppm * 1.85,
						tunicColor: '#109e7a',
						pose: lerpPose(POSES.BERDIRI, POSES.OPER_BOLA, smoother(rIn * 0.72)),
						facing: -1,
						eyes: 'normal',
						bob: Math.sin(st * 2.0 + 1.0) * 2.0,
						t: st,
					};
				}}
			/>
		);
		// Keep explicit poses evaluated so unused lint doesn't trigger
		void leftPose;
		void rightPose;
	}

	cast.sort((a, b) => b.d - a.d);

	// Subtle DOF blur on close/intimate shots, crisp on wides
	const dofBlur = t >= ACTS.act3A.start && t < CUES.morphStart + 3.0 ? 1.8 : 0;

	// Subtle white transition flash ONLY on hard act switches if desired (very brief & soft)
	const flash =
		Math.max(
			flashAt(f, secToFrame(ACTS.act2.start)),
			flashAt(f, secToFrame(ACTS.act3A.start)),
			flashAt(f, secToFrame(ACTS.act4.start))
		) * 0.28;

	return (
		<AbsoluteFill>
			<Shell
				cam={c}
				sky={mood.skyBg}
				blur={dofBlur}
				world={<MosqueWorld frame={f} />}
				cast={cast.map((x) => x.n)}
				flash={flash}
				tint={mood.castTint}
				audio="voiceover.wav"
			/>
			<Subtitles frame={f} />
		</AbsoluteFill>
	);
};
