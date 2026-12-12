import React from 'react';
import { Composition, Folder, Series } from 'remotion';
import { ChapterAudio, type ChapterAudioProps, type EffectCue } from './ChapterAudio';
import { ChapterPlayer } from './ChapterPlayer';
import episode from './project/episode.json';
import { starterFoley } from './project/foley';
import * as scenes from './project/starterScenes';
import { CaptionOverlay } from './CaptionOverlay';
import { ThoughtBubble } from './ThoughtBubble';

type Chapter = typeof episode.chapters[number] & ChapterAudioProps & { effects?: EffectCue[] };
const {fps, width, height, channelName, logoFile} = episode;
const chapters: Chapter[] = episode.chapters;
const durationInFrames = chapters.reduce((sum, chapter) => sum + chapter.durationInFrames, 0);
const sceneRegistry = new Map(Object.entries(scenes));
const audioFor = (chapter: Chapter): ChapterAudioProps => ({
  audioFile: chapter.audioFile,
  soundscapeFile: chapter.soundscapeFile,
  effects: [...starterFoley(chapter.scene, fps), ...(chapter.effects ?? [])],
});

function Episode({audioOnly = false}: {audioOnly?: boolean}) {
  return (
    <Series>
      {chapters.map((chapter) => {
        const buildScene = sceneRegistry.get(chapter.scene);
        if (!buildScene) throw new Error(`Scene "${chapter.scene}" belum terdaftar`);
        return (
          <Series.Sequence key={chapter.id} durationInFrames={chapter.durationInFrames}>
            {audioOnly ? <ChapterAudio {...audioFor(chapter)} /> :
              <>
              <ChapterPlayer
                chapterKey={chapter.id}
                channelName={channelName}
                logoFile={logoFile}
                buildScene={buildScene}
                {...audioFor(chapter)}
                getHudCues={() => chapter.beats.map(({from, to, text}, index) => ({
                  id: `${chapter.id}-${index}`,
                  startFrame: from, endFrame: to, topText: text,
                }))}
              />
              {chapter.scene === 'doaDiamDiam' && <ThoughtBubble />}
              <CaptionOverlay />
              </>}
          </Series.Sequence>
        );
      })}
    </Series>
  );
}

const StarterVideo = () => <Episode />;
const StarterAudio = () => <Episode audioOnly />;

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Starter">
      <Composition id="StarterEpisode" component={StarterVideo} fps={fps} width={width} height={height} durationInFrames={durationInFrames} />
      <Composition id="StarterAudio" component={StarterAudio} fps={fps} width={width} height={height} durationInFrames={durationInFrames} />
    </Folder>
  </>
);
