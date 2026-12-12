import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Caption timing follows the recorded 32.4-second Gemini take.
const lines: Array<[number, number, string]> = [
  [0.0, 2.2, 'Saat kamu mendoakan seseorang diam-diam,'],
  [2.2, 4.5, 'ada malaikat yang ikut mendoakanmu.'],
  [4.5, 5.6, 'Kok bisa?'],
  [5.6, 8.2, 'Dalam hadis sahih, Rasulullah menjelaskan:'],
  [8.2, 11.6, 'ketika seorang Muslim mendoakan saudaranya'],
  [11.6, 13.8, 'tanpa kehadirannya, malaikat berkata,'],
  [13.8, 16.4, '“Amin, dan untukmu juga yang serupa.”'],
  [16.4, 19.1, 'Jadi, kalau hari ini kamu teringat teman'],
  [19.1, 21.0, 'yang sedang kesulitan, doakan saja:'],
  [21.0, 23.5, '“Ya Allah, mudahkan urusannya.'],
  [23.5, 25.0, 'Berikan dia kebaikan.”'],
  [25.0, 27.1, 'Dia tidak perlu tahu,'],
  [27.1, 29.1, 'dan kamu tidak perlu menunggu ucapan terima kasih.'],
  [29.1, 30.7, 'Kalau kamu ikut mengaminkan doa itu,'],
  [30.7, 32.9, 'tulis “Amiin” di kolom komentar.'],
];

export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const active = lines.find(([start, end]) => time >= start && time < end);
  if (!active) return null;
  const [start, end, caption] = active;
  const opacity = interpolate(time, [start, start + 0.12, end - 0.12, end], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cta = start >= 30.7;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 105, left: 85, right: 85, textAlign: 'center', color: '#F1DBA1', fontSize: 30, fontWeight: 800, letterSpacing: 4, fontFamily: 'Arial, sans-serif', textShadow: '0 2px 12px #000'}}>
        DOA DIAM-DIAM
      </div>
      <div style={{position: 'absolute', bottom: 265, left: 65, right: 65, display: 'flex', justifyContent: 'center', opacity}}>
        <div style={{background: cta ? 'rgba(27,87,77,0.95)' : 'rgba(11,27,35,0.83)', border: cta ? '3px solid #F2D78D' : '2px solid rgba(234,225,204,0.35)', borderRadius: 28, padding: '24px 32px', maxWidth: 930, color: '#FFFFFF', fontSize: 52, fontFamily: 'Arial, sans-serif', fontWeight: 800, lineHeight: 1.24, textAlign: 'center', textShadow: '0 3px 7px rgba(0,0,0,0.55)', boxShadow: '0 12px 40px rgba(0,0,0,0.28)'}}>
          {caption}
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 100, left: 0, right: 0, textAlign: 'center', color: '#EAD9B6', fontSize: 25, fontFamily: 'Arial, sans-serif', textShadow: '0 2px 9px #000'}}>
        Sahih Muslim 2732b
      </div>
    </AbsoluteFill>
  );
};
