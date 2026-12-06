import timeline from './timeline.json';

export interface SubtitleItem {
	start: number;
	end: number;
	text: string;
}

export const FPS = timeline.FPS;
export const DURATION = timeline.DURATION;
export const TOTAL_FRAMES = Math.ceil(DURATION * FPS);
export const ACTS = timeline.ACTS;
export const CUES = timeline.CUES;
export const DUA_BEATS: number[] = timeline.DUA_BEATS;
export const SUBTITLES: SubtitleItem[] = timeline.SUBTITLES;

export const secToFrame = (s: number) => Math.round(s * FPS);
export const frameToSec = (f: number) => f / FPS;
