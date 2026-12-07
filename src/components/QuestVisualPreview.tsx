import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { AccentTone, QuestItem } from '../data/guildData';

interface QuestVisualPreviewProps {
  quest: QuestItem;
  compact?: boolean;
}

const ACCENT_PALETTE: Record<
  AccentTone,
  { primary: string; secondary: string; glow: string; stroke: string }
> = {
  gold: {
    primary: '#EAB949',
    secondary: '#FDE68A',
    glow: 'rgba(234, 185, 73, 0.24)',
    stroke: 'rgba(234, 185, 73, 0.45)',
  },
  violet: {
    primary: '#9D6BFF',
    secondary: '#DDD6FE',
    glow: 'rgba(157, 107, 255, 0.26)',
    stroke: 'rgba(157, 107, 255, 0.48)',
  },
  blue: {
    primary: '#38BDF8',
    secondary: '#BAE6FD',
    glow: 'rgba(56, 189, 248, 0.24)',
    stroke: 'rgba(56, 189, 248, 0.48)',
  },
};

export function QuestVisualPreview({ quest, compact = false }: QuestVisualPreviewProps) {
  const palette = ACCENT_PALETTE[quest.visualAccent];
  const isVideo = quest.mediaKind === 'วิดีโอสาธิต';
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(28);

  useEffect(() => {
    setIsPlaying(false);
    setProgress(28);
  }, [quest.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 bg-[#080C17] ${
        compact ? 'aspect-[16/10]' : 'aspect-[16/9]'
      }`}
    >
      {/* Subtle radial aura */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 22% 20%, ${palette.glow}, transparent 58%), radial-gradient(circle at 82% 84%, rgba(157,107,255,0.14), transparent 52%)`,
        }}
      />

      {/* Bespoke vector artwork matched to quest visualType */}
      <svg
        viewBox="0 0 640 360"
        className="relative h-full w-full"
        role="img"
        aria-label={`ภาพตัวอย่างผลงาน ${quest.title}`}
      >
        <defs>
          <pattern
            id={`grid-${quest.id}`}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(148,163,184,0.08)"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id={`grad-${quest.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.primary} stopOpacity="0.95" />
            <stop offset="100%" stopColor={palette.secondary} stopOpacity="0.35" />
          </linearGradient>
        </defs>

        <rect width="640" height="360" fill={`url(#grid-${quest.id})`} />

        {quest.visualType === 'web-app' && (
          <g>
            {/* App window frame */}
            <rect
              x="64"
              y="44"
              width="512"
              height="272"
              rx="14"
              fill="#0E1426"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <line x1="64" y1="84" x2="576" y2="84" stroke="rgba(255,255,255,0.08)" />
            <circle cx="92" cy="64" r="5" fill={palette.primary} opacity="0.85" />
            <circle cx="110" cy="64" r="5" fill="#94A3B8" opacity="0.4" />
            <circle cx="128" cy="64" r="5" fill="#94A3B8" opacity="0.4" />
            <rect x="172" y="57" width="180" height="14" rx="4" fill="rgba(255,255,255,0.06)" />
            {/* Sidebar */}
            <rect x="82" y="102" width="112" height="196" rx="8" fill="#131B31" />
            <rect x="96" y="120" width="76" height="10" rx="3" fill={palette.primary} opacity="0.8" />
            <rect x="96" y="144" width="64" height="8" rx="3" fill="rgba(226,232,240,0.22)" />
            <rect x="96" y="164" width="82" height="8" rx="3" fill="rgba(226,232,240,0.16)" />
            <rect x="96" y="184" width="58" height="8" rx="3" fill="rgba(226,232,240,0.16)" />
            {/* Analytics chart blocks */}
            <rect x="210" y="102" width="348" height="96" rx="10" fill="#131B31" />
            <path
              d="M 230 176 L 278 152 L 328 162 L 382 126 L 442 138 L 532 114"
              fill="none"
              stroke={palette.primary}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[230, 278, 328, 382, 442, 532].map((cx, i) => {
              const ys = [176, 152, 162, 126, 138, 114];
              return (
                <circle
                  key={cx}
                  cx={cx}
                  cy={ys[i]}
                  r="4.5"
                  fill="#070911"
                  stroke={palette.secondary}
                  strokeWidth="2"
                />
              );
            })}
            {/* Lower schedule cards */}
            <rect x="210" y="212" width="166" height="86" rx="10" fill="#131B31" />
            <rect x="226" y="230" width="90" height="9" rx="3" fill={palette.secondary} opacity="0.7" />
            <rect x="226" y="250" width="128" height="7" rx="3" fill="rgba(226,232,240,0.2)" />
            <rect x="226" y="268" width="102" height="7" rx="3" fill="rgba(226,232,240,0.14)" />

            <rect x="392" y="212" width="166" height="86" rx="10" fill="#131B31" />
            <rect x="408" y="230" width="104" height="9" rx="3" fill={palette.primary} opacity="0.75" />
            <rect x="408" y="250" width="122" height="7" rx="3" fill="rgba(226,232,240,0.2)" />
            <rect x="408" y="268" width="84" height="7" rx="3" fill="rgba(226,232,240,0.14)" />
          </g>
        )}

        {quest.visualType === 'game-engine' && (
          <g>
            {/* Isometric / grid pathfinding maze */}
            <rect
              x="86"
              y="46"
              width="468"
              height="268"
              rx="14"
              fill="#0C1120"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Grid cells */}
            {Array.from({ length: 10 }).map((_, col) =>
              Array.from({ length: 5 }).map((__, row) => {
                const isWall =
                  (col === 2 && row >= 1 && row <= 3) ||
                  (col === 5 && row >= 0 && row <= 2) ||
                  (col === 7 && row >= 2 && row <= 4);
                const isPath =
                  (col === 0 && row === 2) ||
                  (col === 1 && row === 2) ||
                  (col === 1 && row === 0) ||
                  (col === 1 && row === 1) ||
                  (col === 2 && row === 0) ||
                  (col === 3 && row === 0) ||
                  (col === 3 && row === 1) ||
                  (col === 3 && row === 2) ||
                  (col === 3 && row === 3) ||
                  (col === 4 && row === 3) ||
                  (col === 5 && row === 3) ||
                  (col === 6 && row === 3) ||
                  (col === 6 && row === 2) ||
                  (col === 6 && row === 1) ||
                  (col === 7 && row === 1) ||
                  (col === 8 && row === 1) ||
                  (col === 9 && row === 1);
                return (
                  <rect
                    key={`${col}-${row}`}
                    x={112 + col * 42}
                    y={74 + row * 42}
                    width="36"
                    height="36"
                    rx="6"
                    fill={
                      isWall
                        ? '#1F2942'
                        : isPath
                        ? palette.glow
                        : 'rgba(255,255,255,0.03)'
                    }
                    stroke={
                      isPath
                        ? palette.primary
                        : isWall
                        ? 'rgba(148,163,184,0.22)'
                        : 'rgba(148,163,184,0.08)'
                    }
                    strokeWidth={isPath ? 1.4 : 1}
                  />
                );
              })
            )}
            {/* Start & Goal gems */}
            <circle cx="130" cy="176" r="10" fill="#38BDF8" />
            <polygon points="508,122 518,134 508,146 498,134" fill="#EAB949" />
          </g>
        )}

        {quest.visualType === 'ui-interface' && (
          <g>
            {/* Three floating mobile/tablet UI artboards */}
            <rect
              x="92"
              y="62"
              width="148"
              height="244"
              rx="18"
              fill="#0F1629"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="1.5"
            />
            <rect x="110" y="88" width="112" height="62" rx="10" fill={palette.glow} />
            <rect x="110" y="164" width="84" height="10" rx="3" fill="rgba(226,232,240,0.45)" />
            <rect x="110" y="184" width="112" height="8" rx="3" fill="rgba(226,232,240,0.16)" />
            <rect x="110" y="206" width="112" height="36" rx="8" fill="#18223C" />
            <rect x="110" y="252" width="112" height="36" rx="8" fill="#18223C" />

            <rect
              x="246"
              y="38"
              width="168"
              height="282"
              rx="20"
              fill="#121A30"
              stroke={palette.primary}
              strokeWidth="2"
            />
            <circle cx="330" cy="112" r="34" fill={palette.glow} stroke={palette.primary} strokeWidth="1.5" />
            <path
              d="M 326 94 L 315 114 L 328 114 L 322 132 L 344 108 L 331 108 Z"
              fill={palette.secondary}
            />
            <rect x="272" y="166" width="116" height="12" rx="4" fill="#E6EBF5" opacity="0.85" />
            <rect x="284" y="188" width="92" height="8" rx="3" fill="rgba(226,232,240,0.28)" />
            <rect x="268" y="218" width="124" height="34" rx="10" fill={palette.primary} opacity="0.88" />
            <rect x="268" y="264" width="58" height="34" rx="8" fill="#1B2541" />
            <rect x="334" y="264" width="58" height="34" rx="8" fill="#1B2541" />

            <rect
              x="420"
              y="72"
              width="136"
              height="226"
              rx="16"
              fill="#0F1629"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="1.5"
            />
            <circle cx="456" cy="116" r="16" fill="#EAB949" opacity="0.85" />
            <circle cx="488" cy="116" r="16" fill="#9D6BFF" opacity="0.85" />
            <circle cx="520" cy="116" r="16" fill="#38BDF8" opacity="0.85" />
            <rect x="440" y="152" width="96" height="58" rx="10" fill="#17213B" />
            <rect x="440" y="222" width="96" height="54" rx="10" fill="#17213B" />
          </g>
        )}

        {quest.visualType === 'iot-blueprint' && (
          <g>
            {/* Technical arcane-hardware schematic */}
            <rect
              x="74"
              y="44"
              width="492"
              height="272"
              rx="14"
              fill="#0A101E"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Central microcontroller core */}
            <rect
              x="252"
              y="112"
              width="136"
              height="136"
              rx="14"
              fill="#131D35"
              stroke={palette.primary}
              strokeWidth="2"
            />
            <circle cx="320" cy="180" r="36" fill={palette.glow} stroke={palette.secondary} strokeWidth="1.5" />
            <circle cx="320" cy="180" r="14" fill={palette.primary} />
            {/* Circuit traces */}
            <path d="M 252 146 H 178 V 104 H 132" fill="none" stroke={palette.primary} strokeWidth="2" />
            <path d="M 252 214 H 172 V 256 H 132" fill="none" stroke="#38BDF8" strokeWidth="2" />
            <path d="M 388 146 H 466 V 104 H 510" fill="none" stroke="#9D6BFF" strokeWidth="2" />
            <path d="M 388 214 H 466 V 256 H 510" fill="none" stroke={palette.primary} strokeWidth="2" />
            {/* Sensor nodes */}
            {[
              { x: 112, y: 104, color: palette.primary },
              { x: 112, y: 256, color: '#38BDF8' },
              { x: 526, y: 104, color: '#9D6BFF' },
              { x: 526, y: 256, color: palette.primary },
            ].map((node, idx) => (
              <g key={idx}>
                <circle cx={node.x} cy={node.y} r="18" fill="#131D35" stroke={node.color} strokeWidth="1.8" />
                <circle cx={node.x} cy={node.y} r="6" fill={node.color} />
              </g>
            ))}
          </g>
        )}

        {quest.visualType === 'short-film' && (
          <g>
            {/* Cinematic letterbox storyboard frame */}
            <rect
              x="64"
              y="48"
              width="512"
              height="264"
              rx="14"
              fill="#0B0F1D"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <rect x="64" y="48" width="512" height="32" fill="#05070E" />
            <rect x="64" y="280" width="512" height="32" fill="#05070E" />
            {/* Horizon silhouette & celestial rays */}
            <circle cx="320" cy="170" r="64" fill={palette.glow} />
            <circle cx="320" cy="170" r="34" fill={`url(#grad-${quest.id})`} />
            <path
              d="M 64 240 L 180 182 L 268 220 L 372 162 L 472 212 L 576 176 L 576 280 L 64 280 Z"
              fill="#11192E"
            />
            <path
              d="M 64 256 L 210 212 L 340 248 L 460 206 L 576 244 L 576 280 L 64 280 Z"
              fill="#18223D"
            />
            {/* Film framing corners */}
            <path d="M 90 106 V 92 H 104" fill="none" stroke={palette.secondary} strokeWidth="2" />
            <path d="M 550 106 V 92 H 536" fill="none" stroke={palette.secondary} strokeWidth="2" />
            <path d="M 90 254 V 268 H 104" fill="none" stroke={palette.secondary} strokeWidth="2" />
            <path d="M 550 254 V 268 H 536" fill="none" stroke={palette.secondary} strokeWidth="2" />
          </g>
        )}

        {quest.visualType === 'network-shield' && (
          <g>
            <circle
              cx="320"
              cy="180"
              r="128"
              fill="none"
              stroke="rgba(148,163,184,0.14)"
              strokeDasharray="6 8"
              strokeWidth="1.5"
            />
            <circle
              cx="320"
              cy="180"
              r="88"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Shield crest */}
            <path
              d="M 320 96 L 388 124 V 184 C 388 228 358 258 320 274 C 282 258 252 228 252 184 V 124 Z"
              fill="#10182B"
              stroke={palette.primary}
              strokeWidth="2.5"
            />
            <path
              d="M 294 182 L 313 201 L 350 158"
              fill="none"
              stroke={palette.secondary}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Orbiting nodes */}
            {[
              { x: 162, y: 112 },
              { x: 478, y: 112 },
              { x: 150, y: 242 },
              { x: 490, y: 242 },
            ].map((pt, i) => (
              <g key={i}>
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2="320"
                  y2="180"
                  stroke={palette.stroke}
                  strokeWidth="1"
                  opacity="0.55"
                />
                <circle cx={pt.x} cy={pt.y} r="10" fill="#0F172A" stroke={palette.primary} strokeWidth="2" />
              </g>
            ))}
          </g>
        )}

        {quest.visualType === 'motion-poster' && (
          <g>
            <rect
              x="166"
              y="32"
              width="308"
              height="296"
              rx="14"
              fill="#0E1426"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Geometric Thai-inspired arcane diamond composition */}
            <polygon
              points="320,64 422,180 320,296 218,180"
              fill={palette.glow}
              stroke={palette.primary}
              strokeWidth="2"
            />
            <polygon
              points="320,98 390,180 320,262 250,180"
              fill="none"
              stroke={palette.secondary}
              strokeWidth="1.5"
            />
            <circle cx="320" cy="180" r="34" fill={`url(#grad-${quest.id})`} />
            <circle cx="320" cy="180" r="56" fill="none" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 6" />
          </g>
        )}

        {quest.visualType === 'sound-alchemy' && (
          <g>
            <rect
              x="76"
              y="62"
              width="488"
              height="236"
              rx="16"
              fill="#0D1426"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            {/* Equalizer / Chroma waveform */}
            {Array.from({ length: 24 }).map((_, idx) => {
              const heights = [
                36, 54, 88, 124, 96, 62, 138, 162, 118, 80, 146, 174, 152, 108, 72, 132,
                156, 114, 86, 110, 68, 52, 42, 30,
              ];
              const h = heights[idx % heights.length];
              const active = idx / 24 <= progress / 100;
              return (
                <rect
                  key={idx}
                  x={108 + idx * 18}
                  y={180 - h / 2}
                  width="10"
                  height={h}
                  rx="5"
                  fill={active ? palette.primary : 'rgba(148,163,184,0.24)'}
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* Interactive playback bar for video showcase items (only in full modal view) */}
      {isVideo && !compact && (
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-[#05070E]/95 via-[#05070E]/80 to-transparent px-4 py-3">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#141D33] text-[#F7D774] transition-colors hover:border-[#EAB949]/70 hover:bg-[#1C2744] focus-visible:outline-2 focus-visible:outline-[#EAB949]"
            aria-label={isPlaying ? 'หยุดตัวอย่างวิดีโอ' : 'เล่นตัวอย่างวิดีโอ'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <div className="flex flex-1 flex-col gap-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#EAB949] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>{isPlaying ? 'กำลังเล่นตัวอย่างภารกิจ' : 'กดเล่นเพื่อชมตัวอย่างวิดีโอ'}</span>
              <span className="font-mono tabular-nums">{quest.duration ?? '01:30'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setProgress(0);
              setIsPlaying(true);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141D33] text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#EAB949]"
            aria-label="เล่นซ้ำตั้งแต่ต้น"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
