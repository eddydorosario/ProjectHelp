'use client';

import { forwardRef } from 'react';
import { EMOTIONS } from './ide-data';
import type { EmotionKey } from './ide-data';

interface ExportCardProps {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
}

/*
  ExportCard is a hidden, fully-static DOM node used exclusively as the
  html2canvas capture target. It uses only inline styles (no Tailwind,
  no CSS custom properties, no backdrop-filter) so html2canvas renders it
  faithfully. It lives off-screen via position:fixed + visibility:hidden.
*/
const ExportCard = forwardRef<HTMLDivElement, ExportCardProps>(
  ({ emotionKey, message, bg }, ref) => {
    const emotion = EMOTIONS.find(e => e.key === emotionKey)!;
    const glow = emotion.glow;

    // Convert hex glow to rgb for inline rgba() usage
    function hexToRgb(hex: string) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `${r},${g},${b}`;
    }
    const rgb = hexToRgb(glow.startsWith('#') ? glow : '#62acff');

    return (
      <div
        ref={ref}
        style={{
          // Placed off-screen — never visible to user
          position: 'fixed' as const,
          left: '-9999px',
          top: '0',
          visibility: 'hidden',
          pointerEvents: 'none',
          zIndex: -1,
          // Card dimensions — 9:16 story format at 400px wide
          width: '400px',
          height: '711px',
          borderRadius: '24px',
          overflow: 'hidden',
          fontFamily: '-apple-system, "Inter", "Helvetica Neue", Arial, sans-serif',
        }}
      >
        {/* Background image */}
        <div style={{
          position: 'absolute',
          inset: '-8%',
          width: '116%',
          height: '116%',
          backgroundImage: `url(${bg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.35) saturate(1.4)',
        }} />

        {/* Dark gradient overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(170deg, rgba(4,6,10,0.88) 0%, rgba(4,6,10,0.45) 35%, rgba(4,6,10,0.45) 62%, rgba(4,6,10,0.92) 100%)`,
        }} />

        {/* Glow blob */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 70% 50% at 50% 62%, rgba(${rgb},0.26) 0%, transparent 70%)`,
        }} />

        {/* Subtle vignette */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, rgba(0,0,0,0.45) 100%)',
        }} />

        {/* Content */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '40px 36px',
        }}>
          {/* Top — branding */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              fontSize: '22px',
              fontWeight: '800',
              letterSpacing: '-0.02em',
              color: 'rgba(235,243,255,0.95)',
            }}>
              IDE 💙
            </div>
            <div style={{
              padding: '6px 14px',
              borderRadius: '100px',
              border: `1px solid rgba(${rgb},0.55)`,
              background: `rgba(${rgb},0.14)`,
              color: glow,
              fontSize: '13px',
              fontWeight: '700',
              letterSpacing: '0.02em',
            }}>
              {emotion.emoji} {emotion.label}
            </div>
          </div>

          {/* Center — emotion icon + quote */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '24px',
            padding: '32px 0',
            textAlign: 'center',
          }}>
            {/* Decorative top line */}
            <div style={{
              width: '48px',
              height: '2px',
              borderRadius: '2px',
              background: `linear-gradient(90deg, transparent, ${glow}, transparent)`,
              opacity: 0.7,
            }} />

            {/* Giant quote mark */}
            <div style={{
              fontSize: '72px',
              lineHeight: '0.7',
              color: `rgba(${rgb},0.25)`,
              fontFamily: 'Georgia, serif',
              fontWeight: '900',
              alignSelf: 'flex-start',
              marginLeft: '8px',
            }}>"</div>

            {/* Message */}
            <p style={{
              fontSize: '24px',
              fontWeight: '700',
              lineHeight: '1.5',
              color: 'rgba(235,243,255,0.97)',
              letterSpacing: '-0.015em',
              margin: 0,
              padding: '0 8px',
            }}>
              {message}
            </p>

            {/* Emoji */}
            <div style={{ fontSize: '40px', lineHeight: 1 }}>
              {emotion.emoji}
            </div>

            {/* Decorative bottom line */}
            <div style={{
              width: '48px',
              height: '2px',
              borderRadius: '2px',
              background: `linear-gradient(90deg, transparent, ${glow}, transparent)`,
              opacity: 0.7,
            }} />
          </div>

          {/* Bottom — project brand */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
            <div style={{
              height: '1px',
              width: '80%',
              background: `linear-gradient(90deg, transparent, rgba(${rgb},0.5), transparent)`,
              marginBottom: '12px',
            }} />
            <div style={{
              fontSize: '13px',
              fontWeight: '600',
              color: 'rgba(168,196,255,0.55)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase' as const,
            }}>
              by Project HELP
            </div>
            <div style={{
              fontSize: '12px',
              fontWeight: '500',
              color: 'rgba(168,196,255,0.35)',
              letterSpacing: '0.08em',
            }}>
              projecthelp.nl
            </div>
          </div>
        </div>
      </div>
    );
  }
);

ExportCard.displayName = 'ExportCard';
export default ExportCard;
