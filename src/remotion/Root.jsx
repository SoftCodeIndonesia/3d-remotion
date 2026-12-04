import React from 'react';
import { Composition } from 'remotion';
import { MainShort } from './MainShort.jsx';
import { DURATION, FPS } from '../timeline.js';

export const RemotionRoot = () => {
  return (
    <Composition
      id="MainShort"
      component={MainShort}
      durationInFrames={Math.ceil(DURATION * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
