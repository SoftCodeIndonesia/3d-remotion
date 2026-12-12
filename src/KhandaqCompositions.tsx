import React from 'react';
import { Composition, Series } from 'remotion';
import { ChapterPlayer } from './ChapterPlayer';
import { ChapterAudio } from './ChapterAudio';
import { buildReimaginedChapter1, getReimaginedChapter1Hud } from './scenes/chapter1Reimagined';
import { frames } from './khandaq-cues.json';
import { buildChapter2Scene, getChapter2HudCues } from './scenes/chapter2Scene';
import { buildChapter3Scene, getChapter3HudCues } from './scenes/chapter3Scene';
import { buildChapter4Scene, getChapter4HudCues } from './scenes/chapter4Scene';
import { buildChapter5Scene, getChapter5HudCues } from './scenes/chapter5Scene';

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;

export const [CH1_FRAMES, CH2_FRAMES, CH3_FRAMES, CH4_FRAMES, CH5_FRAMES] = frames;
export const FULL_FRAMES = frames.reduce((total, length) => total + length, 0);

const ReimaginedChapter01: React.FC = () => (
  <ChapterPlayer
    chapterKey="Chapter01Reimagined"
    audioFile="chapter-01.wav"
    soundscapeFile="audio/ch01-sync-sfx.wav"
    buildScene={buildReimaginedChapter1}
    getHudCues={getReimaginedChapter1Hud}
  />
);

const Chapter02Comp: React.FC = () => (
  <ChapterPlayer
    chapterKey="Chapter02"
    audioFile="chapter-02.wav"
    soundscapeFile="audio/ch02-sync-sfx.wav"
    buildScene={buildChapter2Scene}
    getHudCues={getChapter2HudCues}
  />
);

const Chapter03Comp: React.FC = () => (
  <ChapterPlayer
    chapterKey="Chapter03"
    audioFile="chapter-03.wav"
    soundscapeFile="audio/ch03-sync-sfx.wav"
    buildScene={buildChapter3Scene}
    getHudCues={getChapter3HudCues}
  />
);

const Chapter04Comp: React.FC = () => (
  <ChapterPlayer
    chapterKey="Chapter04"
    audioFile="chapter-04.wav"
    soundscapeFile="audio/ch04-sync-sfx.wav"
    buildScene={buildChapter4Scene}
    getHudCues={getChapter4HudCues}
  />
);

const Chapter05Comp: React.FC = () => (
  <ChapterPlayer
    chapterKey="Chapter05"
    audioFile="chapter-05.wav"
    soundscapeFile="audio/ch05-sync-sfx.wav"
    buildScene={buildChapter5Scene}
    getHudCues={getChapter5HudCues}
  />
);

const FullEpisodeComp: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={CH1_FRAMES}>
      <ReimaginedChapter01 />
    </Series.Sequence>
    <Series.Sequence durationInFrames={CH2_FRAMES}>
      <Chapter02Comp />
    </Series.Sequence>
    <Series.Sequence durationInFrames={CH3_FRAMES}>
      <Chapter03Comp />
    </Series.Sequence>
    <Series.Sequence durationInFrames={CH4_FRAMES}>
      <Chapter04Comp />
    </Series.Sequence>
    <Series.Sequence durationInFrames={CH5_FRAMES}>
      <Chapter05Comp />
    </Series.Sequence>
  </Series>
);

const KhandaqAudio: React.FC = () => (
  <Series>
    {frames.map((durationInFrames, index) => {
      const id = String(index + 1).padStart(2, '0');
      return (
        <Series.Sequence key={id} durationInFrames={durationInFrames}>
          <ChapterAudio audioFile={`chapter-${id}.wav`} soundscapeFile={`audio/ch${id}-sync-sfx.wav`} />
        </Series.Sequence>
      );
    })}
  </Series>
);

export const KhandaqCompositions: React.FC = () => {
  return (
    <>
      <Composition
        id="Chapter01Reimagined"
        component={ReimaginedChapter01}
        durationInFrames={CH1_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Chapter01"
        component={ReimaginedChapter01}
        durationInFrames={CH1_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Chapter02"
        component={Chapter02Comp}
        durationInFrames={CH2_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Chapter03"
        component={Chapter03Comp}
        durationInFrames={CH3_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Chapter04"
        component={Chapter04Comp}
        durationInFrames={CH4_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Chapter05"
        component={Chapter05Comp}
        durationInFrames={CH5_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="KhandaqAudio"
        component={KhandaqAudio}
        durationInFrames={FULL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="FullEpisode"
        component={FullEpisodeComp}
        durationInFrames={FULL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
