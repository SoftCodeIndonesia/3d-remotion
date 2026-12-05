import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { buildStoryWorlds } from '../scenes.js';
import { DURATION, getCaptionAt, getShotAt } from '../timeline.js';

export const MainShort = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [readyHandle] = useState(() => delayRender('Initialize Three.js Jahanam scene'));

  const shot = getShotAt(t);
  const caption = getCaptionAt(t);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Native Full HD 1080x1920 WebGL buffer for razor-sharp smooth edges (8-chunk parallel CI handles it fast!)
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);

    const worlds = buildStoryWorlds(scene);

    const initialShot = getShotAt(frame / fps);
    worlds.update(frame / fps, initialShot, camera);
    renderer.render(scene, camera);

    engineRef.current = { renderer, scene, camera, worlds };
    continueRender(readyHandle);

    return () => {
      renderer.dispose();
      engineRef.current = null;
    };
  }, [width, height, readyHandle]);

  useLayoutEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.worlds.update(t, shot, eng.camera);
    eng.renderer.render(eng.scene, eng.camera);
  }, [frame, fps, t]);

  // Dissolve veil
  let dissolveOpacity = 0;
  if (shot.transition === 'dissolve' && shot.localT < 0.35) {
    dissolveOpacity = interpolate(shot.localT, [0, 0.35], [0.85, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Fiery flash veil for the Hellfire dip transition (s14)
  let fireFlashOpacity = 0;
  if (shot.flashAt != null && t >= shot.flashAt && t < shot.flashAt + 0.65) {
    fireFlashOpacity = interpolate(t, [shot.flashAt, shot.flashAt + 0.18, shot.flashAt + 0.65], [0.95, 0.9, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  const capScale = caption
    ? spring({
        frame: Math.max(0, Math.round(caption.localT * fps)),
        fps,
        config: { damping: 14, stiffness: 220, mass: 0.7 },
      })
    : 0;

  const arabicOpacity = shot.arabic
    ? interpolate(
        shot.localT,
        [0.3, 0.9, shot.end - shot.start - 0.5, shot.end - shot.start],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;

  const ctaOpacity = interpolate(t, [DURATION - 4.4, DURATION - 3.6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Dramatic BGM volume curve (subtle under narration, gentle swell at ending)
  const bgmVolume = (f) => {
    const sec = f / fps;
    if (sec < 1.0) return interpolate(sec, [0, 1.0], [0.05, 0.22]);
    if (sec > DURATION - 2.5) return interpolate(sec, [DURATION - 2.5, DURATION], [0.26, 0.0]);
    if (sec > 65.5) return 0.26;
    return 0.2;
  };

  // Realistic burning fire SFX active on Jahanam/campfire/fire-dip/gate-close shots
  const fireSfxVolume = (f) => {
    const sec = f / fps;
    if (sec < 41.6) return sec >= 15.0 && sec <= 21.6 ? 0.36 : 0.26;
    if (sec >= 58.4 && sec <= 59.8) return 0.42;
    if (sec >= 65.4 && sec <= 67.8) return 0.30;
    return 0;
  };

  // Heavy clashing iron chains SFX active on s03_chains (8.1s - 15.3s)
  const chainSfxVolume = (f) => {
    const sec = f / fps;
    if (sec >= 8.1 && sec <= 15.3) return 0.42;
    return 0;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B0806', overflow: 'hidden' }}>
      {/* 4-Layer Audio: Narration + Dramatic BGM + Burning Fire SFX + Clashing Chains SFX */}
      <Audio src={staticFile('voiceover.wav')} volume={1.0} />
      <Audio src={staticFile('bgm.wav')} volume={bgmVolume} />
      <Audio src={staticFile('sfx_fire.mp3')} loop volume={fireSfxVolume} />
      <Audio src={staticFile('sfx_chains.mp3')} loop volume={chainSfxVolume} />

      {/* Three.js WebGL canvas — never pass width/height JSX props */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      {/* Cinema vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.48) 100%)',
        }}
      />

      {/* Fire flash transition on Hellfire dip */}
      {fireFlashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: 'radial-gradient(circle, #FFF0A0 0%, #FF6A00 55%, #8F1800 100%)',
            opacity: fireFlashOpacity,
          }}
        />
      )}

      {/* Dissolve transition veil */}
      {dissolveOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            backgroundColor: '#0A0806',
            opacity: dissolveOpacity,
          }}
        />
      )}

      {/* Golden Arabic Calligraphy */}
      {shot.arabic && (
        <div
          style={{
            position: 'absolute',
            top: 170,
            left: 56,
            right: 56,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: arabicOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 60,
              fontWeight: 700,
              color: '#FFE08A',
              textAlign: 'center',
              direction: 'rtl',
              lineHeight: 1.45,
              textShadow: '0 4px 18px rgba(0,0,0,0.9), 0 0 28px rgba(255,140,30,0.55)',
              padding: '14px 30px',
              borderRadius: 20,
              background: 'rgba(18, 10, 6, 0.5)',
              border: '1.5px solid rgba(255, 214, 120, 0.4)',
            }}
          >
            {shot.arabic}
          </div>
          {shot.arabicSource && (
            <div
              style={{
                marginTop: 10,
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 1.5,
                color: '#FFF2CC',
                textShadow: '0 2px 10px rgba(0,0,0,0.9)',
              }}
            >
              — {shot.arabicSource} —
            </div>
          )}
        </div>
      )}

      {/* Native 1080x1920 Vector Kinetic Captions */}
      {caption && (
        <div
          style={{
            position: 'absolute',
            bottom: 340,
            left: 54,
            right: 54,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${0.86 + capScale * 0.14})`,
              fontFamily: '"Arial Black", "Montserrat", system-ui, sans-serif',
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.12,
              textAlign: 'center',
              letterSpacing: 0.5,
              color: caption.accent ? '#FFD43B' : '#FFFFFF',
              WebkitTextStroke: '3.5px #111111',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 0 rgba(0,0,0,0.88), 0 12px 28px rgba(0,0,0,0.7)',
              padding: '6px 14px',
            }}
          >
            {caption.text}
          </div>
        </div>
      )}

      {/* Closing CTA Pill */}
      {ctaOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: 165,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: ctaOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: 30,
              fontWeight: 800,
              color: '#1C140D',
              background: 'linear-gradient(135deg, #FFE17D 0%, #FFB732 100%)',
              padding: '16px 38px',
              borderRadius: 999,
              boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
              border: '3px solid #FFF7DA',
            }}
          >
            Pintunya masih tertutup hari ini 🤍
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
