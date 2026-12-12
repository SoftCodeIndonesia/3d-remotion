import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface HudCue {
  id: string;
  startFrame: number;
  endFrame: number;
  topText?: string;
  redBanner?: string;
  checkBadge?: boolean;
  topPx?: number;
  chapterBadge?: { label: string; title: string };
  locationPill?: { text: string; leftPct: number; topPct: number };
  arabicCallout?: { arabic: string; translation: string; source: string; bottomPx?: number };
  // Setau Kita Gamified Edutainment HUD (Section 3.2)
  statBar?: {
    label: string;
    valueText: string;
    fromPct: number;
    toPct: number;
    color?: string;
    leftPx?: number;
    bottomPx?: number;
  };
  stamp?: {
    text: string;
    color?: string;
    rotateDeg?: number;
    topPct?: number;
    leftPct?: number;
  };
  comicPop?: {
    text: string;
    color?: string;
    topPct?: number;
    leftPct?: number;
  };
  checklist?: {
    title?: string;
    items: Array<{ text: string; ok: boolean; delayFrames: number }>;
    leftPx?: number;
    topPx?: number;
  };
  debateCard?: {
    question: string;
    optionA: string;
    optionB: string;
  };
}

export interface HudOverlayProps {
  channelName?: string;
  channelMonogram?: string;
  channelSubtitle?: string;
  logoFile?: string | null;
  cues: HudCue[];
}

const TITLE_STYLE: React.CSSProperties = {
  fontFamily: '"Montserrat", "Poppins", "Arial Black", "Impact", sans-serif',
  fontWeight: 900,
  textTransform: 'uppercase',
  letterSpacing: '-0.02em',
  color: '#FFFFFF',
  WebkitTextStroke: '3.5px #0E0E0E',
  paintOrder: 'stroke fill',
  textShadow: '0 6px 16px rgba(0,0,0,0.62)',
  lineHeight: 1.06,
};

const RED_BANNER_STYLE: React.CSSProperties = {
  display: 'inline-block',
  background: 'linear-gradient(180deg, #DC2626 0%, #991B1B 100%)',
  border: '3.5px solid #121212',
  borderRadius: 14,
  padding: '8px 30px',
  boxShadow: '0 8px 22px rgba(0,0,0,0.52)',
  marginTop: 8,
};

/**
 * Loads the official Daily Iman logo image and cleanly keys out pure-white background
 * into a tight-cropped transparent data URL so it looks crisp on any 3D background.
 */
const OfficialLogoWatermark: React.FC<{ logoFile: string }> = ({ logoFile }) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [handle] = useState(() => delayRender('Processing official Daily Iman logo'));

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, w, h);
      const d = imageData.data;

      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          let a = 255;
          if (r > 246 && g > 246 && b > 246) {
            a = 0;
          } else if (r > 234 && g > 234 && b > 234 && Math.abs(r - b) < 8) {
            a = Math.max(0, Math.min(255, Math.round(((246 - Math.min(r, g, b)) / 12) * 255)));
          }
          d[i + 3] = a;
          if (a > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      ctx.putImageData(imageData, 0, 0);

      const pad = 8;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.max(1, Math.min(w - cx, maxX - minX + pad * 2));
      const ch = Math.max(1, Math.min(h - cy, maxY - minY + pad * 2));

      const out = document.createElement('canvas');
      out.width = cw;
      out.height = ch;
      out.getContext('2d')!.drawImage(c, cx, cy, cw, ch, 0, 0, cw, ch);
      setDataUrl(out.toDataURL('image/png'));
      continueRender(handle);
    };
    img.onerror = () => {
      continueRender(handle);
    };
    img.src = staticFile(logoFile);
  }, [logoFile, handle]);

  if (!dataUrl) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 26,
        right: 36,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 18, 28, 0.45)',
        padding: '10px 20px',
        borderRadius: 16,
        border: '1.5px solid rgba(255, 245, 230, 0.24)',
        backdropFilter: 'blur(5px)',
        boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
      }}
    >
      <img
        src={dataUrl}
        alt="Daily Iman"
        style={{
          height: 50,
          width: 'auto',
          display: 'block',
          filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.7))',
        }}
      />
    </div>
  );
};

/**
 * Full HD (1920x1080) Reusable HUD Overlay with Daily Iman watermark,
 * compact Setau Kita style titles, top-left Chapter Badge, and map/city Location Pills.
 */
export const HudOverlay: React.FC<HudOverlayProps> = ({
  logoFile = 'daily-iman-logo.jpg',
  cues,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const uiScale = width / 1920;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        transform: `scale(${uiScale})`,
        transformOrigin: 'top left',
        width: 1920,
        height: 1080,
      }}
    >
      {logoFile && <OfficialLogoWatermark logoFile={logoFile} />}

      {cues.map((cue) => {
        if (frame < cue.startFrame || frame >= cue.endFrame) return null;
        const localFrame = frame - cue.startFrame;
        const pop = spring({
          frame: localFrame,
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const fadeOut = interpolate(
          frame,
          [cue.endFrame - 6, cue.endFrame],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );

        return (
          <React.Fragment key={cue.id}>
            {/* Reference Image 2 style: Top-left Chapter Badge */}
            {cue.chapterBadge && (
              <div
                style={{
                  position: 'absolute',
                  top: 32,
                  left: 40,
                  display: 'flex',
                  alignItems: 'stretch',
                  opacity: fadeOut,
                  transform: `scale(${pop})`,
                  transformOrigin: 'top left',
                  border: '3px solid #111111',
                  borderRadius: 10,
                  overflow: 'hidden',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.48)',
                }}
              >
                <div
                  style={{
                    background: '#FACC15',
                    color: '#111111',
                    fontFamily: '"Montserrat", "Arial Black", sans-serif',
                    fontWeight: 900,
                    fontSize: 30,
                    padding: '10px 22px',
                    letterSpacing: '0.02em',
                  }}
                >
                  {cue.chapterBadge.label}
                </div>
                <div
                  style={{
                    background: 'rgba(17, 24, 39, 0.92)',
                    color: '#FFFFFF',
                    fontFamily: '"Montserrat", "Arial Black", sans-serif',
                    fontWeight: 800,
                    fontSize: 30,
                    padding: '10px 26px',
                    textTransform: 'uppercase',
                  }}
                >
                  {cue.chapterBadge.title}
                </div>
              </div>
            )}

            {/* Reference Image 1 style: Sleek Location Pill with Pointer */}
            {cue.locationPill && (
              <div
                style={{
                  position: 'absolute',
                  left: `${cue.locationPill.leftPct}%`,
                  top: `${cue.locationPill.topPct}%`,
                  transform: `translate(-50%, -100%) scale(${pop})`,
                  opacity: fadeOut,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    background: 'rgba(15, 23, 42, 0.88)',
                    border: '3px solid #F8FAFC',
                    borderRadius: 28,
                    padding: '10px 30px',
                    color: '#FFFFFF',
                    fontFamily: '"Montserrat", "Arial Black", sans-serif',
                    fontWeight: 900,
                    fontSize: 34,
                    letterSpacing: '0.03em',
                    boxShadow: '0 10px 24px rgba(0,0,0,0.55)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cue.locationPill.text}
                </div>
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: '14px solid transparent',
                    borderRight: '14px solid transparent',
                    borderTop: '16px solid #F8FAFC',
                    marginTop: -1,
                  }}
                />
              </div>
            )}

            {/* Reference Image 3 style: Compact Center Headline & Crimson Pill */}
            {(cue.topText || cue.redBanner) && (
              <div
                style={{
                  position: 'absolute',
                  top: cue.topPx ?? 28,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: fadeOut,
                  transform: `scale(${pop})`,
                }}
              >
                {cue.topText && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                    }}
                  >
                    <span style={{ ...TITLE_STYLE, fontSize: 68 }}>{cue.topText}</span>
                    {cue.checkBadge && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 64,
                          height: 64,
                          borderRadius: 14,
                          background: '#22C55E',
                          border: '4px solid #0E0E0E',
                          boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
                          color: '#FFFFFF',
                          fontSize: 42,
                          fontWeight: 900,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                )}

                {cue.redBanner && (
                  <div style={{ ...RED_BANNER_STYLE, transform: 'rotate(-1.0deg)' }}>
                    <span
                      style={{
                        ...TITLE_STYLE,
                        fontSize: 62,
                        WebkitTextStroke: '3px #0E0E0E',
                      }}
                    >
                      {cue.redBanner}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Golden Arabic Qur'an / Hadith Callout Card */}
            {cue.arabicCallout && (
              <div
                style={{
                  position: 'absolute',
                  bottom: cue.arabicCallout.bottomPx ?? 56,
                  left: '50%',
                  transform: `translateX(-50%) scale(${pop})`,
                  opacity: fadeOut,
                  maxWidth: 1380,
                  background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(17, 24, 39, 0.95) 100%)',
                  border: '3px solid #F59E0B',
                  borderRadius: 20,
                  padding: '22px 44px',
                  boxShadow: '0 14px 36px rgba(0,0,0,0.65), inset 0 0 18px rgba(245, 158, 11, 0.16)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 10,
                }}
              >
                <div
                  dir="rtl"
                  style={{
                    fontFamily: '"Geeza Pro", "Traditional Arabic", "Amiri", serif',
                    fontSize: 44,
                    fontWeight: 700,
                    color: '#FDE68A',
                    textShadow: '0 3px 10px rgba(0,0,0,0.75)',
                    lineHeight: 1.45,
                  }}
                >
                  {cue.arabicCallout.arabic}
                </div>
                <div
                  style={{
                    fontFamily: '"Montserrat", "Poppins", sans-serif',
                    fontSize: 25,
                    fontWeight: 600,
                    color: '#F8FAFC',
                    lineHeight: 1.35,
                  }}
                >
                  “{cue.arabicCallout.translation}”
                </div>
                <div
                  style={{
                    background: 'linear-gradient(90deg, #D97706, #F59E0B)',
                    color: '#111827',
                    fontFamily: '"Montserrat", "Arial Black", sans-serif',
                    fontSize: 18,
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                    padding: '4px 18px',
                    borderRadius: 999,
                    textTransform: 'uppercase',
                  }}
                >
                  {cue.arabicCallout.source}
                </div>
              </div>
            )}

            {/* Setau Kita #3: Game Stat / HP / Gauge Bar */}
            {cue.statBar && (() => {
              const span = Math.max(1, cue.endFrame - cue.startFrame);
              const prog = Math.min(1, Math.max(0, localFrame / Math.min(span, 48)));
              const pct = cue.statBar.fromPct + (cue.statBar.toPct - cue.statBar.fromPct) * prog;
              const barColor =
                cue.statBar.color ??
                (pct > 60 ? '#2ECC71' : pct > 30 ? '#FACC15' : '#E74C3C');
              return (
                <div
                  style={{
                    position: 'absolute',
                    left: cue.statBar.leftPx ?? 48,
                    bottom: cue.statBar.bottomPx ?? 56,
                    width: 520,
                    background: 'rgba(15, 23, 42, 0.88)',
                    border: '3px solid #F8FAFC',
                    borderRadius: 16,
                    padding: '16px 24px',
                    boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
                    opacity: fadeOut,
                    transform: `scale(${pop})`,
                    transformOrigin: 'bottom left',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 10,
                      fontFamily: '"Montserrat", "Arial Black", sans-serif',
                      fontWeight: 900,
                      fontSize: 22,
                      color: '#FFFFFF',
                      textTransform: 'uppercase',
                    }}
                  >
                    <span>{cue.statBar.label}</span>
                    <span style={{ color: '#FACC15' }}>{cue.statBar.valueText}</span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 22,
                      background: 'rgba(255,255,255,0.16)',
                      borderRadius: 999,
                      overflow: 'hidden',
                      border: '2px solid #0F172A',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.max(0, Math.min(100, pct))}%`,
                        height: '100%',
                        background: barColor,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Setau Kita #4: Red Rubber Stamp Slam */}
            {cue.stamp && (() => {
              const slam = interpolate(localFrame, [0, 5], [2.1, 1.0], {
                extrapolateRight: 'clamp',
              });
              const c = cue.stamp.color ?? '#DC2626';
              return (
                <div
                  style={{
                    position: 'absolute',
                    top: `${cue.stamp.topPct ?? 46}%`,
                    left: `${cue.stamp.leftPct ?? 50}%`,
                    transform: `translate(-50%, -50%) rotate(${cue.stamp.rotateDeg ?? -8}deg) scale(${slam})`,
                    opacity: fadeOut,
                    border: `8px solid ${c}`,
                    borderRadius: 16,
                    padding: '12px 38px',
                    background: 'rgba(15, 23, 42, 0.72)',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.55)',
                  }}
                >
                  <span
                    style={{
                      ...TITLE_STYLE,
                      fontSize: 64,
                      color: c === '#DC2626' ? '#FCA5A5' : '#FDE047',
                      WebkitTextStroke: '3px #0E0E0E',
                    }}
                  >
                    {cue.stamp.text}
                  </span>
                </div>
              );
            })()}

            {/* Setau Kita #5: Comic Onomatopoeia Pop (DUAR! / SREET! / WUUSSH!) */}
            {cue.comicPop && (() => {
              const jitterX = localFrame < 10 ? Math.sin(localFrame * 3.1) * 7 : 0;
              const jitterY = localFrame < 10 ? Math.cos(localFrame * 4.3) * 5 : 0;
              return (
                <div
                  style={{
                    position: 'absolute',
                    top: `${cue.comicPop.topPct ?? 36}%`,
                    left: `${cue.comicPop.leftPct ?? 50}%`,
                    transform: `translate(-50%, -50%) translate(${jitterX}px, ${jitterY}px) rotate(-6deg) scale(${pop * 1.08})`,
                    opacity: fadeOut,
                  }}
                >
                  <span
                    style={{
                      ...TITLE_STYLE,
                      fontSize: 96,
                      color: cue.comicPop.color ?? '#FACC15',
                      WebkitTextStroke: '5px #0E0E0E',
                      textShadow: '0 10px 24px rgba(0,0,0,0.72)',
                    }}
                  >
                    {cue.comicPop.text}
                  </span>
                </div>
              );
            })()}

            {/* Setau Kita #6: Staggered Step / Checklist Callout */}
            {cue.checklist && (
              <div
                style={{
                  position: 'absolute',
                  left: cue.checklist.leftPx ?? 48,
                  top: cue.checklist.topPx ?? 140,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  opacity: fadeOut,
                }}
              >
                {cue.checklist.title && (
                  <div
                    style={{
                      fontFamily: '"Montserrat", "Arial Black", sans-serif',
                      fontWeight: 900,
                      fontSize: 26,
                      color: '#FACC15',
                      WebkitTextStroke: '1.5px #0E0E0E',
                      paintOrder: 'stroke fill',
                      textTransform: 'uppercase',
                    }}
                  >
                    {cue.checklist.title}
                  </div>
                )}
                {cue.checklist.items.map((item, idx) => {
                  const itemLocal = localFrame - item.delayFrames;
                  if (itemLocal < 0) return null;
                  const itemPop = spring({
                    frame: itemLocal,
                    fps,
                    config: { damping: 14, stiffness: 200 },
                  });
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        background: 'rgba(15, 23, 42, 0.88)',
                        border: `3px solid ${item.ok ? '#22C55E' : '#EF4444'}`,
                        borderRadius: 12,
                        padding: '10px 22px',
                        transform: `scale(${itemPop})`,
                        transformOrigin: 'left center',
                        boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 28,
                          fontWeight: 900,
                          color: item.ok ? '#22C55E' : '#EF4444',
                        }}
                      >
                        {item.ok ? '✔' : '✖'}
                      </span>
                      <span
                        style={{
                          fontFamily: '"Montserrat", "Arial Black", sans-serif',
                          fontWeight: 800,
                          fontSize: 24,
                          color: '#FFFFFF',
                          textTransform: 'uppercase',
                        }}
                      >
                        {item.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Setau Kita #9: Binary Debate CTA Card */}
            {cue.debateCard && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 48,
                  left: '50%',
                  transform: `translateX(-50%) scale(${pop})`,
                  opacity: fadeOut,
                  width: 1480,
                  background: 'rgba(15, 23, 42, 0.92)',
                  border: '4px solid #FACC15',
                  borderRadius: 22,
                  padding: '22px 36px',
                  boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    fontFamily: '"Montserrat", "Arial Black", sans-serif',
                    fontWeight: 900,
                    fontSize: 30,
                    color: '#FACC15',
                    textTransform: 'uppercase',
                    textAlign: 'center',
                  }}
                >
                  {cue.debateCard.question}
                </div>
                <div style={{ display: 'flex', gap: 28, width: '100%', justifyContent: 'center' }}>
                  <div
                    style={{
                      flex: 1,
                      background: 'linear-gradient(180deg, #1D4ED8 0%, #1E3A8A 100%)',
                      border: '3px solid #FFFFFF',
                      borderRadius: 14,
                      padding: '14px 24px',
                      color: '#FFFFFF',
                      fontFamily: '"Montserrat", "Arial Black", sans-serif',
                      fontWeight: 900,
                      fontSize: 25,
                      textAlign: 'center',
                    }}
                  >
                    A. {cue.debateCard.optionA}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: 'linear-gradient(180deg, #B91C1C 0%, #7F1D1D 100%)',
                      border: '3px solid #FFFFFF',
                      borderRadius: 14,
                      padding: '14px 24px',
                      color: '#FFFFFF',
                      fontFamily: '"Montserrat", "Arial Black", sans-serif',
                      fontWeight: 900,
                      fontSize: 25,
                      textAlign: 'center',
                    }}
                  >
                    B. {cue.debateCard.optionB}
                  </div>
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
