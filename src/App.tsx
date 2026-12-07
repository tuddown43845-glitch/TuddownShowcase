import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Compass,
  Disc3,
  Music,
  Settings,
  UserCog,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  auth,
  browserPopupRedirectResolver,
  googleProvider,
} from './firebase';
import {
  DEFAULT_GALLERY_SETTINGS,
  EXHIBITION_BOOTHS,
  GALLERY_ZONES,
  PLAYER_SPAWN,
  type AvatarId,
  type ExhibitionBooth,
  type GallerySettings,
  type ZoneDefinition,
} from './data/galleryData';
import { GALLERY_TOUR_STOPS } from './data/tourGuideData';
import {
  checkIsAdminUser,
  checkUserLikedBooth,
  fetchGallerySettings,
  likeBoothAtomic,
  subscribeToBooths,
} from './services/galleryService';
import { StartScreen } from './components/StartScreen';
import {
  GalleryCanvas,
  type TeleportCommand,
  type TourGuideTarget,
  type VirtualInputState,
} from './components/GalleryCanvas';
import { MiniMapHud } from './components/MiniMapHud';
import { VirtualControls } from './components/VirtualControls';
import { PortfolioModal } from './components/PortfolioModal';
import { TeacherAdminModal } from './components/TeacherAdminModal';
import { MusicPlayerDrawer } from './components/MusicPlayerDrawer';
import { TourGuideOverlay } from './components/TourGuideOverlay';
import { AvatarSvg } from './components/AvatarSvg';
import { soundFx } from './utils/soundFx';

type GamePhase = 'TITLE_MENU' | 'PLAYING';

interface AuthErrorState {
  message: string;
  code: string;
  suggestNewTab: boolean;
}

function formatFirebaseAuthError(err: unknown): AuthErrorState {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? 'auth/unknown')
      : 'auth/unknown';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return {
        code,
        message:
          'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ Google กรุณากดอนุญาตป๊อปอัป หรือกดปุ่มด้านล่างเพื่อเปิดเว็บในแท็บใหม่',
        suggestNewTab: true,
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        message:
          'หน้าต่างเข้าสู่ระบบ Google ถูกปิดก่อนเสร็จสิ้น หากหน้าต่างไม่โหลดในหน้าตัวอย่าง กรุณาเปิดเว็บในแท็บใหม่แล้วลองอีกครั้ง',
        suggestNewTab: true,
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'มีหน้าต่างเข้าสู่ระบบเปิดซ้อนอยู่ กรุณารอสักครู่แล้วกดเข้าสู่ระบบอีกครั้ง',
        suggestNewTab: false,
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        message: `โดเมนปัจจุบัน (${host}) ยังไม่ได้รับอนุญาตให้เข้าสู่ระบบ กรุณาเปิดผ่านลิงก์แอปหลักในแท็บใหม่`,
        suggestNewTab: true,
      };
    case 'auth/operation-not-supported-in-this-environment':
      return {
        code,
        message:
          'เบราว์เซอร์จำกัดการเข้าสู่ระบบภายในหน้าต่างฝัง (iframe) กรุณากดเปิดเว็บในแท็บใหม่เพื่อเข้าสู่ระบบด้วย Google',
        suggestNewTab: true,
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'เชื่อมต่อเครือข่ายไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
        suggestNewTab: false,
      };
    case 'auth/internal-error':
      return {
        code,
        message:
          'เบราว์เซอร์อาจบล็อกคุกกี้บุคคลที่สามขณะเปิดหน้าต่าง Google ในหน้าตัวอย่าง กรุณากดเปิดเว็บในแท็บใหม่เพื่อเข้าสู่ระบบ',
        suggestNewTab: true,
      };
    default:
      return {
        code,
        message:
          'ไม่สามารถเปิดหน้าต่างเข้าสู่ระบบ Google ได้ กรุณาลองกดอีกครั้งหรือเปิดเว็บในแท็บใหม่',
        suggestNewTab: true,
      };
  }
}

export default function App() {
  const [gamePhase, setGamePhase] = useState<GamePhase>('TITLE_MENU');
  const [playerName, setPlayerName] = useState('ผู้เข้าชม');
  const [avatarId, setAvatarId] = useState<AvatarId>('wizard');
  const [isMuted, setIsMuted] = useState(false);

  // Music Player Drawer state (persistent across Start Screen & Gallery)
  const [musicDrawerOpen, setMusicDrawerOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [activeTrackTitle, setActiveTrackTitle] = useState('Starlight Atrium');

  // Firebase Auth & Role state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorState | null>(null);

  // Live Gallery Settings & Booths synced with Firestore
  const [settings, setSettings] = useState<GallerySettings>(DEFAULT_GALLERY_SETTINGS);
  const [cloudBooths, setCloudBooths] = useState<ExhibitionBooth[]>([]);
  const [hasCloudBooths, setHasCloudBooths] = useState(false);

  // Game, Zone, Tour Guide & Modal UI states
  const [playerPos, setPlayerPos] = useState(PLAYER_SPAWN);
  const [currentZone, setCurrentZone] = useState<ZoneDefinition>(GALLERY_ZONES[0]);
  const [teleportCommand, setTeleportCommand] = useState<TeleportCommand | null>(null);
  const [tourGuideOpen, setTourGuideOpen] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const [hasGreetedTour, setHasGreetedTour] = useState(false);
  const [nearbyBooth, setNearbyBooth] = useState<ExhibitionBooth | null>(null);
  const [activeBoothId, setActiveBoothId] = useState<string | null>(null);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [visitedBoothIds, setVisitedBoothIds] = useState<Set<string>>(() => new Set());
  const [showCompleteToast, setShowCompleteToast] = useState(false);

  // Likes tracking (local fallback for unseeded demo booths + verified cloud liked set)
  const [localDemoLikes, setLocalDemoLikes] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const booth of EXHIBITION_BOOTHS) {
      initial[booth.id] = booth.initialLikes;
    }
    return initial;
  });
  const [likedCloudBoothIds, setLikedCloudBoothIds] = useState<Set<string>>(() => new Set());
  const [likeLoading, setLikeLoading] = useState(false);

  const virtualInputRef = useRef<VirtualInputState>({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  // 1. Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setIsAdmin(false);
        setAdminChecking(false);
        setLikedCloudBoothIds(new Set());
        return;
      }
      setAuthError(null);
      setAdminChecking(true);
      void checkIsAdminUser(currentUser)
        .then(setIsAdmin)
        .finally(() => setAdminChecking(false));
    });
    return unsub;
  }, []);

  // 2. Load Gallery Settings once on startup
  useEffect(() => {
    void fetchGallerySettings()
      .then(setSettings)
      .catch((err) => {
        console.error('Failed to load gallery settings:', err);
      });
  }, []);

  // 3. Subscribe to live Firestore booths once auth state is ready
  useEffect(() => {
    if (!authReady) return;
    const unsub = subscribeToBooths(
      isAdmin,
      (items) => {
        setCloudBooths(items);
        setHasCloudBooths(items.length > 0);
      },
      (err) => {
        console.error('Booth live sync error:', err);
      }
    );
    return unsub;
  }, [authReady, isAdmin]);

  // Display published booths on the map (fallback to local demo booths if DB is empty)
  const visibleMapBooths = useMemo(() => {
    if (hasCloudBooths) {
      return cloudBooths.filter((b) => b.published);
    }
    return EXHIBITION_BOOTHS;
  }, [cloudBooths, hasCloudBooths]);

  // All booths shown inside Teacher Management (includes drafts when cloud has data)
  const managementBooths = useMemo(() => {
    return hasCloudBooths ? cloudBooths : EXHIBITION_BOOTHS;
  }, [cloudBooths, hasCloudBooths]);

  const activeBooth = useMemo(() => {
    if (!activeBoothId) return null;
    return visibleMapBooths.find((b) => b.id === activeBoothId) ?? null;
  }, [activeBoothId, visibleMapBooths]);

  // Check if signed-in user already liked the currently opened cloud booth
  useEffect(() => {
    if (!activeBooth?.isFromCloud || !user) return;
    if (likedCloudBoothIds.has(activeBooth.id)) return;
    void checkUserLikedBooth(activeBooth.id, user.uid)
      .then((alreadyLiked) => {
        if (alreadyLiked) {
          setLikedCloudBoothIds((prev) => new Set(prev).add(activeBooth.id));
        }
      })
      .catch(() => {
        // Ignore read check errors cleanly
      });
  }, [activeBooth, user, likedCloudBoothIds]);

  const handleSignInGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-Out failed:', err);
    }
  }, []);

  const handleMusicPlayingChange = useCallback((playing: boolean, title: string) => {
    setMusicPlaying(playing);
    setActiveTrackTitle(title);
  }, []);

  const handleEnterGallery = (chosenName: string, chosenAvatar: AvatarId) => {
    setPlayerName(chosenName);
    setAvatarId(chosenAvatar);
    setCurrentZone(GALLERY_ZONES[0]);
    setGamePhase('PLAYING');
    if (!hasGreetedTour) {
      setTourStepIndex(0);
      setTourGuideOpen(true);
      setHasGreetedTour(true);
    }
    soundFx.playOpenBooth();
  };

  const handleWarpToZone = useCallback((zone: ZoneDefinition) => {
    setTeleportCommand({
      x: zone.warpPoint.x,
      y: zone.warpPoint.y,
      nonce: Date.now(),
    });
    setCurrentZone(zone);
    soundFx.playWarp();
  }, []);

  const handleZoneChangeFromWalk = useCallback((zone: ZoneDefinition) => {
    setCurrentZone(zone);
    const matchingStep = GALLERY_TOUR_STOPS.findIndex((s) => s.zoneId === zone.id);
    if (matchingStep >= 0) {
      setTourStepIndex(matchingStep);
    }
  }, []);

  const handleTourStepChange = useCallback(
    (nextIndex: number, autoWarp: boolean) => {
      const clamped = Math.max(0, Math.min(GALLERY_TOUR_STOPS.length - 1, nextIndex));
      setTourStepIndex(clamped);
      const stop = GALLERY_TOUR_STOPS[clamped];
      const targetZone = GALLERY_ZONES.find((z) => z.id === stop.zoneId);
      if (autoWarp && targetZone) {
        handleWarpToZone(targetZone);
      }
    },
    [handleWarpToZone]
  );

  const handleTalkToGuide = useCallback(() => {
    const idx = GALLERY_TOUR_STOPS.findIndex((s) => s.zoneId === currentZone.id);
    setTourStepIndex(idx >= 0 ? idx : 0);
    setTourGuideOpen(true);
    setMusicDrawerOpen(false);
    soundFx.playOpenBooth();
  }, [currentZone.id]);

  const tourGuideTarget = useMemo<TourGuideTarget | null>(() => {
    if (!tourGuideOpen) return null;
    const stop = GALLERY_TOUR_STOPS[tourStepIndex];
    const targetZone = stop ? GALLERY_ZONES.find((z) => z.id === stop.zoneId) : null;
    if (!targetZone) return null;
    return {
      x: targetZone.warpPoint.x,
      y: targetZone.warpPoint.y,
      color: targetZone.accent,
    };
  }, [tourGuideOpen, tourStepIndex]);

  const handleOpenBooth = useCallback(
    (booth: ExhibitionBooth) => {
      virtualInputRef.current = { up: false, down: false, left: false, right: false };
      setActiveBoothId(booth.id);
      setMusicDrawerOpen(false);
      soundFx.playOpenBooth();

      setVisitedBoothIds((prev) => {
        if (prev.has(booth.id)) return prev;
        const next = new Set(prev);
        next.add(booth.id);
        const total = visibleMapBooths.length;
        const count = visibleMapBooths.filter((b) => next.has(b.id)).length;
        if (total > 0 && count === total) {
          setShowCompleteToast(true);
          window.setTimeout(() => {
            soundFx.playAllExplored();
          }, 250);
        }
        return next;
      });
    },
    [visibleMapBooths]
  );

  const handleCloseBooth = useCallback(() => {
    setActiveBoothId(null);
    soundFx.playCloseModal();
  }, []);

  const handleLikeBooth = useCallback(
    async (booth: ExhibitionBooth) => {
      if (!booth.isFromCloud) {
        soundFx.playLikeHeart();
        setLocalDemoLikes((prev) => ({
          ...prev,
          [booth.id]: (prev[booth.id] ?? booth.initialLikes) + 1,
        }));
        return;
      }

      if (!user || likedCloudBoothIds.has(booth.id)) return;
      setLikeLoading(true);
      try {
        await likeBoothAtomic(booth.id, user.uid);
        soundFx.playLikeHeart();
        setLikedCloudBoothIds((prev) => new Set(prev).add(booth.id));
      } catch (err) {
        console.error('Atomic like error:', err);
      } finally {
        setLikeLoading(false);
      }
    },
    [user, likedCloudBoothIds]
  );

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundFx.muted = next;
  };

  const handleReturnToTitle = () => {
    virtualInputRef.current = { up: false, down: false, left: false, right: false };
    setActiveBoothId(null);
    setNearbyBooth(null);
    setGamePhase('TITLE_MENU');
  };

  const handleOpenTeacherModal = () => {
    virtualInputRef.current = { up: false, down: false, left: false, right: false };
    setActiveBoothId(null);
    setMusicDrawerOpen(false);
    setAuthError(null);
    setTeacherModalOpen(true);
  };

  const activeLikesCount = activeBooth
    ? activeBooth.isFromCloud
      ? activeBooth.initialLikes
      : localDemoLikes[activeBooth.id] ?? activeBooth.initialLikes
    : 0;

  return (
    <>
      {gamePhase === 'TITLE_MENU' ? (
        <StartScreen
          settings={settings}
          booths={visibleMapBooths}
          initialName={playerName === 'ผู้เข้าชม' ? '' : playerName}
          initialAvatar={avatarId}
          musicPlaying={musicPlaying}
          activeTrackTitle={activeTrackTitle}
          onToggleMusicDrawer={() => setMusicDrawerOpen((prev) => !prev)}
          onEnterGallery={handleEnterGallery}
          onOpenTeacherPanel={handleOpenTeacherModal}
        />
      ) : (
        <div className="relative h-screen w-screen overflow-hidden bg-[#070911] text-[#E6EBF5]">
          {/* Full-viewport 2D Top-Down RPG Multi-Zone Canvas */}
          <GalleryCanvas
            booths={visibleMapBooths}
            settings={settings}
            playerName={playerName}
            avatarId={avatarId}
            paused={Boolean(activeBooth) || teacherModalOpen}
            visitedBoothIds={visitedBoothIds}
            virtualInputRef={virtualInputRef}
            teleportCommand={teleportCommand}
            tourGuideTarget={tourGuideTarget}
            onNearbyBoothChange={setNearbyBooth}
            onZoneChange={handleZoneChangeFromWalk}
            onOpenBooth={handleOpenBooth}
            onTalkToGuide={handleTalkToGuide}
            onPlayerMove={setPlayerPos}
          />

          {/* Top HUD Overlay */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 sm:p-5">
            {/* Top-Left: Player Info, Tour Guide, Music Toggle & Teacher Controls */}
            <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/12 bg-[#0A0F1E]/90 px-3 py-2 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.85)] backdrop-blur-md">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAB949]/40 bg-[#141C32]">
                <AvatarSvg avatarId={avatarId} className="h-9 w-9" />
              </div>

              <div className="min-w-0 pr-1">
                <p className="truncate text-sm font-bold text-white">{playerName}</p>
                <p className="flex items-center gap-1.5 truncate text-[11px] text-slate-300 md:hidden">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: currentZone.accent }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{currentZone.shortLabel}</span>
                </p>
                <p className="hidden text-[11px] text-slate-400 md:block">
                  {settings.subjectName} · {settings.classroomLabel}
                </p>
              </div>

              <div className="flex items-center gap-1 border-l border-white/10 pl-2">
                {/* Museum Tour Guide Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    if (tourGuideOpen) {
                      setTourGuideOpen(false);
                    } else {
                      handleTalkToGuide();
                    }
                  }}
                  className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                    tourGuideOpen
                      ? 'border-[#EAB949]/70 bg-[#23203B] text-[#F7D774]'
                      : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  aria-label="เปิดไกด์นำชมหอศิลป์"
                  title="ไกด์นำชมหอศิลป์ 5 โซน"
                >
                  <Compass className="h-4 w-4 shrink-0 text-[#EAB949]" aria-hidden="true" />
                  <span className="hidden sm:inline">ไกด์นำชม</span>
                </button>
                {/* Gallery Music Player Toggle */}
                <button
                  type="button"
                  onClick={() => setMusicDrawerOpen((prev) => !prev)}
                  className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                    musicPlaying || musicDrawerOpen
                      ? 'border-[#38BDF8]/55 bg-[#12223C] text-[#7DD3FC]'
                      : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  aria-label="เปิดเครื่องเล่นเพลงและใส่เพลงฟังเอง"
                  title={musicPlaying ? `กำลังเล่น: ${activeTrackTitle}` : 'เปิดเพลง / ใส่เพลงฟังเอง'}
                >
                  {musicPlaying ? (
                    <Disc3
                      className="h-4 w-4 shrink-0 animate-spin"
                      style={{ animationDuration: '5s' }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">เพลง</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                  aria-label={isMuted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
                  title={isMuted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleReturnToTitle}
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                  title="เปลี่ยนตัวละคร"
                >
                  <UserCog className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden xl:inline">เปลี่ยนตัวละคร</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenTeacherModal}
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EAB949]/45 bg-[#19223B] px-3 text-xs font-semibold text-[#F7D774] transition-colors hover:border-[#EAB949] hover:bg-[#232F52] focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                  title="จัดการผลงานและชื่อวิชา"
                >
                  <Settings className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">จัดการผลงาน</span>
                </button>
              </div>
            </div>

            {/* Top-Right: Exploration Counter, 5-Zone Mini-Map & Fast Travel */}
            <MiniMapHud
              booths={visibleMapBooths}
              playerPos={playerPos}
              visitedBoothIds={visitedBoothIds}
              currentZoneId={currentZone.id}
              onWarpToZone={handleWarpToZone}
            />
          </div>

          {/* Floating Chic Top-Center Zone Nameplate (desktop/tablet) */}
          {!activeBooth && !teacherModalOpen && (
            <div className="pointer-events-none fixed top-4 left-1/2 z-30 hidden -translate-x-1/2 lg:block">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentZone.id}
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="flex flex-col items-center rounded-2xl border bg-[#0A0F1E]/88 px-5 py-2 text-center shadow-[0_14px_40px_-14px_rgba(0,0,0,0.9)] backdrop-blur-md"
                  style={{ borderColor: `${currentZone.accent}55` }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rotate-45"
                      style={{ backgroundColor: currentZone.accent }}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap text-sm font-bold tracking-wide text-white">
                      {currentZone.nameTh}
                    </span>
                    <span
                      className="h-2 w-2 shrink-0 rotate-45"
                      style={{ backgroundColor: currentZone.accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <span
                    className="mt-0.5 text-[10px] tracking-[0.2em] uppercase"
                    style={{
                      color: currentZone.accent,
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    {currentZone.nameEn}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Completion celebration toast */}
          {showCompleteToast && !activeBooth && !teacherModalOpen && (
            <div className="pointer-events-auto fixed top-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-[#EAB949]/65 bg-[#121A30]/95 px-4 py-2.5 text-xs shadow-xl backdrop-blur-md sm:text-sm">
              <Award className="h-5 w-5 shrink-0 text-[#F7D774]" aria-hidden="true" />
              <span className="font-semibold text-white">
                ยินดีด้วย! คุณสำรวจครบทั้ง {visibleMapBooths.length} ผลงานในนิทรรศการแล้ว
              </span>
              <button
                type="button"
                onClick={() => setShowCompleteToast(false)}
                className="ml-1 rounded-md px-2 py-0.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
              >
                ปิด
              </button>
            </div>
          )}

          {/* On-screen Virtual D-Pad & Action Button */}
          <VirtualControls
            virtualInputRef={virtualInputRef}
            nearbyBooth={nearbyBooth}
            hideOnMobile={tourGuideOpen}
            onAction={() => {
              if (nearbyBooth) {
                handleOpenBooth(nearbyBooth);
              }
            }}
          />

          {/* Interactive RPG Museum Tour Guide Dialogue */}
          <TourGuideOverlay
            open={tourGuideOpen && !activeBooth && !teacherModalOpen}
            stepIndex={tourStepIndex}
            currentZone={currentZone}
            settings={settings}
            booths={visibleMapBooths}
            visitedBoothIds={visitedBoothIds}
            onStepChange={handleTourStepChange}
            onWarpToZone={handleWarpToZone}
            onOpenBooth={handleOpenBooth}
            onClose={() => setTourGuideOpen(false)}
          />

          {/* RPG Portfolio Popup Modal */}
          <PortfolioModal
            booth={activeBooth}
            likesCount={activeLikesCount}
            hasLiked={activeBooth ? likedCloudBoothIds.has(activeBooth.id) : false}
            isSignedIn={Boolean(user?.emailVerified)}
            signingIn={signingIn}
            authError={authError}
            likeLoading={likeLoading}
            onLike={handleLikeBooth}
            onSignInForLike={handleSignInGoogle}
            onClose={handleCloseBooth}
          />
        </div>
      )}

      {/* Persistent Gallery Music Player Drawer (plays uninterrupted across screens) */}
      <MusicPlayerDrawer
        open={musicDrawerOpen}
        settings={settings}
        currentZoneId={currentZone.id}
        onClose={() => setMusicDrawerOpen(false)}
        onPlayingStateChange={handleMusicPlayingChange}
      />

      {/* Teacher Management Modal (accessible from both Start Screen and In-Game HUD) */}
      <TeacherAdminModal
        open={teacherModalOpen}
        user={user}
        isAdmin={isAdmin}
        authLoading={!authReady || adminChecking}
        signingIn={signingIn}
        authError={authError}
        settings={settings}
        booths={managementBooths}
        hasCloudBooths={hasCloudBooths}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onSettingsSaved={setSettings}
        onClose={() => setTeacherModalOpen(false)}
      />
    </>
  );
}
