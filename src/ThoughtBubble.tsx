import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const cloud = 'M83 292 C42 292 20 260 25 229 C4 206 15 170 42 155 C29 119 55 88 90 85 C99 53 127 39 159 47 C181 17 222 14 255 37 C292 18 330 35 344 62 C381 55 413 76 419 109 C450 116 466 145 455 173 C482 199 472 234 447 252 C439 281 412 296 380 292 C364 319 325 330 300 314 C272 335 234 331 211 312 C185 327 146 320 127 300 C108 304 94 300 83 292 Z';

export const ThoughtBubble: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enters = 10.45;
  const leaves = 25.27;
  if (t < enters || t >= leaves) return null;

  const appearance = interpolate(t, [enters, enters + 0.36, leaves - 0.42, leaves], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const drift = Math.sin((t - enters) * 1.36) * 5;

  return (
    <svg
      viewBox="0 0 490 413"
      aria-label="Ia teringat temannya yang sedang termenung di depan warung"
      style={{
        position: 'absolute', top: 235, right: 105, width: 510, pointerEvents: 'none',
        opacity: appearance,
        transformOrigin: '24% 91%',
        transform: `translateY(${(1 - appearance) * 25 + drift}px) scale(${0.80 + 0.20 * appearance})`,
        filter: 'drop-shadow(0 12px 18px rgba(20, 53, 43, 0.29))',
      }}
    >
      <defs>
        <clipPath id="doa-friend-cloud">
          <path d={cloud}/>
        </clipPath>
        <linearGradient id="doa-friend-ambient" x2="0" y2="1">
          <stop stopColor="#94b7b9"/>
          <stop offset="1" stopColor="#d6c3a1"/>
        </linearGradient>
        <radialGradient id="doa-friend-skin" cx=".32" cy=".25" r=".78">
          <stop stopColor="#dfab76"/>
          <stop offset="1" stopColor="#af7751"/>
        </radialGradient>
      </defs>
      <g clipPath="url(#doa-friend-cloud)">
        <rect width="490" height="344" fill="url(#doa-friend-ambient)"/>
        <path d="M67 84 232 64 490 98V345H67z" fill="#d9b898"/>
        <path d="M292 80 417 90 490 120V344H292z" fill="#c2a080"/>
        <path d="M299 123h130v208H299z" fill="#73605a"/>
        <path d="M314 135h102v176H314z" fill="#916d51"/>
        <path d="M100 116 490 115l-27 49-382-3z" fill="#a25c49"/>
        <path d="m129 116 38 0-24 47h-43zm79 0h41l-17 47h-43zm89 0h39l-8 47h-41zm86 0h42l1 47h-42z" fill="#f2d9b1"/>
        <path d="M144 277h200v25H144zm14 24h16v36h-16zm157 0h15v36h-15z" fill="#855c43"/>
        <path d="M190 312q12-27 23-25h59q23 10 30 35l-18 24h-86z" fill="#3e4e5e"/>
        <path d="M201 223q32-27 77 4 20 18 13 61-30 28-84 4-20-14-6-69Z" fill="#b56b51" stroke="#45332c" strokeWidth="4"/>
        <path d="M215 219q36 19 56 4" fill="none" stroke="#904d3f" strokeWidth="6" strokeLinecap="round"/>
        <ellipse cx="237" cy="184" rx="63" ry="62" fill="url(#doa-friend-skin)" stroke="#362c29" strokeWidth="5"/>
        <path d="M174 180c-8-44 18-70 49-72 43-6 77 17 76 63-33 8-59 2-83-9-14 11-28 17-42 18Z" fill="#352921"/>
        <path d="m206 187 14 4m32 0 13-7m-32 32q6-7 13-2" stroke="#3b2a24" strokeWidth="4" strokeLinecap="round" fill="none"/>
        <circle cx="214" cy="200" r="3.5" fill="#352821"/>
        <circle cx="260" cy="199" r="3.5" fill="#352821"/>
        <path d="M277 241 269 255 256 232m-52 17 10 22 25 1" fill="none" stroke="#b67e56" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="228" y="251" width="23" height="35" rx="4" fill="#283b42" transform="rotate(20 240 269)"/>
        <path d="m231 259 13 4-5 17-13-4z" fill="#829da1"/>
        <path d="M0 311q58-9 104-35 24 33 101 68H0zm490 7q-53-26-110 23h110z" fill="#b5ab87"/>
      </g>
      <path d={cloud} fill="none" stroke="#fff1ce" strokeWidth="12" strokeLinejoin="round"/>
      <path d={cloud} fill="none" stroke="#e4c985" strokeWidth="2" strokeLinejoin="round"/>
      <circle cx="146" cy="344" r="14" fill="#fff1ce" stroke="#e4c985" strokeWidth="3"/>
      <circle cx="119" cy="367" r="10" fill="#fff1ce" stroke="#e4c985" strokeWidth="2"/>
      <circle cx="98" cy="387" r="6" fill="#fff1ce" stroke="#e4c985" strokeWidth="2"/>
    </svg>
  );
};
