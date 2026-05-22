'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FLIP_CARDS, BACKGROUNDS, EMOTIONS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface FlipCardProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

/* ─────────────────────────────────────────────────────────
   SVG CARD ILLUSTRATIONS — cartoon youth / friendship vibes
   Each illustration is a self-contained SVG scene.
   ───────────────────────────────────────────────────────── */

// Illustration A — two friends dancing / celebrating
function IllustrationDance({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 260 360" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      {/* Background wash */}
      <rect width="260" height="360" fill={`${accent}12`} />
      {/* Confetti dots */}
      {[
        [30, 40, '#FFD700'], [80, 20, '#EC4899'], [190, 35, '#22D3EE'],
        [220, 70, '#F97316'], [50, 80, '#A78BFA'], [200, 110, '#FFD700'],
        [130, 15, '#EC4899'], [160, 60, '#22D3EE'], [240, 140, '#F97316'],
        [20, 150, '#A78BFA'], [245, 30, '#FFD700'],
      ].map(([cx, cy, fill], i) => (
        <circle key={i} cx={cx as number} cy={cy as number} r={4 + (i % 3) * 2} fill={fill as string} opacity={0.7} />
      ))}
      {/* Stars */}
      {[[60, 50], [200, 25], [240, 90], [30, 110]].map(([x, y], i) => (
        <text key={i} x={x} y={y} fontSize="14" fill="#FFD700" opacity={0.8} textAnchor="middle">✦</text>
      ))}

      {/* Person LEFT — dancing, arms up */}
      {/* Body */}
      <ellipse cx="82" cy="230" rx="22" ry="32" fill="#F97316" />
      {/* Head */}
      <circle cx="82" cy="188" r="22" fill="#FBBF24" />
      {/* Hair */}
      <ellipse cx="82" cy="170" rx="22" ry="10" fill="#1e1b18" />
      <ellipse cx="68" cy="174" rx="8" ry="5" fill="#1e1b18" />
      {/* Eyes */}
      <ellipse cx="75" cy="186" rx="4" ry="5" fill="#1e1b18" />
      <ellipse cx="90" cy="186" rx="4" ry="5" fill="#1e1b18" />
      <circle cx="76" cy="185" r="1.5" fill="white" />
      <circle cx="91" cy="185" r="1.5" fill="white" />
      {/* Smile */}
      <path d="M74 195 Q82 203 90 195" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Left arm up */}
      <path d="M62 215 Q40 190 28 165" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Right arm out */}
      <path d="M102 215 Q120 205 134 215" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Legs */}
      <path d="M70 258 Q60 285 52 305" stroke="#F97316" strokeWidth="12" strokeLinecap="round" />
      <path d="M94 258 Q105 285 115 295" stroke="#F97316" strokeWidth="12" strokeLinecap="round" />
      {/* Shoes */}
      <ellipse cx="50" cy="308" rx="12" ry="6" fill="#1e1b18" />
      <ellipse cx="117" cy="298" rx="12" ry="6" fill="#1e1b18" />
      {/* Stars around */}
      <text x="25" y="162" fontSize="18" fill={accent} opacity="0.9">✨</text>

      {/* Person RIGHT — jumping / cheering */}
      {/* Body */}
      <ellipse cx="178" cy="225" rx="22" ry="30" fill="#22D3EE" />
      {/* Head */}
      <circle cx="178" cy="184" r="22" fill="#FBBF24" />
      {/* Hair — curly */}
      <ellipse cx="178" cy="165" rx="22" ry="9" fill="#92400e" />
      <circle cx="160" cy="170" r="7" fill="#92400e" />
      <circle cx="196" cy="170" r="7" fill="#92400e" />
      <circle cx="169" cy="163" r="6" fill="#92400e" />
      <circle cx="187" cy="163" r="6" fill="#92400e" />
      {/* Eyes closed happy */}
      <path d="M170 184 Q174 179 178 184" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M182 184 Q186 179 190 184" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Big smile */}
      <path d="M168 196 Q178 207 188 196" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Both arms up */}
      <path d="M158 210 Q138 185 126 158" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      <path d="M198 210 Q218 185 230 158" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Legs spread — jumping */}
      <path d="M166 252 Q152 278 140 295" stroke="#22D3EE" strokeWidth="12" strokeLinecap="round" />
      <path d="M190 252 Q204 278 216 295" stroke="#22D3EE" strokeWidth="12" strokeLinecap="round" />
      {/* Shoes */}
      <ellipse cx="138" cy="298" rx="12" ry="6" fill="#1e1b18" />
      <ellipse cx="218" cy="298" rx="12" ry="6" fill="#1e1b18" />
      <text x="222" y="158" fontSize="18" fill={accent} opacity="0.9">✨</text>

      {/* Ground glow */}
      <ellipse cx="130" cy="318" rx="90" ry="14" fill={accent} opacity={0.12} />

      {/* Bottom text */}
      <text x="130" y="345" fontSize="13" fontWeight="700" fill="rgba(235,243,255,0.7)" textAnchor="middle" fontFamily="-apple-system, Inter, sans-serif">Samen vieren!</text>
    </svg>
  );
}

// Illustration B — solo dancer, music vibes
function IllustrationGroove({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 260 360" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect width="260" height="360" fill={`${accent}10`} />
      {/* Music notes */}
      {[
        [40, 60, '#EC4899', 20], [195, 80, '#22D3EE', 16],
        [220, 40, '#FFD700', 22], [60, 100, '#A78BFA', 14],
        [200, 130, '#F97316', 18],
      ].map(([x, y, fill, size], i) => (
        <text key={i} x={x as number} y={y as number} fontSize={size as number} fill={fill as string} opacity={0.75} textAnchor="middle">♪</text>
      ))}
      <text x="165" y="55" fontSize="24" fill="#FFD700" opacity={0.8} textAnchor="middle">♫</text>

      {/* Headphones on head */}
      {/* Head */}
      <circle cx="130" cy="175" r="38" fill="#FBBF24" />
      {/* Hair — high top fade style */}
      <ellipse cx="130" cy="147" rx="36" ry="14" fill="#1e1b18" />
      <rect x="100" y="136" width="60" height="20" rx="8" fill="#1e1b18" />
      <ellipse cx="130" cy="136" rx="28" ry="22" fill="#1e1b18" />
      {/* Headphone band */}
      <path d="M97 165 Q95 148 130 145 Q165 148 163 165" stroke="#374151" strokeWidth="8" strokeLinecap="round" fill="none" />
      <ellipse cx="96" cy="169" rx="9" ry="11" fill="#374151" />
      <ellipse cx="164" cy="169" rx="9" ry="11" fill="#374151" />
      <ellipse cx="96" cy="169" rx="5" ry="6" fill={accent} opacity={0.8} />
      <ellipse cx="164" cy="169" rx="5" ry="6" fill={accent} opacity={0.8} />
      {/* Eyes — cool half-squint */}
      <path d="M117 174 Q121 170 126 174" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M134 174 Q138 170 144 174" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Smile + cheeks */}
      <path d="M118 186 Q130 198 142 186" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="112" cy="185" r="6" fill="#F87171" opacity={0.45} />
      <circle cx="148" cy="185" r="6" fill="#F87171" opacity={0.45} />

      {/* Body — streetwear hoodie */}
      <ellipse cx="130" cy="258" rx="34" ry="42" fill="#7C3AED" />
      <rect x="108" y="214" width="44" height="55" rx="4" fill="#7C3AED" />
      {/* Hood string detail */}
      <path d="M122 215 L118 232 M138 215 L142 232" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeLinecap="round" />
      {/* Left arm bent — snapping fingers */}
      <path d="M98 230 Q72 220 60 235" stroke="#FBBF24" strokeWidth="12" strokeLinecap="round" />
      <circle cx="56" cy="237" r="8" fill="#FBBF24" />
      {/* Right arm out side */}
      <path d="M162 230 Q188 215 204 228" stroke="#FBBF24" strokeWidth="12" strokeLinecap="round" />
      <circle cx="207" cy="230" r="8" fill="#FBBF24" />
      {/* Legs — step */}
      <path d="M116 296 Q105 318 95 335" stroke="#4B5563" strokeWidth="14" strokeLinecap="round" />
      <path d="M144 296 Q158 318 168 330" stroke="#4B5563" strokeWidth="14" strokeLinecap="round" />
      <ellipse cx="92" cy="338" rx="14" ry="7" fill="#22D3EE" />
      <ellipse cx="170" cy="333" rx="14" ry="7" fill="#22D3EE" />

      {/* Sound wave rings */}
      {[1, 2, 3].map(n => (
        <circle key={n} cx="130" cy="175" r={50 + n * 22} fill="none" stroke={accent} strokeWidth="1" opacity={0.1 + n * 0.04} />
      ))}

      <ellipse cx="130" cy="348" rx="80" ry="10" fill={accent} opacity={0.1} />
      <text x="130" y="345" fontSize="13" fontWeight="700" fill="rgba(235,243,255,0.7)" textAnchor="middle" fontFamily="-apple-system, Inter, sans-serif">In jouw eigen ritme 🎵</text>
    </svg>
  );
}

// Illustration C — three friends hugging / group hug
function IllustrationSquad({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 260 360" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect width="260" height="360" fill={`${accent}10`} />
      {/* Background hearts */}
      {[[40, 50], [210, 40], [225, 100], [35, 130], [130, 30], [180, 75]].map(([x, y], i) => (
        <text key={i} x={x} y={y} fontSize={12 + (i % 3) * 4} fill={i % 2 === 0 ? '#EC4899' : '#F97316'} opacity={0.55} textAnchor="middle">♥</text>
      ))}

      {/* Person LEFT */}
      <ellipse cx="62" cy="248" rx="24" ry="34" fill="#EC4899" />
      <circle cx="62" cy="202" r="24" fill="#FBBF24" />
      {/* Ponytail hair */}
      <ellipse cx="62" cy="183" rx="24" ry="10" fill="#92400e" />
      <path d="M82 186 Q95 178 90 198" stroke="#92400e" strokeWidth="8" strokeLinecap="round" />
      {/* Eyes */}
      <ellipse cx="54" cy="200" rx="4" ry="5" fill="#1e1b18" />
      <ellipse cx="70" cy="200" rx="4" ry="5" fill="#1e1b18" />
      <circle cx="55" cy="199" r="1.5" fill="white" />
      <circle cx="71" cy="199" r="1.5" fill="white" />
      {/* Smile */}
      <path d="M54 210 Q62 218 70 210" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="48" cy="209" r="5" fill="#F87171" opacity={0.4} />
      <circle cx="76" cy="209" r="5" fill="#F87171" opacity={0.4} />
      {/* Arm around middle person */}
      <path d="M84 232 Q104 225 120 230" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Left arm */}
      <path d="M42 232 Q22 225 14 240" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Legs */}
      <path d="M50 278 Q42 302 36 318" stroke="#EC4899" strokeWidth="11" strokeLinecap="round" />
      <path d="M74 278 Q80 302 86 316" stroke="#EC4899" strokeWidth="11" strokeLinecap="round" />
      <ellipse cx="34" cy="321" rx="11" ry="5" fill="#1e1b18" />
      <ellipse cx="88" cy="319" rx="11" ry="5" fill="#1e1b18" />

      {/* Person MIDDLE — taller, center */}
      <ellipse cx="130" cy="240" rx="26" ry="38" fill="#22D3EE" />
      <circle cx="130" cy="190" r="26" fill="#FBBF24" />
      {/* Afro */}
      <circle cx="130" cy="170" r="26" fill="#1e1b18" />
      <circle cx="112" cy="176" r="10" fill="#1e1b18" />
      <circle cx="148" cy="176" r="10" fill="#1e1b18" />
      <circle cx="120" cy="165" r="10" fill="#1e1b18" />
      <circle cx="140" cy="165" r="10" fill="#1e1b18" />
      {/* Big happy eyes */}
      <circle cx="121" cy="190" r="6" fill="#1e1b18" />
      <circle cx="139" cy="190" r="6" fill="#1e1b18" />
      <circle cx="122" cy="189" r="2" fill="white" />
      <circle cx="140" cy="189" r="2" fill="white" />
      {/* Wide smile */}
      <path d="M118 204 Q130 217 142 204" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Legs */}
      <path d="M116 274 Q108 300 100 318" stroke="#22D3EE" strokeWidth="12" strokeLinecap="round" />
      <path d="M144 274 Q152 300 160 318" stroke="#22D3EE" strokeWidth="12" strokeLinecap="round" />
      <ellipse cx="98" cy="321" rx="12" ry="6" fill="#1e1b18" />
      <ellipse cx="162" cy="321" rx="12" ry="6" fill="#1e1b18" />

      {/* Person RIGHT */}
      <ellipse cx="198" cy="248" rx="24" ry="34" fill="#F97316" />
      <circle cx="198" cy="202" r="24" fill="#FBBF24" />
      {/* Short hair */}
      <ellipse cx="198" cy="183" rx="24" ry="9" fill="#374151" />
      <ellipse cx="184" cy="188" rx="8" ry="5" fill="#374151" />
      {/* Eyes */}
      <ellipse cx="190" cy="200" rx="4" ry="5" fill="#1e1b18" />
      <ellipse cx="206" cy="200" rx="4" ry="5" fill="#1e1b18" />
      <circle cx="191" cy="199" r="1.5" fill="white" />
      <circle cx="207" cy="199" r="1.5" fill="white" />
      {/* Smile */}
      <path d="M190 210 Q198 218 206 210" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="184" cy="209" r="5" fill="#F87171" opacity={0.4} />
      <circle cx="212" cy="209" r="5" fill="#F87171" opacity={0.4} />
      {/* Arm around middle */}
      <path d="M176 232 Q158 226 142 230" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Right arm */}
      <path d="M218 232 Q238 226 246 240" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
      {/* Legs */}
      <path d="M186 278 Q178 302 172 318" stroke="#F97316" strokeWidth="11" strokeLinecap="round" />
      <path d="M210 278 Q218 302 224 318" stroke="#F97316" strokeWidth="11" strokeLinecap="round" />
      <ellipse cx="170" cy="321" rx="11" ry="5" fill="#1e1b18" />
      <ellipse cx="226" cy="321" rx="11" ry="5" fill="#1e1b18" />

      {/* Ground glow */}
      <ellipse cx="130" cy="330" rx="105" ry="12" fill={accent} opacity={0.1} />
      <text x="130" y="350" fontSize="13" fontWeight="700" fill="rgba(235,243,255,0.7)" textAnchor="middle" fontFamily="-apple-system, Inter, sans-serif">Samen staan we sterk 🤝</text>
    </svg>
  );
}

// Illustration D — basketball celebration / fist pump
function IllustrationCelebration({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 260 360" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect width="260" height="360" fill={`${accent}10`} />
      {/* Stars + sparks */}
      {[[30, 45], [200, 30], [230, 85], [50, 100], [210, 120]].map(([x, y], i) => (
        <text key={i} x={x} y={y} fontSize={16 + (i % 2) * 6} fill={['#FFD700','#F97316','#22D3EE','#EC4899','#A78BFA'][i]} opacity={0.8} textAnchor="middle">★</text>
      ))}
      <text x="130" y="38" fontSize="22" fill="#FFD700" opacity={0.9} textAnchor="middle">🏆</text>

      {/* Basketball */}
      <circle cx="195" cy="95" r="28" fill="#F97316" />
      <path d="M168 95 Q195 82 222 95" stroke="#92400e" strokeWidth="2.5" fill="none" />
      <path d="M168 95 Q195 108 222 95" stroke="#92400e" strokeWidth="2.5" fill="none" />
      <path d="M195 67 Q182 95 195 123" stroke="#92400e" strokeWidth="2.5" fill="none" />
      <path d="M195 67 Q208 95 195 123" stroke="#92400e" strokeWidth="2.5" fill="none" />

      {/* Person — fist pump, big energy */}
      {/* Body */}
      <ellipse cx="110" cy="248" rx="28" ry="38" fill="#7C3AED" />
      {/* Head */}
      <circle cx="110" cy="192" r="30" fill="#FBBF24" />
      {/* Hair — locs/twists */}
      <ellipse cx="110" cy="168" rx="30" ry="12" fill="#1e1b18" />
      {[85, 95, 110, 125, 135].map((x, i) => (
        <path key={i} d={`M${x} 168 Q${x - 2 + i} 155 ${x + 1} 148`} stroke="#1e1b18" strokeWidth="5" strokeLinecap="round" />
      ))}
      {/* Big open mouth smile */}
      <path d="M96 200 Q110 215 124 200" stroke="#1e1b18" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M97 201 Q110 214 123 201" fill="white" />
      <path d="M97 208 Q110 214 123 208" fill="#F87171" opacity={0.5} />
      {/* Eyes — excited wide */}
      <circle cx="100" cy="188" r="6.5" fill="#1e1b18" />
      <circle cx="120" cy="188" r="6.5" fill="#1e1b18" />
      <circle cx="101" cy="187" r="2.5" fill="white" />
      <circle cx="121" cy="187" r="2.5" fill="white" />
      {/* Eyebrows raised */}
      <path d="M94 179 Q100 175 107 178" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M113 178 Q120 175 126 179" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Cheek blush */}
      <circle cx="90" cy="200" r="7" fill="#F87171" opacity={0.35} />
      <circle cx="130" cy="200" r="7" fill="#F87171" opacity={0.35} />
      {/* Right arm — fist pump UP */}
      <path d="M136 228 Q148 200 156 168" stroke="#FBBF24" strokeWidth="12" strokeLinecap="round" />
      {/* Fist */}
      <rect x="148" y="154" width="22" height="18" rx="7" fill="#FBBF24" />
      {/* Left arm out */}
      <path d="M84 228 Q64 220 48 235" stroke="#FBBF24" strokeWidth="12" strokeLinecap="round" />
      <circle cx="44" cy="238" r="9" fill="#FBBF24" />
      {/* Legs — stride */}
      <path d="M95 282 Q80 310 68 328" stroke="#4B5563" strokeWidth="13" strokeLinecap="round" />
      <path d="M125 282 Q140 308 152 326" stroke="#4B5563" strokeWidth="13" strokeLinecap="round" />
      <ellipse cx="65" cy="332" rx="13" ry="6" fill="#F97316" />
      <ellipse cx="155" cy="330" rx="13" ry="6" fill="#F97316" />

      {/* Energy lines */}
      {[-30, -15, 0, 15, 30].map((a, i) => (
        <line key={i}
          x1={159 + Math.cos((a - 60) * Math.PI / 180) * 5}
          y1={162 + Math.sin((a - 60) * Math.PI / 180) * 5}
          x2={159 + Math.cos((a - 60) * Math.PI / 180) * 22}
          y2={162 + Math.sin((a - 60) * Math.PI / 180) * 22}
          stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" opacity={0.7}
        />
      ))}

      <ellipse cx="110" cy="342" rx="85" ry="11" fill={accent} opacity={0.1} />
      <text x="110" y="356" fontSize="13" fontWeight="700" fill="rgba(235,243,255,0.7)" textAnchor="middle" fontFamily="-apple-system, Inter, sans-serif">Je bent een kampioen! 🏆</text>
    </svg>
  );
}

// Illustration E — hopeful silhouette, sunrise / new beginning
function IllustrationHope({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 260 360" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <rect width="260" height="360" fill={`${accent}08`} />
      {/* Sunrise rays */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 - 90) * Math.PI / 180;
        const r1 = 60; const r2 = 105;
        return (
          <line key={i}
            x1={130 + r1 * Math.cos(angle)} y1={170 + r1 * Math.sin(angle)}
            x2={130 + r2 * Math.cos(angle)} y2={170 + r2 * Math.sin(angle)}
            stroke={accent} strokeWidth={i % 3 === 0 ? 2.5 : 1.5} opacity={0.2}
          />
        );
      })}
      {/* Sun */}
      <circle cx="130" cy="170" r="48" fill={accent} opacity={0.15} />
      <circle cx="130" cy="170" r="34" fill={accent} opacity={0.25} />
      <circle cx="130" cy="170" r="22" fill={accent} opacity={0.4} />

      {/* Ground */}
      <ellipse cx="130" cy="310" rx="110" ry="20" fill={accent} opacity={0.08} />
      <rect x="10" y="295" width="240" height="30" rx="4" fill={accent} opacity={0.05} />

      {/* Person — arms wide open, facing sun */}
      {/* Body */}
      <ellipse cx="130" cy="258" rx="20" ry="30" fill="#4B5563" />
      {/* Head */}
      <circle cx="130" cy="220" r="22" fill="#FBBF24" />
      {/* Hair */}
      <ellipse cx="130" cy="202" rx="22" ry="9" fill="#1e1b18" />
      {/* Peaceful closed eyes */}
      <path d="M121 219 Q125 215 129 219" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M131 219 Q135 215 139 219" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Gentle smile */}
      <path d="M122 228 Q130 235 138 228" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Both arms stretched wide — open to world */}
      <path d="M112 248 Q80 235 52 242" stroke="#FBBF24" strokeWidth="11" strokeLinecap="round" />
      <path d="M148 248 Q180 235 208 242" stroke="#FBBF24" strokeWidth="11" strokeLinecap="round" />
      {/* Hands open */}
      <circle cx="48" cy="243" r="9" fill="#FBBF24" />
      <circle cx="212" cy="243" r="9" fill="#FBBF24" />
      {/* Legs */}
      <path d="M120 284 Q113 306 108 322" stroke="#4B5563" strokeWidth="11" strokeLinecap="round" />
      <path d="M140 284 Q147 306 152 322" stroke="#4B5563" strokeWidth="11" strokeLinecap="round" />
      <ellipse cx="105" cy="325" rx="12" ry="5.5" fill="#1e1b18" />
      <ellipse cx="155" cy="325" rx="12" ry="5.5" fill="#1e1b18" />

      {/* Floating small hearts + stars */}
      {[[58, 235, '♥', '#EC4899'], [202, 235, '♥', '#EC4899'], [42, 260, '✦', '#FFD700'], [218, 260, '✦', '#FFD700']].map(([x, y, sym, fill], i) => (
        <text key={i} x={x as number} y={y as number} fontSize="13" fill={fill as string} opacity={0.7} textAnchor="middle">{sym as string}</text>
      ))}

      <text x="130" y="352" fontSize="13" fontWeight="700" fill="rgba(235,243,255,0.7)" textAnchor="middle" fontFamily="-apple-system, Inter, sans-serif">Jouw moment begint nu ✨</text>
    </svg>
  );
}

const ILLUSTRATIONS = [IllustrationDance, IllustrationGroove, IllustrationSquad, IllustrationCelebration, IllustrationHope];

/* ─────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────── */
export default function FlipCard({ onResult, onBack }: FlipCardProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const cardData = useRef(randomFrom(FLIP_CARDS));
  const IllustrationComponent = useRef(randomFrom(ILLUSTRATIONS));
  const [flipped, setFlipped] = useState(false);
  const emotion = EMOTIONS.find(e => e.key === cardData.current.emotionKey)!;

  function handleFlip() {
    if (!flipped) setFlipped(true);
  }

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 12, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Ambient glow pulse when flipped */}
      <AnimatePresence>
        {flipped && (
          <motion.div
            className="ide-glow-spot"
            style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, ${emotion.glow}28 0%, transparent 70%)` }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      <div className="ide-flip-inner">
        {/* Header */}
        <motion.div
          className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🃏 Mysterie kaart</span>
        </motion.div>

        {/* Prompt */}
        <motion.p
          className="ide-flip-prompt"
          key={flipped ? 'after' : 'before'}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {flipped ? 'Jouw boodschap:' : 'Tik op de kaart om te onthullen'}
        </motion.p>

        {/* 3D flip card */}
        <motion.div
          className="ide-flip-scene"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleFlip}
          style={{ cursor: flipped ? 'default' : 'pointer' }}
        >
          <motion.div
            className="ide-flip-card-3d"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* ── FRONT — cartoon illustration ── */}
            <div
              className="ide-flip-face ide-flip-front ide-flip-front-cartoon"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              {/* Gradient bg layer */}
              <div className="ide-flip-front-bg" />

              {/* Pulsing border glow */}
              <motion.div
                className="ide-flip-front-border-glow"
                animate={{ opacity: [0.4, 0.85, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Illustration fills the card */}
              <div className="ide-flip-illustration">
                <IllustrationComponent.current accent="#62acff" />
              </div>

              {/* Bottom "tap" hint badge */}
              {!flipped && (
                <motion.div
                  className="ide-flip-tap-badge"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  Tik om te onthullen ✨
                </motion.div>
              )}
            </div>

            {/* ── BACK — quote reveal ── */}
            <div
              className="ide-flip-face ide-flip-back"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                borderColor: `${emotion.glow}55`,
                boxShadow: `0 0 48px ${emotion.glow}33`,
              }}
            >
              <motion.div
                className="ide-flip-back-glow"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${emotion.glow}22 0%, transparent 70%)` }}
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="ide-flip-back-content">
                <motion.span
                  className="ide-flip-back-emoji"
                  initial={{ scale: 0.5 }}
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ delay: 0.8, duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {emotion.emoji}
                </motion.span>
                <p className="ide-flip-back-quote">"{cardData.current.quote}"</p>
                <div
                  className="ide-flip-back-divider"
                  style={{ background: `linear-gradient(90deg, transparent, ${emotion.glow}, transparent)` }}
                />
                <span className="ide-flip-back-brand">IDE 💙 by Project HELP</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* CTA after reveal */}
        <AnimatePresence>
          {flipped && (
            <motion.button
              className="ide-btn-primary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.45 }}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.03 }}
              onClick={() => onResult(cardData.current.emotionKey, cardData.current.quote)}
            >
              Bewaar dit moment
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
