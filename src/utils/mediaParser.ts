import type { BoothMediaType } from '../data/galleryData';
import { parseYouTubeVideoId } from './ambientMusic';

export interface ResolvedMedia {
  renderMode: 'image' | 'infographic' | 'video-file' | 'iframe' | 'fallback';
  src: string;
  fallbackIframeSrc?: string;
  openUrl: string;
  providerLabel: string;
}

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (!url.hostname.includes('drive.google.com')) return null;

    // https://drive.google.com/file/d/{ID}/view
    const fileMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch?.[1]) return fileMatch[1];

    // https://drive.google.com/open?id={ID} or /uc?id={ID}
    const idParam = url.searchParams.get('id');
    if (idParam && /^[a-zA-Z0-9_-]+$/.test(idParam)) return idParam;

    return null;
  } catch {
    return null;
  }
}

function extractVimeoId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.includes('vimeo.com')) return null;
    const match = url.pathname.match(/\/(?:video\/)?(\d+)/);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

function extractCanvaEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.includes('canva.com')) return null;
    const match = url.pathname.match(/\/design\/([a-zA-Z0-9_-]+)(?:\/([a-zA-Z0-9_-]+))?/);
    if (!match?.[1]) return null;
    const designId = match[1];
    const token = match[2] && !['view', 'edit', 'watch'].includes(match[2]) ? `/${match[2]}` : '';
    return `https://www.canva.com/design/${designId}${token}/view?embed`;
  } catch {
    return null;
  }
}

function extractGoogleDocsEmbedUrl(rawUrl: string): { src: string; label: string } | null {
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.includes('docs.google.com')) return null;
    const presMatch = url.pathname.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/);
    if (presMatch?.[1]) {
      return {
        src: `https://docs.google.com/presentation/d/${presMatch[1]}/embed?start=false&loop=false&delayms=3000`,
        label: 'Google Slides',
      };
    }
    const docMatch = url.pathname.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (docMatch?.[1]) {
      return {
        src: `https://docs.google.com/document/d/${docMatch[1]}/preview`,
        label: 'Google Docs',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function extractScratchEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.includes('scratch.mit.edu')) return null;
    const match = url.pathname.match(/\/projects\/(\d+)/);
    return match?.[1] ? `https://scratch.mit.edu/projects/${match[1]}/embed` : null;
  } catch {
    return null;
  }
}

function isDirectVideoFile(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl);
    return /\.(mp4|webm|ogg|mov|m4v)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

function isDirectImageFile(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl);
    return /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function detectSuggestedMediaType(rawUrl: string): BoothMediaType {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'artwork';
  if (parseYouTubeVideoId(trimmed) || extractVimeoId(trimmed) || isDirectVideoFile(trimmed)) {
    return 'video';
  }
  if (extractGoogleDocsEmbedUrl(trimmed) || /\.pdf($|\?)/i.test(trimmed)) {
    return 'document';
  }
  if (extractCanvaEmbedUrl(trimmed)) {
    return 'infographic';
  }
  if (isDirectImageFile(trimmed)) {
    return 'image';
  }
  if (extractGoogleDriveFileId(trimmed)) {
    return 'image';
  }
  return 'website';
}

export function resolveShowcaseMedia(
  mediaType: BoothMediaType,
  rawMediaUrl: string,
  rawImageUrl: string
): ResolvedMedia {
  const primaryUrl = (rawMediaUrl || rawImageUrl || '').trim();
  if (!primaryUrl || !/^https:\/\/.+/.test(primaryUrl)) {
    return {
      renderMode: 'fallback',
      src: '',
      openUrl: '',
      providerLabel: 'ภาพเวกเตอร์ในตัว',
    };
  }

  // 1. YouTube Video
  const ytId = parseYouTubeVideoId(primaryUrl);
  if (ytId) {
    return {
      renderMode: 'iframe',
      src: `https://www.youtube.com/embed/${ytId}`,
      openUrl: primaryUrl,
      providerLabel: 'YouTube Video',
    };
  }

  // 2. Vimeo Video
  const vimeoId = extractVimeoId(primaryUrl);
  if (vimeoId) {
    return {
      renderMode: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoId}`,
      openUrl: primaryUrl,
      providerLabel: 'Vimeo Video',
    };
  }

  // 3. Direct HTML5 Video (.mp4 / .webm / .mov)
  if (isDirectVideoFile(primaryUrl)) {
    return {
      renderMode: 'video-file',
      src: primaryUrl,
      openUrl: primaryUrl,
      providerLabel: 'วิดีโอไฟล์ตรง (MP4)',
    };
  }

  // 4. Canva Design (Infographic, Poster, Presentation, Website)
  const canvaEmbed = extractCanvaEmbedUrl(primaryUrl);
  if (canvaEmbed) {
    return {
      renderMode: 'iframe',
      src: canvaEmbed,
      openUrl: primaryUrl,
      providerLabel: 'Canva Design',
    };
  }

  // 5. Google Slides / Google Docs
  const googleDoc = extractGoogleDocsEmbedUrl(primaryUrl);
  if (googleDoc) {
    return {
      renderMode: 'iframe',
      src: googleDoc.src,
      openUrl: primaryUrl,
      providerLabel: googleDoc.label,
    };
  }

  // 6. Scratch Interactive Project
  const scratchEmbed = extractScratchEmbedUrl(primaryUrl);
  if (scratchEmbed) {
    return {
      renderMode: 'iframe',
      src: scratchEmbed,
      openUrl: primaryUrl,
      providerLabel: 'Scratch Project',
    };
  }

  // 7. Google Drive File (Auto-adapts to image, infographic, video, or PDF!)
  const driveId = extractGoogleDriveFileId(primaryUrl);
  if (driveId) {
    const previewUrl = `https://drive.google.com/file/d/${driveId}/preview`;
    if (mediaType === 'video' || mediaType === 'document') {
      return {
        renderMode: 'iframe',
        src: previewUrl,
        openUrl: primaryUrl,
        providerLabel: mediaType === 'video' ? 'Google Drive Video' : 'Google Drive Document',
      };
    }
    return {
      renderMode: mediaType === 'infographic' ? 'infographic' : 'image',
      src: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`,
      fallbackIframeSrc: previewUrl,
      openUrl: primaryUrl,
      providerLabel: 'Google Drive',
    };
  }

  // 8. PDF Direct URL
  if (/\.pdf($|\?)/i.test(primaryUrl) || mediaType === 'document') {
    return {
      renderMode: 'iframe',
      src: primaryUrl,
      openUrl: primaryUrl,
      providerLabel: 'เอกสาร / PDF',
    };
  }

  // 9. Website Live Embed
  if (mediaType === 'website') {
    return {
      renderMode: 'iframe',
      src: primaryUrl,
      openUrl: primaryUrl,
      providerLabel: 'เว็บไซต์นักเรียน',
    };
  }

  // 10. Video generic fallback (iframe)
  if (mediaType === 'video') {
    return {
      renderMode: 'iframe',
      src: primaryUrl,
      openUrl: primaryUrl,
      providerLabel: 'วิดีโอออนไลน์',
    };
  }

  // 11. Image or Infographic
  return {
    renderMode: mediaType === 'infographic' ? 'infographic' : 'image',
    src: primaryUrl,
    openUrl: primaryUrl,
    providerLabel: mediaType === 'infographic' ? 'อินโฟกราฟิก' : 'ภาพผลงาน',
  };
}
