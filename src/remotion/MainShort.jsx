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
  const [readyHandle] = useState(() => delayRender('Initialize Three.js Aamiin scene'));

  const shot = getShotAt(t);
  const caption = getCaptionAt(t);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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

  // Dissolve veil between major dimension transitions
  let dissolveOpacity = 0;
  if (shot.transition === 'dissolve' && shot.localT < 0.35) {
    dissolveOpacity = interpolate(shot.localT, [0, 0.35], [0.78, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Soft golden flash when Earth & Angelic "Aamiin" waves meet (s07)
  let goldenFlashOpacity = 0;
  if (shot.flashAt != null && t >= shot.flashAt && t < shot.flashAt + 0.75) {
    goldenFlashOpacity = interpolate(
      t,
      [shot.flashAt, shot.flashAt + 0.16, shot.flashAt + 0.75],
      [0.72, 0.55, 0],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }
    );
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
        [0.25, 0.8, shot.end - shot.start - 0.55, shot.end - shot.start],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;

  const ctaOpacity = interpolate(t, [DURATION - 4.2, DURATION - 3.3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bgmVolume = (f) => {
    const sec = f / fps;
    if (sec < 1.5) return interpolate(sec, [0, 1.5], [0.06, 0.2]);
    if (sec > DURATION - 2.5) return interpolate(sec, [DURATION - 2.5, DURATION], [0.2, 0.02]);
    return 0.2;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0D18' }}>
      <Audio src={staticFile('voiceover.wav')} volume={1.0} />
      <Audio src={staticFile('bgm.wav')} volume={bgmVolume} />
      <Audio src={staticFile('sfx_celestial.wav')} volume={0.4} />

      {/* Three.js WebGL canvas — never pass width/height JSX attributes */}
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
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.46) 100%)',
        }}
      />

      {/* Golden forgiveness light flash on s07 */}
      {goldenFlashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: 'radial-gradient(circle, #FFF8D6 0%, #FFD269 48%, rgba(255,180,60,0) 100%)',
            opacity: goldenFlashOpacity,
          }}
        />
      )}

      {/* Dissolve veil */}
      {dissolveOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            backgroundColor: '#070A14',
            opacity: dissolveOpacity,
          }}
        />
      )}

      {/* Golden Arabic Calligraphy */}
      {shot.arabic && (
        <div
          style={{
            position: 'absolute',
            top: 165,
            left: 52,
            right: 52,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: arabicOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: '"Noto Naskh Arabic", "Amiri", "Geeza Pro", Georgia, serif',
              fontSize: shot.arabic.length > 20 ? 50 : 66,
              fontWeight: 700,
              color: '#FFE699',
              textAlign: 'center',
              direction: 'rtl',
              lineHeight: 1.5,
              textShadow: '0 4px 18px rgba(0,0,0,0.92), 0 0 28px rgba(255,196,70,0.55)',
              padding: '14px 32px',
              borderRadius: 22,
              background: 'rgba(10, 14, 28, 0.56)',
              border: '1.5px solid rgba(255, 224, 138, 0.45)',
            }}
          >
            {shot.arabic}
          </div>
          {shot.arabicSource && (
            <div
              style={{
                marginTop: 10,
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: 25,
                fontWeight: 700,
                letterSpacing: 1.2,
                color: '#FFF4D6',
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
            bottom: 330,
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
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.14,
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

      {/* Closing Reflective Pill */}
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
              fontSize: 29,
              fontWeight: 800,
              color: '#171C2B',
              background: 'linear-gradient(135deg, #FFE89A 0%, #FFC24B 100%)',
              padding: '16px 36px',
              borderRadius: 999,
              boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
              border: '3px solid #FFF9E6',
            }}
          >
            Jangan ucapkan Aamiin sambil melamun 🤍
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
