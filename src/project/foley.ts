import { DIG_CONTACT_PHASE, DIG_CYCLES_PER_SECOND } from '../three/animationTiming';
import type { EffectCue } from '../ChapterAudio';
import data from './motion-cues.json';

export function starterFoley(scene: string, fps: number): EffectCue[] {
  const nextFrame = (seconds: number) => Math.ceil(seconds * fps - 1e-7);
  const effects: EffectCue[] = [];
  if (scene === 'march') {
    const {start, end, speed} = data.march;
    for (let step = 0; ; step++) {
      const frame = start + nextFrame((step + 0.58) * Math.PI / speed);
      if (frame >= end) break;
      effects.push({frame, file: 'audio/step-sand.wav', volume: 0.76});
    }
  }
  if (scene === 'dig') {
    const {start, end, workerPhases} = data.dig;
    workerPhases.forEach((phase, worker) => {
      for (let swing = 0; ; swing++) {
        const frame = start + nextFrame((swing + DIG_CONTACT_PHASE - phase) / DIG_CYCLES_PER_SECOND);
        if (frame >= end) break;
        effects.push({frame, file: 'audio/pick-earth.wav', volume: [0.87, 0.41, 0.27][worker]});
      }
    });
  }
  return effects;
}
