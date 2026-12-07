import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BOOTH_SLOTS,
  GALLERY_ZONES,
  type ExhibitionBooth,
  type GallerySettings,
  type ZoneDefinition,
} from '../data/galleryData';
import { GALLERY_TOUR_STOPS, GUIDE_NPC_INFO } from '../data/tourGuideData';

interface TourGuideOverlayProps {
  open: boolean;
  stepIndex: number;
  currentZone: ZoneDefinition;
  settings: GallerySettings;
  booths: ExhibitionBooth[];
  visitedBoothIds: Set<string>;
  onStepChange: (nextIndex: number, autoWarp: boolean) => void;
  onWarpToZone: (zone: ZoneDefinition) => void;
  onOpenBooth: (booth: ExhibitionBooth) => void;
  onClose: () => void;
}

function CuratorPortraitSvg({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="luminaGlow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#F7D774" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#luminaGlow)" />
      {/* Royal Curator Cloak */}
      <path d="M16 58 C16 44, 48 44, 48 58 Z" fill="#312E81" stroke="#EAB949" strokeWidth="1.6" />
      <path d="M26 45 L32 54 L38 45" fill="none" stroke="#F7D774" strokeWidth="1.8" />
      {/* Golden Star Brooch */}
      <circle cx="32" cy="51" r="2.6" fill="#F7D774" />
      {/* Hair back */}
      <path d="M18 32 C18 16, 46 16, 46 32 L48 44 L16 44 Z" fill="#1E1B4B" />
      {/* Face */}
      <circle cx="32" cy="29" r="11" fill="#FDE2C8" />
      {/* Hair bangs & golden hairpin */}
      <path d="M20 26 C22 17, 42 17, 44 26 C40 22, 26 22, 20 26 Z" fill="#312E81" />
      <polygon points="41,19 42.3,22 45.5,22.3 43,24.3 43.8,27.3 41,25.6 38.2,27.3 39,24.3 36.5,22.3 39.7,22" fill="#EAB949" />
      {/* Warm smiling eyes */}
      <circle cx="28" cy="29" r="1.5" fill="#1E1B4B" />
      <circle cx="36" cy="29" r="1.5" fill="#1E1B4B" />
      <circle cx="24.5" cy="32" r="1.8" fill="#F472B6" opacity="0.35" />
      <circle cx="39.5" cy="32" r="1.8" fill="#F472B6" opacity="0.35" />
      <path d="M29.2 33.5 Q32 36 34.8 33.5" fill="none" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function TourGuideOverlay({
  open,
  stepIndex,
  currentZone,
  settings,
  booths,
  visitedBoothIds,
  onStepChange,
  onWarpToZone,
  onOpenBooth,
  onClose,
}: TourGuideOverlayProps) {
  const safeIndex = Math.max(0, Math.min(GALLERY_TOUR_STOPS.length - 1, stepIndex));
  const stop = GALLERY_TOUR_STOPS[safeIndex];
  const stopZone =
    GALLERY_ZONES.find((z) => z.id === stop.zoneId) ?? GALLERY_ZONES[0];

  const boothsInStopZone = useMemo(() => {
    if (stop.zoneId === 'atrium') return [];
    return booths.filter((b) => BOOTH_SLOTS[b.slotIndex]?.zoneId === stop.zoneId);
  }, [booths, stop.zoneId]);

  const isPlayerInStopZone = currentZone.id === stop.zoneId;
  const isFirstStop = safeIndex === 0;
  const isLastStop = safeIndex === GALLERY_TOUR_STOPS.length - 1;
  const nextStop = !isLastStop ? GALLERY_TOUR_STOPS[safeIndex + 1] : null;
  const nextZone = nextStop
    ? GALLERY_ZONES.find((z) => z.id === nextStop.zoneId) ?? null
    : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="tour-guide-dialogue"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          aria-label="ไกด์นำชมหอศิลป์นิทรรศการ"
          className="pointer-events-auto fixed bottom-3 left-1/2 z-40 w-[calc(100vw-24px)] max-w-2xl -translate-x-1/2 overflow-hidden rounded-2xl border border-[#EAB949]/55 bg-[#0A1020]/96 shadow-[0_26px_80px_-16px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:bottom-5"
        >
          {/* Accent top bar matching the current tour stop zone */}
          <div
            className="h-1 w-full transition-colors duration-300"
            style={{
              background: `linear-gradient(90deg, transparent, ${stopZone.accent}, transparent)`,
            }}
          />

          <div className="p-4 sm:p-5">
            {/* Header row: Curator identity, step dots, audio narration & close */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-[#121933]"
                  style={{ borderColor: `${stopZone.accent}70` }}
                >
                  <CuratorPortraitSvg className="h-13 w-13" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium">
                    <span className="font-bold text-[#F7D774]">{GUIDE_NPC_INFO.name}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-300">{GUIDE_NPC_INFO.role}</span>
                    <span className="text-slate-500">·</span>
                    <span
                      className="font-mono font-semibold tabular-nums"
                      style={{ color: stopZone.accent }}
                    >
                      จุดที่ {stop.stopNumber}/{GALLERY_TOUR_STOPS.length}
                    </span>
                  </div>
                  <h3 className="mt-0.5 truncate text-sm font-bold text-white sm:text-base">
                    {stop.headline}
                  </h3>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#10172B] text-slate-300 transition-colors hover:border-[#EAB949] hover:text-white"
                  aria-label="พับหน้าต่างไกด์นำชมเพื่อเดินสำรวจเอง"
                  title="เดินชมเอง"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tour Narration Story */}
            <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {isFirstStop
                ? `ยินดีต้อนรับสู่ ${settings.exhibitionTitle} (${settings.subjectName}) ค่ะ — ${stop.narration}`
                : stop.narration}
            </p>

            {/* Zone Architectural Highlights */}
            <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-[11px] text-slate-300 sm:grid-cols-2 sm:text-xs">
              {stop.highlights.slice(0, 2).map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1.5"
                >
                  <Sparkles
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    style={{ color: stopZone.accent }}
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {/* Live Student Booths inside this Wing (1-click inspect) */}
            {boothsInStopZone.length > 0 && (
              <div className="mt-3 border-t border-white/10 pt-2.5">
                <p className="text-[11px] font-semibold text-slate-400">
                  ผลงานนักเรียนในโซนนี้ ({boothsInStopZone.length} บูธ · กดเพื่อเปิดชมทันที):
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {boothsInStopZone.map((booth) => {
                    const visited = visitedBoothIds.has(booth.id);
                    return (
                      <button
                        key={booth.id}
                        type="button"
                        onClick={() => onOpenBooth(booth)}
                        className={`inline-flex min-h-[32px] max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          visited
                            ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200 hover:border-emerald-400'
                            : 'border-white/15 bg-[#121B33] text-slate-100 hover:border-[#EAB949] hover:text-[#F7D774]'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                        <span className="truncate">
                          {booth.boothCode}: {booth.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Footer Controls: Stop dots + Warp + Previous / Next Guided Tour */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3">
              {/* Clickable 5-stop progress navigator */}
              <div className="flex items-center gap-1.5" role="tablist" aria-label="จุดแวะชมทั้ง 5 โซน">
                {GALLERY_TOUR_STOPS.map((item, idx) => {
                  const z = GALLERY_ZONES.find((gz) => gz.id === item.zoneId);
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={item.zoneId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onStepChange(idx, true)}
                      title={`จุดที่ ${item.stopNumber}: ${z?.nameTh ?? ''}`}
                      className={`h-2.5 rounded-full transition-all ${
                        active ? 'w-7' : 'w-2.5 opacity-45 hover:opacity-85'
                      }`}
                      style={{ backgroundColor: z?.accent ?? '#EAB949' }}
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isPlayerInStopZone && (
                  <button
                    type="button"
                    onClick={() => onWarpToZone(stopZone)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#38BDF8]/50 bg-[#11243E] px-3 py-1.5 text-xs font-semibold text-[#7DD3FC] transition-colors hover:border-[#38BDF8] hover:text-white"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>พาวาร์ปมาจุดนี้</span>
                  </button>
                )}

                {!isFirstStop && (
                  <button
                    type="button"
                    onClick={() => onStepChange(safeIndex - 1, true)}
                    className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-xl border border-white/15 bg-[#121A30] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>ก่อนหน้า</span>
                  </button>
                )}

                {!isLastStop && nextZone ? (
                  <button
                    type="button"
                    onClick={() => onStepChange(safeIndex + 1, true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#EAB949] px-4 py-1.5 text-xs font-bold text-[#070911] shadow-[0_8px_22px_-8px_rgba(234,185,73,0.75)] transition-colors hover:bg-[#F7D774]"
                  >
                    <span>
                      {isFirstStop ? 'เริ่มทัวร์: ไป' : 'ไปต่อ:'} {nextZone.shortLabel}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-400 px-4 py-1.5 text-xs font-bold text-[#070911] transition-colors hover:bg-emerald-300"
                  >
                    <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>จบทัวร์ · เดินชมอิสระ</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
