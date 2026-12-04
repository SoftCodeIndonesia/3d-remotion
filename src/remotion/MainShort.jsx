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
  const [readyHandle] = useState(() => delayRender('Initialize Three.js scene'));

  const shot = getShotAt(t);
  const caption = getCaptionAt(t);

  // One-time Three.js WebGL initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const glW = Math.round(width * 0.6667);
    const glH = Math.round(height * 0.6667);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(glW, glH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);

    const worlds = buildStoryWorlds(scene);

    // Initial synchronous render before releasing delayRender (prevents blank stills)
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

  // Synchronous per-frame WebGL render
  useLayoutEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.worlds.update(t, shot, eng.camera);
    eng.renderer.render(eng.scene, eng.camera);
  }, [frame, fps, t]);

  // Smooth dissolve veil on dissolve transitions
  let dissolveOpacity = 0;
  if (shot.transition === 'dissolve' && shot.localT < 0.35) {
    dissolveOpacity = interpolate(shot.localT, [0, 0.35], [0.85, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Kinetic caption pop animation
  const capScale = caption
    ? spring({
        frame: Math.max(0, Math.round(caption.localT * fps)),
        fps,
        config: { damping: 14, stiffness: 220, mass: 0.7 },
      })
    : 0;

  // Arabic calligraphy reveal on hadith shots
  const arabicOpacity = shot.arabic
    ? interpolate(shot.localT, [0.3, 0.9, shot.end - shot.start - 0.5, shot.end - shot.start], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Closing CTA pill in final 4.5s
  const ctaOpacity = interpolate(t, [DURATION - 4.8, DURATION - 4.0], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1020', overflow: 'hidden' }}>
      {/* Audio track */}
      <Audio src={staticFile('voiceover.mp3')} />

      {/* Three.js WebGL canvas — never pass width/height JSX props */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      {/* Subtle cinema vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.44) 100%)',
        }}
      />

      {/* Dissolve transition veil */}
      {dissolveOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            backgroundColor: '#0A0D16',
            opacity: dissolveOpacity,
          }}
        />
      )}

      {/* Golden Arabic Calligraphy for Hadith shots */}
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
              fontSize: 58,
              fontWeight: 700,
              color: '#FFE08A',
              textAlign: 'center',
              direction: 'rtl',
              lineHeight: 1.45,
              textShadow:
                '0 4px 18px rgba(0,0,0,0.85), 0 0 28px rgba(255,168,48,0.45)',
              padding: '14px 28px',
              borderRadius: 20,
              background: 'rgba(18, 12, 8, 0.42)',
              border: '1.5px solid rgba(255, 214, 120, 0.35)',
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
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.12,
              textAlign: 'center',
              letterSpacing: 0.5,
              color: caption.accent ? '#FFD43B' : '#FFFFFF',
              WebkitTextStroke: '3.5px #111111',
              paintOrder: 'stroke fill',
              textShadow:
                '0 6px 0 rgba(0,0,0,0.85), 0 12px 28px rgba(0,0,0,0.65)',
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
            Bagikan sebagai pengingat bersama 🤍
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
