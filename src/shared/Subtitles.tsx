import React from 'react';
import { SUBTITLES, FPS } from '../timeline';
import { W, H } from './cam';

/**
 * Wraps subtitle text into at most 2 clean lines so 2-4 word chunks never clip horizontally.
 */
const wrapLines = (text: string, maxChars = 18): string[] => {
	if (text.length <= maxChars) return [text];
	const words = text.split(/\s+/);
	if (words.length <= 1) return [text];
	let bestSplit = Math.ceil(words.length / 2);
	let bestDiff = Infinity;
	for (let i = 1; i < words.length; i++) {
		const l1 = words.slice(0, i).join(' ').length;
		const l2 = words.slice(i).join(' ').length;
		const diff = Math.abs(l1 - l2);
		if (diff < bestDiff) {
			bestDiff = diff;
			bestSplit = i;
		}
	}
	return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
};

export const Subtitles: React.FC<{ frame: number }> = ({ frame }) => {
	const t = frame / FPS;
	const active = SUBTITLES.find((s) => t >= s.start && t <= s.end);
	if (!active) return null;

	const lines = wrapLines(active.text, 19);
	const baseY = H * 0.785; // ~21.5% above bottom edge (safe zone for Shorts/Reels/TikTok)
	const lineGap = 72;
	const startY = lines.length > 1 ? baseY - lineGap * 0.45 : baseY;

	return (
		<svg
			width={W}
			height={H}
			viewBox={`0 0 ${W} ${H}`}
			style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
		>
			<defs>
				<filter id="subShadow" x="-20%" y="-20%" width="140%" height="140%">
					<feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#000000" floodOpacity="0.65" />
				</filter>
			</defs>
			<g filter="url(#subShadow)">
				{lines.map((line, i) => (
					<text
						key={i}
						x={W / 2}
						y={startY + i * lineGap}
						textAnchor="middle"
						dominantBaseline="central"
						fontFamily="'Montserrat', 'Poppins', 'Noto Sans', 'DejaVu Sans', sans-serif"
						fontWeight={900}
						fontSize={62}
						letterSpacing={0.5}
						fill="#FFFFFF"
						stroke="#0A0A0C"
						strokeWidth={17}
						strokeLinejoin="round"
						paintOrder="stroke"
					>
						{line}
					</text>
				))}
			</g>
		</svg>
	);
};
