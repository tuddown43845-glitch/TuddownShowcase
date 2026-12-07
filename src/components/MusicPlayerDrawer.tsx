import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Disc3,
  Link2,
  Music,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { GallerySettings, ZoneId } from '../data/galleryData';
import {
  AMBIENT_TRACKS,
  ambientMusic,
  getAmbientTrackForZone,
  parseYouTubeVideoId,
  type AmbientTrackId,
} from '../utils/ambientMusic';

export interface CustomMusicTrack {
  id: string;
  title: string;
  sourceType: 'youtube' | 'audio-url' | 'local-file';
  url: string;
  youtubeId?: string;
}

const STORAGE_KEY = 'gallery_custom_music_tracks_v1';

interface MusicPlayerDrawerProps {
  open: boolean;
  settings: GallerySettings;
  currentZoneId: ZoneId;
  onClose: () => void;
  onPlayingStateChange: (playing: boolean, activeTitle: string) => void;
}

type ActiveSelection =
  | { kind: 'ambient'; trackId: AmbientTrackId }
  | { kind: 'teacher-bgm' }
  | { kind: 'custom'; id: string };

function loadSavedTracks(): CustomMusicTrack[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CustomMusicTrack =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as CustomMusicTrack).id === 'string' &&
          typeof (item as CustomMusicTrack).title === 'string' &&
          typeof (item as CustomMusicTrack).url === 'string' &&
          ((item as CustomMusicTrack).sourceType === 'youtube' ||
            (item as CustomMusicTrack).sourceType === 'audio-url')
      )
      .slice(0, 12);
  } catch {
    return [];
  }
}

export function MusicPlayerDrawer({
  open,
  settings,
  currentZoneId,
  onClose,
  onPlayingStateChange,
}: MusicPlayerDrawerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [autoZoneMusic, setAutoZoneMusic] = useState(true);
  const [selection, setSelection] = useState<ActiveSelection>({
    kind: 'ambient',
    trackId: 'starlight-atrium',
  });
  const [customTracks, setCustomTracks] = useState<CustomMusicTrack[]>(() => loadSavedTracks());

  // Add-by-URL form state
  const [showUrlForm, setShowUrlForm] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const blobUrlsRef = useRef<string[]>([]);

  // Parse teacher's official gallery BGM (if configured)
  const teacherTrack = useMemo<CustomMusicTrack | null>(() => {
    const rawUrl = settings.bgmUrl?.trim();
    if (!rawUrl || !/^https:\/\/.+/.test(rawUrl)) return null;
    const ytId = parseYouTubeVideoId(rawUrl);
    return {
      id: 'teacher-official-bgm',
      title: settings.bgmTitle?.trim() || 'เพลงประจำนิทรรศการ (ครูแนะนำ)',
      sourceType: ytId ? 'youtube' : 'audio-url',
      url: rawUrl,
      youtubeId: ytId ?? undefined,
    };
  }, [settings.bgmTitle, settings.bgmUrl]);

  // Persist HTTPS/YouTube custom tracks in localStorage
  useEffect(() => {
    try {
      const persistable = customTracks.filter((t) => t.sourceType !== 'local-file');
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore storage quota / iframe restrictions
    }
  }, [customTracks]);

  // Cleanup object URLs & synth on unmount
  useEffect(() => {
    const urlsRef = blobUrlsRef;
    return () => {
      ambientMusic.stop();
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Auto-switch built-in ambient track when walking between zones
  useEffect(() => {
    if (!autoZoneMusic || selection.kind !== 'ambient') return;
    const nextTrackId = getAmbientTrackForZone(currentZoneId);
    if (nextTrackId !== selection.trackId) {
      setSelection({ kind: 'ambient', trackId: nextTrackId });
    }
  }, [autoZoneMusic, currentZoneId, selection]);

  // Resolve currently active track metadata
  const activeCustomTrack = useMemo<CustomMusicTrack | null>(() => {
    if (selection.kind === 'teacher-bgm') return teacherTrack;
    if (selection.kind === 'custom') {
      return customTracks.find((t) => t.id === selection.id) ?? null;
    }
    return null;
  }, [selection, teacherTrack, customTracks]);

  const activeTitle = useMemo(() => {
    if (selection.kind === 'ambient') {
      return (
        AMBIENT_TRACKS.find((t) => t.id === selection.trackId)?.title ?? 'Starlight Atrium'
      );
    }
    return activeCustomTrack?.title ?? 'Starlight Atrium';
  }, [selection, activeCustomTrack]);

  // Report playing status up to parent HUD button
  useEffect(() => {
    onPlayingStateChange(isPlaying, activeTitle);
  }, [isPlaying, activeTitle, onPlayingStateChange]);

  // Sync volume with both ambient synth and HTML5 <audio>
  useEffect(() => {
    ambientMusic.setVolume(volume);
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Master playback coordinator across Ambient Synth, HTML5 Audio, and YouTube iframe
  useEffect(() => {
    setAudioError(null);
    const audioEl = audioRef.current;

    if (!isPlaying) {
      ambientMusic.stop();
      if (audioEl) {
        audioEl.pause();
      }
      return;
    }

    if (selection.kind === 'ambient') {
      if (audioEl) audioEl.pause();
      ambientMusic.play(selection.trackId);
      return;
    }

    // Playing custom or teacher track
    ambientMusic.stop();

    if (!activeCustomTrack) {
      setSelection({ kind: 'ambient', trackId: 'starlight-atrium' });
      return;
    }

    if (activeCustomTrack.sourceType === 'youtube') {
      if (audioEl) audioEl.pause();
      return;
    }

    // Audio URL or Local File via <audio>
    if (audioEl) {
      if (audioEl.src !== activeCustomTrack.url) {
        audioEl.src = activeCustomTrack.url;
      }
      audioEl.volume = volume;
      void audioEl.play().catch(() => {
        setAudioError('ไม่สามารถเล่นไฟล์เสียงนี้ได้ กรุณาลองกดปุ่มเล่นอีกครั้ง หรือตรวจสอบลิงก์ไฟล์เสียง');
      });
    }
  }, [isPlaying, selection, activeCustomTrack, volume]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleSelectAmbient = (trackId: AmbientTrackId) => {
    setSelection({ kind: 'ambient', trackId });
    setIsPlaying(true);
  };

  const handleSelectTeacherTrack = () => {
    if (!teacherTrack) return;
    setSelection({ kind: 'teacher-bgm' });
    setIsPlaying(true);
  };

  const handleSelectCustomTrack = (id: string) => {
    setSelection({ kind: 'custom', id });
    setIsPlaying(true);
  };

  const handleDeleteCustomTrack = (id: string) => {
    const target = customTracks.find((t) => t.id === id);
    if (target?.sourceType === 'local-file') {
      URL.revokeObjectURL(target.url);
    }
    setCustomTracks((prev) => prev.filter((t) => t.id !== id));
    if (selection.kind === 'custom' && selection.id === id) {
      setSelection({ kind: 'ambient', trackId: 'starlight-atrium' });
    }
  };

  const handleLocalFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name)) {
      setFormError('กรุณาเลือกไฟล์เสียง (.mp3, .wav, .m4a, .ogg)');
      return;
    }

    const blobUrl = URL.createObjectURL(file);
    blobUrlsRef.current.push(blobUrl);

    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 60) || 'เพลงจากเครื่องของฉัน';
    const newTrack: CustomMusicTrack = {
      id: `local_${Date.now()}`,
      title: cleanName,
      sourceType: 'local-file',
      url: blobUrl,
    };

    setCustomTracks((prev) => [newTrack, ...prev].slice(0, 12));
    setSelection({ kind: 'custom', id: newTrack.id });
    setIsPlaying(true);
    setFormError(null);
  };

  const handleAddUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawUrl = urlInput.trim();
    if (!/^https:\/\/.+/.test(rawUrl)) {
      setFormError('กรุณาวางลิงก์ที่ขึ้นต้นด้วย https:// (เช่น ลิงก์ YouTube หรือไฟล์ .mp3)');
      return;
    }

    const ytId = parseYouTubeVideoId(rawUrl);
    const derivedTitle =
      titleInput.trim().slice(0, 60) ||
      (ytId ? `YouTube Track (${ytId.slice(0, 6)})` : 'เพลงจากลิงก์ภายนอก');

    const newTrack: CustomMusicTrack = {
      id: `url_${Date.now()}`,
      title: derivedTitle,
      sourceType: ytId ? 'youtube' : 'audio-url',
      url: rawUrl,
      youtubeId: ytId ?? undefined,
    };

    setCustomTracks((prev) => [newTrack, ...prev].slice(0, 12));
    setSelection({ kind: 'custom', id: newTrack.id });
    setIsPlaying(true);
    setUrlInput('');
    setTitleInput('');
    setFormError(null);
    setShowUrlForm(false);
  };

  const activeYoutubeId =
    isPlaying && activeCustomTrack?.sourceType === 'youtube'
      ? activeCustomTrack.youtubeId ?? null
      : null;

  return (
    <>
      {/* Persistent HTML5 Audio element (continues playing while drawer is closed) */}
      <audio ref={audioRef} loop className="hidden" />

      {/* Persistent YouTube background embed when a YouTube track is active and drawer is closed */}
      {activeYoutubeId && !open && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -bottom-10 -left-10 h-1 w-1 overflow-hidden opacity-0"
        >
          <iframe
            title="Gallery Background YouTube Music"
            width="200"
            height="200"
            src={`https://www.youtube.com/embed/${activeYoutubeId}?autoplay=1&loop=1&playlist=${activeYoutubeId}&enablejsapi=1`}
            allow="autoplay; encrypted-media"
          />
        </div>
      )}

      {/* Hidden local file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a"
        onChange={handleLocalFilePick}
        className="hidden"
      />

      {/* Collapsible Floating Chic Music Player Drawer */}
      {open && (
        <aside
          aria-label="เครื่องเล่นเพลงประกอบนิทรรศการ"
          className="pointer-events-auto fixed top-[74px] left-3 z-40 flex max-h-[calc(100vh-110px)] w-[calc(100vw-24px)] max-w-[368px] flex-col overflow-hidden rounded-2xl border border-[#EAB949]/35 bg-[#0A0F1F]/95 shadow-[0_24px_70px_-18px_rgba(0,0,0,0.92)] backdrop-blur-xl sm:top-[84px] sm:left-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#11192F]/90 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAB949]/40 bg-[#192340] text-[#F7D774] ${
                  isPlaying ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '6s' }}
              >
                <Disc3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#EAB949]">Gallery Music Lounge</p>
                <p className="truncate text-sm font-bold text-white">{activeTitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="พับหน้าต่างเครื่องเล่นเพลง"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Primary Play/Pause + Volume Controls */}
          <div className="border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#EAB949] px-4 text-xs font-bold text-[#070911] shadow-[0_8px_22px_-8px_rgba(234,185,73,0.75)] transition-colors hover:bg-[#F7D774]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>หยุดเพลง</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>เปิดเพลง</span>
                  </>
                )}
              </button>

              {/* Volume slider (for Ambient Synth & Audio files) */}
              <div className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVolume((v) => (v > 0 ? 0 : 0.5))}
                  className="text-slate-300 hover:text-white"
                  aria-label={volume === 0 ? 'เปิดเสียงเพลง' : 'ปิดเสียงเพลง'}
                >
                  {volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="ระดับเสียงเพลง"
                  className="h-1.5 w-full cursor-pointer accent-[#EAB949]"
                />
              </div>
            </div>

            {audioError && (
              <p className="mt-2 rounded-lg border border-rose-500/35 bg-rose-950/40 px-2.5 py-1.5 text-[11px] text-rose-200">
                {audioError}
              </p>
            )}

            {/* Embedded visible YouTube mini-player when a YouTube track is active */}
            {activeYoutubeId && (
              <div className="mt-3 overflow-hidden rounded-xl border border-white/15 bg-black">
                <iframe
                  title={`YouTube Player: ${activeTitle}`}
                  className="h-[158px] w-full"
                  src={`https://www.youtube.com/embed/${activeYoutubeId}?autoplay=1&loop=1&playlist=${activeYoutubeId}`}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
                <p className="bg-[#0C1224] px-2.5 py-1 text-[10px] text-slate-400">
                  พับหน้าต่างนี้ได้ เพลง YouTube จะเล่นต่อเนื่องระหว่างเดินชมผลงาน
                </p>
              </div>
            )}
          </div>

          {/* Scrollable Playlist & Add Custom Music */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
            {/* Quick Add Your Own Music Buttons */}
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                ใส่เพลงฟังเอง
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-[#121B33] px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-[#38BDF8] hover:text-[#7DD3FC]"
                >
                  <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>อัปโหลด .MP3</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUrlForm((prev) => !prev);
                    setFormError(null);
                  }}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    showUrlForm
                      ? 'border-[#EAB949] bg-[#222B4A] text-[#F7D774]'
                      : 'border-white/15 bg-[#121B33] text-slate-100 hover:border-[#EAB949] hover:text-[#F7D774]'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>วางลิงก์ YouTube</span>
                </button>
              </div>

              {showUrlForm && (
                <form
                  onSubmit={handleAddUrlSubmit}
                  className="mt-2.5 space-y-2 rounded-xl border border-white/10 bg-[#0D1426] p-3"
                >
                  <input
                    type="text"
                    maxLength={60}
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="ชื่อเพลง (ไม่บังคับ)"
                    className="min-h-[36px] w-full rounded-lg border border-white/15 bg-[#070B16] px-3 text-xs text-white placeholder:text-slate-500 focus:border-[#EAB949] focus:outline-none"
                  />
                  <input
                    type="url"
                    required
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="วางลิงก์ YouTube หรือไฟล์ .mp3 (https://...)"
                    className="min-h-[36px] w-full rounded-lg border border-white/15 bg-[#070B16] px-3 text-xs text-white placeholder:text-slate-500 focus:border-[#EAB949] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#EAB949] px-3 text-xs font-bold text-[#070911] hover:bg-[#F7D774]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>เพิ่มเข้าเพลย์ลิสต์และเล่นเลย</span>
                  </button>
                </form>
              )}

              {formError && (
                <p className="mt-2 text-[11px] text-rose-300">{formError}</p>
              )}
            </div>

            {/* Teacher Recommended Official Gallery Track */}
            {teacherTrack && (
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-[#EAB949] uppercase">
                  เพลงประจำนิทรรศการ (ครูตั้งค่าไว้)
                </p>
                <button
                  type="button"
                  onClick={handleSelectTeacherTrack}
                  className={`mt-1.5 flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    selection.kind === 'teacher-bgm'
                      ? 'border-[#EAB949] bg-[#1C243F] text-white'
                      : 'border-white/10 bg-[#0E1528] text-slate-200 hover:border-white/25'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#EAB949]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {teacherTrack.title}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {teacherTrack.sourceType === 'youtube' ? 'YouTube' : 'Audio Stream'}
                      </p>
                    </div>
                  </div>
                  <Play className="h-3.5 w-3.5 shrink-0 text-[#EAB949]" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* User Added Custom Tracks */}
            {customTracks.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  เพลงที่คุณเพิ่มไว้ ({customTracks.length})
                </p>
                <div className="mt-1.5 space-y-1.5">
                  {customTracks.map((track) => {
                    const active = selection.kind === 'custom' && selection.id === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                          active
                            ? 'border-[#38BDF8] bg-[#15243D]'
                            : 'border-white/10 bg-[#0E1528] hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectCustomTrack(track.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <Music
                            className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">
                              {track.title}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {track.sourceType === 'youtube'
                                ? 'YouTube'
                                : track.sourceType === 'local-file'
                                ? 'ไฟล์จากเครื่อง'
                                : 'ลิงก์ไฟล์เสียง'}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomTrack(track.id)}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-950/60 hover:text-rose-300"
                          aria-label={`ลบเพลง ${track.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4 Built-In Gallery Ambient Tracks */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                  เพลงบรรยากาศหอศิลป์ในตัว
                </p>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={autoZoneMusic}
                    onChange={(e) => setAutoZoneMusic(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#EAB949]"
                  />
                  <span>เปลี่ยนตามโซน</span>
                </label>
              </div>

              <div className="mt-2 space-y-1.5">
                {AMBIENT_TRACKS.map((track) => {
                  const active =
                    selection.kind === 'ambient' && selection.trackId === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleSelectAmbient(track.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-white/30 bg-[#162039]'
                          : 'border-white/[0.08] bg-[#0E1528]/80 hover:border-white/20'
                      }`}
                      style={
                        active
                          ? { borderColor: `${track.accent}80` }
                          : undefined
                      }
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: track.accent }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {track.title}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {track.subtitle}
                          </p>
                        </div>
                      </div>
                      {active && isPlaying ? (
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-[#F7D774]">
                          กำลังเล่น
                        </span>
                      ) : (
                        <Play className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
