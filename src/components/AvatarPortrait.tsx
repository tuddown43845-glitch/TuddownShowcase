import { useState } from 'react';
import { Shield } from 'lucide-react';
import type { AccentTone } from '../data/guildData';

interface AvatarPortraitProps {
  src: string;
  alt: string;
  fallbackName: string;
  accent: AccentTone;
  className?: string;
}

const FALLBACK_BG: Record<AccentTone, string> = {
  gold: 'from-[#2A2112] via-[#13192B] to-[#080B14]',
  violet: 'from-[#22163A] via-[#13192B] to-[#080B14]',
  blue: 'from-[#10273B] via-[#13192B] to-[#080B14]',
};

export function AvatarPortrait({
  src,
  alt,
  fallbackName,
  accent,
  className = '',
}: AvatarPortraitProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${FALLBACK_BG[accent]} p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="mb-3 h-10 w-10 text-[#EAB949]/70" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-200">{fallbackName}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
