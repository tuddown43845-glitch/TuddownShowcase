import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutTemplate,
  Maximize2,
  PlayCircle,
  X,
} from 'lucide-react';
import type { ArtworkKind, BoothMediaType } from '../data/galleryData';
import { resolveShowcaseMedia } from '../utils/mediaParser';
import { GalleryArtwork } from './GalleryArtwork';

interface PortfolioMediaViewerProps {
  title: string;
  artworkKind: ArtworkKind;
  mediaType?: BoothMediaType;
  mediaUrl?: string;
  imageUrl?: string;
  externalLink?: string;
  compact?: boolean;
}

export function PortfolioMediaViewer({
  title,
  artworkKind,
  mediaType = 'artwork',
  mediaUrl = '',
  imageUrl = '',
  externalLink = '',
  compact = false,
}: PortfolioMediaViewerProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const effectiveType: BoothMediaType =
    mediaType === 'artwork' && !mediaUrl && imageUrl ? 'image' : mediaType;

  const resolved = useMemo(
    () => resolveShowcaseMedia(effectiveType, mediaUrl, imageUrl),
    [effectiveType, mediaUrl, imageUrl]
  );

  useEffect(() => {
    setImgFailed(false);
  }, [resolved.src, resolved.renderMode]);

  const primaryActionUrl = (externalLink || resolved.openUrl || '').trim();

  const renderBadgeIcon = () => {
    switch (effectiveType) {
      case 'video':
        return <PlayCircle className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />;
      case 'website':
        return <Globe className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />;
      case 'infographic':
        return <LayoutTemplate className="h-3.5 w-3.5 text-[#EAB949]" aria-hidden="true" />;
      case 'document':
        return <FileText className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />;
      default:
        return <ImageIcon className="h-3.5 w-3.5 text-[#EAB949]" aria-hidden="true" />;
    }
  };

  // Fallback to built-in vector artwork when no URL is configured
  if (resolved.renderMode === 'fallback') {
    return (
      <div className="space-y-2.5">
        <GalleryArtwork kind={artworkKind} title={title} />
        {primaryActionUrl && (
          <div className="flex justify-end">
            <a
              href={primaryActionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#EAB949]/50 bg-[#151F38] px-4 py-1.5 text-xs font-semibold text-[#F7D774] transition-colors hover:border-[#EAB949] hover:bg-[#1E2B4C]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>เปิดลิงก์ผลงานเต็มจอ</span>
            </a>
          </div>
        )}
      </div>
    );
  }

  // Case A: Direct HTML5 Video (.mp4 / .webm / .mov)
  if (resolved.renderMode === 'video-file') {
    return (
      <div className="overflow-hidden rounded-xl border border-[#38BDF8]/35 bg-[#050811]">
        <video
          src={resolved.src}
          controls
          playsInline
          preload="metadata"
          className={`w-full bg-black object-contain ${compact ? 'max-h-[220px]' : 'aspect-video max-h-[420px]'}`}
        >
          เบราว์เซอร์ของคุณไม่รองรับการเล่นวิดีโอนี้
        </video>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B1122] px-3.5 py-2 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-medium">
            {renderBadgeIcon()}
            <span>{resolved.providerLabel}</span>
          </span>
          {primaryActionUrl && (
            <a
              href={primaryActionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#7DD3FC] hover:text-white"
            >
              <span>เปิดวิดีโอในแท็บใหม่</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    );
  }

  // Case B: Embedded iframe (YouTube, Google Drive Video/PDF, Canva, Google Slides, Scratch, Student Website)
  if (resolved.renderMode === 'iframe' || (imgFailed && resolved.fallbackIframeSrc)) {
    const iframeUrl =
      imgFailed && resolved.fallbackIframeSrc ? resolved.fallbackIframeSrc : resolved.src;
    const isWebsite = effectiveType === 'website';
    const isTallEmbed = effectiveType === 'infographic' || effectiveType === 'document';

    let displayHost = resolved.providerLabel;
    try {
      if (isWebsite) {
        displayHost = new URL(resolved.openUrl).hostname;
      }
    } catch {
      // Keep default label
    }

    return (
      <div className="overflow-hidden rounded-xl border border-[#EAB949]/35 bg-[#070B16]">
        {/* Sleek top toolbar bar for websites, slides, videos */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#10182C] px-3.5 py-2 text-xs">
          <div className="flex min-w-0 items-center gap-2 text-slate-200">
            {renderBadgeIcon()}
            <span className="truncate font-medium">{displayHost}</span>
          </div>
          {primaryActionUrl && (
            <a
              href={primaryActionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EAB949]/45 bg-[#1B2540] px-2.5 py-1 text-[11px] font-semibold text-[#F7D774] transition-colors hover:border-[#EAB949] hover:bg-[#253257]"
            >
              <span>{isWebsite ? 'เปิดเว็บไซต์เต็มจอ' : 'เปิดเต็มจอในแท็บใหม่'}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          )}
        </div>

        <iframe
          title={`ผลงาน: ${title}`}
          src={iframeUrl}
          className={`w-full border-0 bg-[#090E1C] ${
            compact
              ? 'h-[220px]'
              : isTallEmbed
              ? 'h-[420px] sm:h-[480px]'
              : 'aspect-video min-h-[260px] sm:min-h-[380px]'
          }`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />

        {isWebsite && !compact && (
          <p className="border-t border-white/10 bg-[#0B1120] px-3.5 py-2 text-[11px] text-slate-400">
            หมายเหตุ: เว็บไซต์บางแห่งไม่อนุญาตให้แสดงในกรอบฝัง หากหน้าจอว่าง สามารถกดปุ่ม{' '}
            <strong className="text-slate-200">“เปิดเว็บไซต์เต็มจอ”</strong> ด้านบนขวาได้ทันที
          </p>
        )}
      </div>
    );
  }

  // Case C: Image or Vertical Infographic (with full-screen zoomable Lightbox!)
  if (imgFailed) {
    return (
      <div className="space-y-2.5">
        <GalleryArtwork kind={artworkKind} title={title} />
        {primaryActionUrl && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#10172A] px-3.5 py-2 text-xs text-slate-300">
            <span>ไม่สามารถโหลดภาพตัวอย่างได้โดยตรง (อาจติดสิทธิ์แชร์ไฟล์)</span>
            <a
              href={primaryActionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#F7D774] hover:underline"
            >
              <span>เปิดลิงก์ต้นฉบับ</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    );
  }

  const isInfographic = resolved.renderMode === 'infographic';

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-[#EAB949]/35 bg-[#070B16]">
        <div
          className={`relative w-full overflow-y-auto bg-[#060913] ${
            compact
              ? 'max-h-[220px]'
              : isInfographic
              ? 'max-h-[460px]'
              : 'flex aspect-[16/9] items-center justify-center'
          }`}
        >
          <img
            src={resolved.src}
            alt={`ผลงาน ${title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={
              isInfographic
                ? 'mx-auto h-auto w-full max-w-2xl object-contain'
                : 'h-full w-full object-contain'
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0D1426] px-3.5 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            {renderBadgeIcon()}
            <span>
              {isInfographic
                ? 'อินโฟกราฟิก (เลื่อนดูหรือกดขยายเต็มจอเพื่ออ่านรายละเอียด)'
                : resolved.providerLabel}
            </span>
          </span>

          <div className="flex items-center gap-2">
            {!compact && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#151F38] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:border-[#EAB949] hover:text-[#F7D774]"
              >
                <Maximize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>ขยายดูเต็มจอ</span>
              </button>
            )}
            {primaryActionUrl && (
              <a
                href={primaryActionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#EAB949]/40 px-2.5 py-1 text-[11px] font-semibold text-[#F7D774] hover:border-[#EAB949]"
              >
                <span>เปิดลิงก์</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen Scrollable Zoom Lightbox for High-Res Images & Infographics */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`ขยายภาพเต็มจอ: ${title}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[70] flex flex-col bg-[#03050B]/95 p-4 backdrop-blur-md sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 pb-3">
            <p className="truncate text-sm font-bold text-white">{title}</p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-[#10182C] px-3.5 text-xs font-semibold text-white hover:border-[#EAB949]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>ปิดภาพขยาย</span>
            </button>
          </div>
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-[#070B16] p-2 sm:p-4"
          >
            <img
              src={resolved.src}
              alt={`ภาพขยายผลงาน ${title}`}
              referrerPolicy="no-referrer"
              className="mx-auto h-auto max-w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
