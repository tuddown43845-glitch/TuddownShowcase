import type { AvatarId } from '../data/galleryData';

interface AvatarSvgProps {
  avatarId: AvatarId;
  className?: string;
}

export function AvatarSvg({ avatarId, className = 'h-12 w-12' }: AvatarSvgProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Soft shadow */}
      <ellipse cx="24" cy="43" rx="11" ry="3" fill="rgba(0,0,0,0.35)" />

      {avatarId === 'boy' && (
        <g>
          {/* Legs */}
          <rect x="17" y="34" width="5" height="8" rx="1" fill="#1E293B" />
          <rect x="26" y="34" width="5" height="8" rx="1" fill="#1E293B" />
          {/* Torso / Blue Student Jacket */}
          <rect x="14" y="22" width="20" height="13" rx="3" fill="#2563EB" />
          <rect x="21" y="22" width="6" height="13" fill="#F8FAFC" />
          <rect x="23" y="24" width="2" height="7" fill="#38BDF8" />
          {/* Arms */}
          <rect x="10" y="23" width="4" height="9" rx="1.5" fill="#1D4ED8" />
          <rect x="34" y="23" width="4" height="9" rx="1.5" fill="#1D4ED8" />
          {/* Head */}
          <rect x="15" y="8" width="18" height="14" rx="4" fill="#F3C7A0" />
          {/* Hair */}
          <rect x="14" y="6" width="20" height="7" rx="3" fill="#1E1B2E" />
          <rect x="14" y="9" width="4" height="5" fill="#1E1B2E" />
          <rect x="30" y="9" width="4" height="5" fill="#1E1B2E" />
          {/* Eyes & Smile */}
          <rect x="19" y="15" width="2.5" height="3" rx="0.5" fill="#0F172A" />
          <rect x="26.5" y="15" width="2.5" height="3" rx="0.5" fill="#0F172A" />
          <rect x="22" y="19" width="4" height="1.5" rx="0.5" fill="#B45309" />
        </g>
      )}

      {avatarId === 'girl' && (
        <g>
          {/* Back long hair */}
          <rect x="12" y="10" width="24" height="18" rx="4" fill="#2B1B2E" />
          {/* Legs */}
          <rect x="18" y="35" width="4" height="7" rx="1" fill="#312E81" />
          <rect x="26" y="35" width="4" height="7" rx="1" fill="#312E81" />
          {/* Skirt & Jacket */}
          <polygon points="13,35 35,35 32,27 16,27" fill="#312E81" />
          <rect x="15" y="22" width="18" height="9" rx="2" fill="#DB2777" />
          <polygon points="21,22 27,22 24,27" fill="#FCE7F3" />
          {/* Arms */}
          <rect x="11" y="23" width="4" height="8" rx="1.5" fill="#BE185D" />
          <rect x="33" y="23" width="4" height="8" rx="1.5" fill="#BE185D" />
          {/* Head */}
          <rect x="15" y="9" width="18" height="13" rx="4" fill="#F6CFB0" />
          {/* Bangs & Ribbon */}
          <rect x="14" y="6" width="20" height="6" rx="3" fill="#2B1B2E" />
          <rect x="28" y="6" width="6" height="4" rx="1" fill="#F9A8D4" />
          {/* Eyes & Blush */}
          <rect x="19" y="15" width="2.5" height="3" rx="0.5" fill="#0F172A" />
          <rect x="26.5" y="15" width="2.5" height="3" rx="0.5" fill="#0F172A" />
          <rect x="16.5" y="18" width="2.5" height="1.5" rx="0.5" fill="#F472B6" opacity="0.6" />
          <rect x="29" y="18" width="2.5" height="1.5" rx="0.5" fill="#F472B6" opacity="0.6" />
        </g>
      )}

      {avatarId === 'robot' && (
        <g>
          {/* Antenna */}
          <rect x="23" y="3" width="2" height="5" fill="#94A3B8" />
          <circle cx="24" cy="3.5" r="2.2" fill="#FACC15" />
          {/* Legs */}
          <rect x="17" y="34" width="5" height="8" rx="1" fill="#334155" />
          <rect x="26" y="34" width="5" height="8" rx="1" fill="#334155" />
          {/* Metal Body */}
          <rect x="14" y="22" width="20" height="13" rx="3" fill="#0EA5E9" />
          <rect x="18" y="25" width="12" height="7" rx="1.5" fill="#0F172A" />
          <rect x="20" y="27" width="8" height="3" rx="1" fill="#FACC15" />
          {/* Arms */}
          <rect x="10" y="23" width="4" height="9" rx="1.5" fill="#64748B" />
          <rect x="34" y="23" width="4" height="9" rx="1.5" fill="#64748B" />
          {/* Robot Head */}
          <rect x="14" y="8" width="20" height="14" rx="4" fill="#CBD5E1" />
          {/* Glowing Visor */}
          <rect x="16" y="12" width="16" height="6" rx="2" fill="#0F172A" />
          <rect x="18.5" y="14" width="4" height="2.5" rx="0.5" fill="#38BDF8" />
          <rect x="25.5" y="14" width="4" height="2.5" rx="0.5" fill="#38BDF8" />
        </g>
      )}

      {avatarId === 'wizard' && (
        <g>
          {/* Wizard Robe */}
          <polygon points="13,41 35,41 32,22 16,22" fill="#6D28D9" />
          <rect x="22" y="22" width="4" height="19" fill="#EAB949" />
          {/* Arms */}
          <rect x="10" y="24" width="4" height="9" rx="1.5" fill="#5B21B6" />
          <rect x="34" y="24" width="4" height="9" rx="1.5" fill="#5B21B6" />
          {/* Magic Staff */}
          <rect x="37" y="14" width="2.5" height="25" fill="#92400E" />
          <circle cx="38.2" cy="13" r="3" fill="#38BDF8" />
          {/* Head */}
          <rect x="16" y="12" width="16" height="11" rx="3" fill="#F2C6A0" />
          {/* Eyes */}
          <rect x="19.5" y="16" width="2.5" height="2.5" rx="0.5" fill="#0F172A" />
          <rect x="26" y="16" width="2.5" height="2.5" rx="0.5" fill="#0F172A" />
          {/* Pointed Wizard Hat */}
          <ellipse cx="24" cy="12.5" rx="13" ry="3" fill="#4C1D95" />
          <polygon points="24,2 14,12 34,12" fill="#5B21B6" />
          <rect x="17" y="10" width="14" height="2" fill="#EAB949" />
        </g>
      )}
    </svg>
  );
}
