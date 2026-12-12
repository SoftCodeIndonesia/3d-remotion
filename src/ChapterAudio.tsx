import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';

export interface EffectCue {
  frame: number;
  file: string;
  volume?: number;
}

export interface ChapterAudioProps {
  audioFile?: string;
  soundscapeFile?: string;
  effects?: EffectCue[];
}

export const ChapterAudio: React.FC<ChapterAudioProps> = ({
  audioFile, soundscapeFile, effects = [],
}) => (
  <>
    {audioFile && <Audio src={staticFile(audioFile)} />}
    {soundscapeFile && <Audio src={staticFile(soundscapeFile)} />}
    {effects.map(({frame, file, volume}, index) => (
      <Sequence key={index} from={frame} layout="none">
        <Audio src={staticFile(file)} volume={volume ?? 1} />
      </Sequence>
    ))}
  </>
);
