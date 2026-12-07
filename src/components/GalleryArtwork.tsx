import type { ArtworkKind } from '../data/galleryData';

interface GalleryArtworkProps {
  kind: ArtworkKind;
  title: string;
}

export function GalleryArtwork({ kind, title }: GalleryArtworkProps) {
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#EAB949]/30 bg-[#090D1A]">
      <svg
        viewBox="0 0 640 360"
        className="h-full w-full"
        role="img"
        aria-label={`ภาพตัวอย่างผลงาน ${title}`}
      >
        <defs>
          <radialGradient id={`glow-${kind}`} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="rgba(234,185,73,0.22)" />
            <stop offset="100%" stopColor="rgba(7,9,17,0)" />
          </radialGradient>
        </defs>

        <rect width="640" height="360" fill="#090D1A" />
        <rect width="640" height="360" fill={`url(#glow-${kind})`} />

        {kind === 'solar-greenhouse' && (
          <g>
            {/* Sky stars & sun */}
            <circle cx="516" cy="78" r="34" fill="#EAB949" opacity="0.22" />
            <circle cx="516" cy="78" r="20" fill="#F7D774" />
            {/* Solar panel array */}
            <polygon points="86,120 202,94 218,142 102,168" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="2.5" />
            <line x1="125" y1="111" x2="141" y2="159" stroke="#38BDF8" strokeWidth="1.2" opacity="0.7" />
            <line x1="163" y1="103" x2="179" y2="151" stroke="#38BDF8" strokeWidth="1.2" opacity="0.7" />
            <line x1="94" y1="144" x2="210" y2="118" stroke="#38BDF8" strokeWidth="1.2" opacity="0.7" />
            <rect x="148" y="158" width="12" height="118" fill="#475569" />
            {/* Glass Greenhouse dome */}
            <path
              d="M 244 276 V 176 C 244 106 312 72 388 72 C 464 72 532 106 532 176 V 276 Z"
              fill="rgba(56,189,248,0.1)"
              stroke="#7DD3FC"
              strokeWidth="2.5"
            />
            <line x1="388" y1="72" x2="388" y2="276" stroke="#7DD3FC" strokeWidth="1.5" opacity="0.5" />
            <line x1="244" y1="176" x2="532" y2="176" stroke="#7DD3FC" strokeWidth="1.5" opacity="0.5" />
            {/* Plants inside */}
            {[285, 345, 425, 485].map((x) => (
              <g key={x}>
                <rect x={x - 16} y="246" width="32" height="24" rx="4" fill="#78350F" />
                <circle cx={x} cy="228" r="18" fill="#10B981" />
                <circle cx={x - 10} cy="236" r="11" fill="#34D399" />
                <circle cx={x + 11} cy="234" r="10" fill="#059669" />
              </g>
            ))}
            {/* Water mist droplets */}
            {[305, 365, 435, 475].map((x, idx) => (
              <circle key={x} cx={x} cy={145 + (idx % 2) * 18} r="3.5" fill="#38BDF8" />
            ))}
            {/* Ground & ESP32 Telemetry box */}
            <rect x="46" y="276" width="548" height="36" rx="8" fill="#131C31" stroke="rgba(255,255,255,0.12)" />
            <rect x="74" y="286" width="120" height="16" rx="4" fill="#0EA5E9" opacity="0.85" />
            <rect x="210" y="286" width="90" height="16" rx="4" fill="#10B981" opacity="0.85" />
            <rect x="316" y="286" width="110" height="16" rx="4" fill="#EAB949" opacity="0.85" />
          </g>
        )}

        {kind === 'thai-myth-art' && (
          <g>
            {/* Starry constellation backdrop */}
            {[
              [96, 68], [164, 52], [238, 84], [430, 62], [512, 92], [556, 54], [122, 134], [492, 146],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={idx % 2 === 0 ? 3 : 2} fill="#FDE68A" />
            ))}
            <polyline
              points="96,68 164,52 238,84"
              fill="none"
              stroke="rgba(253,230,138,0.38)"
              strokeWidth="1.2"
            />
            <polyline
              points="430,62 512,92 556,54"
              fill="none"
              stroke="rgba(253,230,138,0.38)"
              strokeWidth="1.2"
            />
            {/* Radiant golden moon */}
            <circle cx="320" cy="148" r="78" fill="rgba(234,185,73,0.16)" />
            <circle cx="320" cy="148" r="52" fill="#EAB949" />
            <circle cx="320" cy="148" r="64" fill="none" stroke="#FDE68A" strokeDasharray="5 7" strokeWidth="1.4" />
            {/* Stylized Thai temple silhouette */}
            <polygon points="320,66 334,132 306,132" fill="#161D35" stroke="#F7D774" strokeWidth="1.8" />
            <polygon points="320,124 388,186 252,186" fill="#161D35" stroke="#EAB949" strokeWidth="2" />
            <polygon points="320,162 426,224 214,224" fill="#1E2746" stroke="#EAB949" strokeWidth="2" />
            <rect x="246" y="224" width="148" height="68" fill="#12182D" stroke="#EAB949" strokeWidth="1.8" />
            {/* Lotus water reflections */}
            <rect x="44" y="292" width="552" height="36" rx="6" fill="#0E1730" />
            <ellipse cx="320" cy="310" rx="132" ry="8" fill="rgba(234,185,73,0.28)" />
            <polygon points="154,292 174,264 194,292" fill="#9D6BFF" opacity="0.85" />
            <polygon points="446,292 466,264 486,292" fill="#9D6BFF" opacity="0.85" />
          </g>
        )}

        {kind === 'ai-sign-language' && (
          <g>
            {/* Camera frame */}
            <rect x="74" y="42" width="320" height="276" rx="16" fill="#11182D" stroke="#A78BFA" strokeWidth="2" />
            {/* Stylized hand skeletal landmark mesh */}
            <g stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round">
              <line x1="234" y1="262" x2="234" y2="196" />
              <line x1="234" y1="196" x2="176" y2="164" />
              <line x1="234" y1="196" x2="202" y2="112" />
              <line x1="234" y1="196" x2="234" y2="96" />
              <line x1="234" y1="196" x2="266" y2="112" />
              <line x1="234" y1="196" x2="294" y2="144" />
            </g>
            {[
              [234, 262], [234, 196], [176, 164], [202, 112], [234, 96], [266, 112], [294, 144],
              [218, 152], [234, 144], [250, 152],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="6.5" fill="#090D1A" stroke="#F7D774" strokeWidth="2.4" />
            ))}
            {/* Translation output panel */}
            <rect x="416" y="64" width="156" height="232" rx="14" fill="#141C35" stroke="rgba(255,255,255,0.14)" />
            <rect x="434" y="88" width="90" height="12" rx="4" fill="#A78BFA" />
            <rect x="434" y="114" width="120" height="44" rx="8" fill="#1D2748" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="494" y="142" textAnchor="middle" fill="#F8FAFC" fontSize="18" fontWeight="700">
              สวัสดี
            </text>
            <rect x="434" y="176" width="120" height="10" rx="4" fill="rgba(226,232,240,0.22)" />
            <rect x="434" y="198" width="98" height="10" rx="4" fill="rgba(226,232,240,0.16)" />
            <rect x="434" y="232" width="120" height="36" rx="8" fill="#EAB949" />
            <text x="494" y="255" textAnchor="middle" fill="#070911" fontSize="13" fontWeight="700">
              98% แม่นยำ
            </text>
          </g>
        )}

        {kind === 'micro-game' && (
          <g>
            {/* Pixel-style 2D River Map */}
            <rect x="64" y="38" width="512" height="284" rx="14" fill="#0F2A24" stroke="#34D399" strokeWidth="2" />
            {/* River channel */}
            <path
              d="M 64 160 C 180 120 260 225 380 175 C 460 142 520 150 576 175 V 238 C 510 212 455 210 380 238 C 260 284 180 185 64 220 Z"
              fill="#0284C7"
            />
            <path
              d="M 88 184 Q 140 174 188 188 M 310 212 Q 360 198 415 212 M 472 190 Q 515 182 552 194"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Pixel Trees */}
            {[120, 210, 445, 520].map((tx) => (
              <g key={tx}>
                <rect x={tx - 5} y="102" width="10" height="18" fill="#78350F" />
                <rect x={tx - 18} y="70" width="36" height="34" rx="6" fill="#10B981" />
              </g>
            ))}
            {/* Bio-filter station & pixel hero boat */}
            <rect x="278" y="88" width="84" height="44" rx="6" fill="#1E293B" stroke="#EAB949" strokeWidth="2" />
            <rect x="292" y="100" width="56" height="18" rx="3" fill="#34D399" />
            <rect x="278" y="192" width="44" height="22" rx="6" fill="#F59E0B" />
            <circle cx="300" cy="186" r="10" fill="#F8FAFC" />
          </g>
        )}

        {kind === 'eco-packaging' && (
          <g>
            {/* Isometric handcrafted banana-fiber box */}
            <polygon points="320,76 462,144 320,212 178,144" fill="#D4A373" stroke="#F7D774" strokeWidth="2" />
            <polygon points="178,144 320,212 320,302 178,234" fill="#A97142" stroke="#F7D774" strokeWidth="1.6" />
            <polygon points="462,144 320,212 320,302 462,234" fill="#8C5A32" stroke="#F7D774" strokeWidth="1.6" />
            {/* Ribbon & botanical leaf motif */}
            <polygon points="274,98 366,142 320,164 228,120" fill="#F472B6" opacity="0.88" />
            <ellipse cx="320" cy="130" rx="28" ry="15" fill="#10B981" stroke="#FDE68A" strokeWidth="2" />
            {/* Decorative floating leaves */}
            <circle cx="118" cy="116" r="24" fill="rgba(52,211,153,0.16)" />
            <circle cx="524" cy="242" r="30" fill="rgba(244,114,182,0.16)" />
            <rect x="492" y="96" width="66" height="66" rx="10" fill="#131B31" stroke="#F472B6" strokeWidth="1.5" />
            <rect x="506" y="110" width="16" height="16" fill="#F8FAFC" />
            <rect x="528" y="110" width="16" height="16" fill="#F8FAFC" />
            <rect x="506" y="132" width="16" height="16" fill="#F8FAFC" />
            <rect x="530" y="134" width="12" height="12" fill="#EAB949" />
          </g>
        )}

        {kind === 'space-soundscape' && (
          <g>
            {/* Planetary orbit rings */}
            <ellipse cx="320" cy="180" rx="225" ry="72" fill="none" stroke="rgba(96,165,250,0.28)" strokeWidth="1.6" />
            <ellipse cx="320" cy="180" rx="154" ry="48" fill="none" stroke="rgba(167,139,250,0.42)" strokeWidth="1.6" />
            <ellipse cx="320" cy="180" rx="88" ry="26" fill="none" stroke="rgba(234,185,73,0.52)" strokeWidth="1.6" />
            {/* Central star */}
            <circle cx="320" cy="180" r="34" fill="#EAB949" />
            <circle cx="320" cy="180" r="46" fill="rgba(234,185,73,0.22)" />
            {/* Orbiting planets */}
            <circle cx="408" cy="176" r="10" fill="#38BDF8" />
            <circle cx="172" cy="196" r="15" fill="#A78BFA" />
            <circle cx="526" cy="162" r="18" fill="#F472B6" />
            {/* Audio waveform bars at bottom */}
            {Array.from({ length: 28 }).map((_, idx) => {
              const heights = [18, 32, 48, 28, 60, 40, 22, 54, 70, 46, 30, 62, 44, 26];
              const h = heights[idx % heights.length];
              return (
                <rect
                  key={idx}
                  x={78 + idx * 17.5}
                  y={324 - h}
                  width="9"
                  height={h}
                  rx="4.5"
                  fill={idx % 3 === 0 ? '#EAB949' : idx % 3 === 1 ? '#60A5FA' : '#A78BFA'}
                  opacity="0.88"
                />
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}
