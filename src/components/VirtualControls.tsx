import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Eye } from 'lucide-react';
import type { ExhibitionBooth } from '../data/galleryData';
import type { VirtualInputState } from './GalleryCanvas';

interface VirtualControlsProps {
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  nearbyBooth: ExhibitionBooth | null;
  hideOnMobile?: boolean;
  onAction: () => void;
}

export function VirtualControls({
  virtualInputRef,
  nearbyBooth,
  hideOnMobile = false,
  onAction,
}: VirtualControlsProps) {
  const setDir = (dir: keyof VirtualInputState, pressed: boolean) => {
    virtualInputRef.current[dir] = pressed;
  };

  const dpadBtnClass =
    'flex h-12 w-12 touch-none select-none items-center justify-center rounded-xl border border-white/15 bg-[#0E1528]/85 text-slate-200 backdrop-blur-md transition-colors active:border-[#EAB949] active:bg-[#1E2A4A] active:text-[#F7D774]';

  const makeHandlers = (dir: keyof VirtualInputState) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDir(dir, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      setDir(dir, false);
    },
    onPointerCancel: () => setDir(dir, false),
    onLostPointerCapture: () => setDir(dir, false),
  });

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 items-end justify-between p-4 sm:p-6 ${
        hideOnMobile ? 'hidden lg:flex' : 'flex'
      }`}
    >
      {/* Virtual D-Pad (Bottom-Left) */}
      <div
        className="pointer-events-auto grid grid-cols-3 gap-1.5"
        aria-label="ปุ่มควบคุมทิศทางบนหน้าจอ"
      >
        <div />
        <button
          type="button"
          className={dpadBtnClass}
          aria-label="เดินขึ้น"
          {...makeHandlers('up')}
        >
          <ArrowUp className="h-5 w-5" />
        </button>
        <div />

        <button
          type="button"
          className={dpadBtnClass}
          aria-label="เดินซ้าย"
          {...makeHandlers('left')}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          className={dpadBtnClass}
          aria-label="เดินลง"
          {...makeHandlers('down')}
        >
          <ArrowDown className="h-5 w-5" />
        </button>
        <button
          type="button"
          className={dpadBtnClass}
          aria-label="เดินขวา"
          {...makeHandlers('right')}
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      {/* Action Button (Bottom-Right) */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        {nearbyBooth && (
          <span className="max-w-[180px] truncate rounded-lg border border-[#EAB949]/40 bg-[#0B101F]/90 px-2.5 py-1 text-xs font-medium text-[#F7D774] backdrop-blur-md">
            {nearbyBooth.boothCode}: {nearbyBooth.title}
          </span>
        )}
        <button
          type="button"
          onClick={onAction}
          disabled={!nearbyBooth}
          className={`flex h-14 min-w-[128px] touch-none select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl border px-5 text-sm font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
            nearbyBooth
              ? 'border-[#F7D774] bg-[#EAB949] text-[#070911] shadow-[0_0_28px_-4px_rgba(234,185,73,0.75)] active:scale-95'
              : 'cursor-not-allowed border-white/10 bg-[#0E1528]/75 text-slate-500 backdrop-blur-md'
          }`}
          aria-label="ปุ่มชมผลงาน"
        >
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>ชมผลงาน</span>
        </button>
      </div>
    </div>
  );
}
