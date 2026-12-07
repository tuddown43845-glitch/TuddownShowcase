import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ExternalLink, Heart, LogIn, X } from 'lucide-react';
import { MEDIA_TYPE_OPTIONS, type ExhibitionBooth } from '../data/galleryData';
import { AvatarSvg } from './AvatarSvg';
import { PortfolioMediaViewer } from './PortfolioMediaViewer';

interface PortfolioModalProps {
  booth: ExhibitionBooth | null;
  likesCount: number;
  hasLiked: boolean;
  isSignedIn: boolean;
  signingIn: boolean;
  authError: { message: string; code: string; suggestNewTab: boolean } | null;
  likeLoading: boolean;
  onLike: (booth: ExhibitionBooth) => Promise<void>;
  onSignInForLike: () => Promise<void>;
  onClose: () => void;
}

interface FloatingPop {
  id: number;
}

export function PortfolioModal({
  booth,
  likesCount,
  hasLiked,
  isSignedIn,
  signingIn,
  authError,
  likeLoading,
  onLike,
  onSignInForLike,
  onClose,
}: PortfolioModalProps) {
  const [pops, setPops] = useState<FloatingPop[]>([]);

  useEffect(() => {
    if (!booth) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [booth, onClose]);

  const handleHeartClick = async () => {
    if (!booth || likeLoading) return;
    if (booth.isFromCloud && !isSignedIn) {
      await onSignInForLike();
      return;
    }
    if (booth.isFromCloud && hasLiked) return;

    await onLike(booth);
    const popId = Date.now() + Math.random();
    setPops((prev) => [...prev, { id: popId }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((item) => item.id !== popId));
    }, 850);
  };

  const mediaMeta = MEDIA_TYPE_OPTIONS.find(
    (opt) => opt.value === (booth?.mediaType ?? (booth?.imageUrl ? 'image' : 'artwork'))
  );

  return (
    <AnimatePresence>
      {booth && (
        <motion.div
          key="rpg-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="booth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060D]/80 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key="rpg-modal-dialog"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-[#EAB949]/65 bg-[#0E1425] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            {/* RPG Window Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#141D35] px-5 py-4 sm:px-7">
              <div>
                <p className="text-xs font-medium text-[#EAB949]">
                  {booth.boothCode} · {booth.category} · {booth.studentClass}
                  {mediaMeta ? ` · ${mediaMeta.shortLabel}` : ''}
                </p>
                <h2
                  id="booth-modal-title"
                  className="mt-1 text-xl font-bold text-white sm:text-2xl"
                >
                  {booth.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0A0F1D] text-slate-300 transition-colors hover:border-[#EAB949] hover:text-white focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                aria-label="ปิดหน้าต่างผลงาน (ESC)"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto p-5 sm:p-7">
              {/* Rich Multi-Format Showcase Stage (Image / Infographic / Video / Website / PDF / Vector) */}
              <PortfolioMediaViewer
                title={booth.title}
                artworkKind={booth.artworkKind}
                mediaType={booth.mediaType}
                mediaUrl={booth.mediaUrl}
                imageUrl={booth.imageUrl}
                externalLink={booth.externalLink}
              />

              {/* Student Creator Row with Mini Avatar */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#EAB949]/40 bg-[#151E36]">
                    <AvatarSvg avatarId={booth.studentAvatar} className="h-12 w-12" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">ผู้สร้างสรรค์ผลงาน</p>
                    <p className="text-base font-bold text-white">
                      {booth.studentName}{' '}
                      <span className="font-normal text-slate-300">
                        ({booth.studentNickname})
                      </span>
                    </p>
                    <p className="text-xs text-[#7DD3FC]">
                      นักเรียนชั้น {booth.studentClass} · {booth.category}
                    </p>
                  </div>
                </div>

                {/* Heart / +1 Like Button with Floating Number Animation */}
                <div className="relative">
                  <AnimatePresence>
                    {pops.map((pop) => (
                      <motion.span
                        key={pop.id}
                        initial={{ opacity: 1, y: 0, scale: 0.9 }}
                        animate={{ opacity: 0, y: -36, scale: 1.2 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.75, ease: 'easeOut' }}
                        className="pointer-events-none absolute -top-3 right-5 z-10 font-mono text-sm font-bold text-[#F472B6]"
                      >
                        +1 ♥
                      </motion.span>
                    ))}
                  </AnimatePresence>

                  <button
                    type="button"
                    disabled={likeLoading || signingIn || (Boolean(booth.isFromCloud) && hasLiked)}
                    onClick={() => void handleHeartClick()}
                    className={`inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB7185] ${
                      booth.isFromCloud && hasLiked
                        ? 'cursor-default border border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                        : 'bg-[#E11D48] text-white shadow-[0_10px_28px_-10px_rgba(225,29,72,0.75)] hover:bg-[#F43F5E] active:scale-95 disabled:opacity-60'
                    }`}
                  >
                    {booth.isFromCloud && !isSignedIn ? (
                      <>
                        <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{signingIn ? 'กำลังเข้าสู่ระบบ...' : 'ล็อกอินเพื่อมอบหัวใจ'}</span>
                      </>
                    ) : booth.isFromCloud && hasLiked ? (
                      <>
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>มอบหัวใจแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                        <span>{likeLoading ? 'กำลังบันทึก...' : 'มอบหัวใจ (+1 Like)'}</span>
                      </>
                    )}
                    <span className="border-l border-white/25 pl-2.5 font-mono tabular-nums">
                      {likesCount}
                    </span>
                  </button>
                </div>
              </div>

              {booth.isFromCloud && !isSignedIn && authError && (
                <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-100">
                  <p>{authError.message}</p>
                  {authError.suggestNewTab && (
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-semibold text-[#F7D774] underline underline-offset-2"
                    >
                      เปิดเว็บในแท็บใหม่เพื่อเข้าสู่ระบบ
                    </a>
                  )}
                </div>
              )}

              {/* Concept & Details */}
              <div className="mt-5 space-y-3">
                <p className="text-sm font-semibold text-[#F7D774] sm:text-base">
                  แนวคิดหลัก: {booth.concept}
                </p>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {booth.description}
                </p>
                {booth.tools.length > 0 && (
                  <p className="pt-2 text-xs text-slate-400">
                    เครื่องมือที่ใช้:{' '}
                    <span className="font-medium text-slate-200">
                      {booth.tools.join(' · ')}
                    </span>
                  </p>
                )}
                {booth.externalLink && (
                  <div className="pt-2">
                    <a
                      href={booth.externalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#38BDF8]/45 bg-[#10203A] px-4 py-2 text-xs font-semibold text-[#7DD3FC] transition-colors hover:border-[#38BDF8] hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>เยี่ยมชมเว็บไซต์ / ลิงก์ผลงานเพิ่มเติม</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* RPG Footer Hint */}
            <div className="flex items-center justify-between border-t border-white/10 bg-[#0B101E] px-5 py-3 text-xs text-slate-400 sm:px-7">
              <span>กดปุ่ม [ESC] หรือคลิกด้านนอกเพื่อกลับไปเดินสำรวจต่อ</span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-1.5 font-semibold text-slate-200 transition-colors hover:border-[#EAB949] hover:text-white"
              >
                กลับไปเดินต่อ
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
