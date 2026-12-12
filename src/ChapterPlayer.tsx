import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  continueRender,
  cancelRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ChapterAudio, type ChapterAudioProps } from './ChapterAudio';
import { HudCue, HudOverlay } from './HudOverlay';
import { disposeScene, SceneController } from './three/sharedHelpers';

export interface ChapterPlayerProps extends ChapterAudioProps {
  chapterKey: string;
  logoFile?: string | null;
  channelName?: string;
  buildScene: (durationSec: number) => SceneController | Promise<SceneController>;
  getHudCues: (durationFrames: number, fps: number) => HudCue[];
}

export const ChapterPlayer: React.FC<ChapterPlayerProps> = ({
  chapterKey,
  audioFile,
  soundscapeFile,
  effects,
  logoFile,
  channelName,
  buildScene,
  getHudCues,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender(`Init Three.js ${chapterKey}`));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    const renderScale = Math.min(window.devicePixelRatio || 1, 1);
    renderer.setSize(Math.round(width * renderScale), Math.round(height * renderScale), false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    let disposed = false;
    const initialize = async () => {
      const ctrl = await buildScene(durationInFrames / fps);
      if (disposed) {
        disposeScene(ctrl.scene);
        return;
      }
      ctrl.camera.aspect = width / height;
      ctrl.camera.updateProjectionMatrix();
      controllerRef.current = ctrl;

      ctrl.update(0);
      renderer.render(ctrl.scene, ctrl.camera);
      setReady(true);
      continueRender(handle);
    };
    void initialize().catch((error: unknown) => {
      if (!disposed) cancelRender(error instanceof Error ? error : new Error(String(error)));
    });

    return () => {
      disposed = true;
      if (controllerRef.current) {
        disposeScene(controllerRef.current.scene);
        controllerRef.current = null;
      }
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [chapterKey, width, height, fps, durationInFrames, buildScene, handle]);

  useLayoutEffect(() => {
    if (!ready) return;
    const renderer = rendererRef.current;
    const ctrl = controllerRef.current;
    if (!renderer || !ctrl) return;
    const t = frame / fps;
    ctrl.update(t);
    renderer.render(ctrl.scene, ctrl.camera);
  }, [frame, fps, ready]);

  const cues = getHudCues(durationInFrames, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f172a' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
      <HudOverlay
        logoFile={logoFile}
        channelName={channelName}
        cues={cues}
      />
      <ChapterAudio audioFile={audioFile} soundscapeFile={soundscapeFile} effects={effects} />
    </AbsoluteFill>
  );
};
