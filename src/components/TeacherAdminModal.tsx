import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Database,
  ExternalLink,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  Music,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ARTWORK_KIND_LABELS,
  AURA_COLOR_OPTIONS,
  AVATAR_PRESETS,
  BOOTH_SLOTS,
  MEDIA_TYPE_OPTIONS,
  type ArtworkKind,
  type AvatarId,
  type BoothMediaType,
  type ExhibitionBooth,
  type GallerySettings,
} from '../data/galleryData';
import {
  removeBooth,
  saveBooth,
  saveGallerySettings,
  seedInitialExhibitionData,
  uploadBoothMediaFile,
  type BoothDraftInput,
} from '../services/galleryService';
import { detectSuggestedMediaType } from '../utils/mediaParser';
import { AvatarSvg } from './AvatarSvg';
import { PortfolioMediaViewer } from './PortfolioMediaViewer';

interface TeacherAdminModalProps {
  open: boolean;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  signingIn: boolean;
  authError: { message: string; code: string; suggestNewTab: boolean } | null;
  settings: GallerySettings;
  booths: ExhibitionBooth[];
  hasCloudBooths: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSettingsSaved: (next: GallerySettings) => void;
  onClose: () => void;
}

type AdminTab = 'booths' | 'settings';

function createEmptyDraft(usedSlots: Set<number>, defaultClass: string): BoothDraftInput {
  let nextSlot = 0;
  for (let i = 0; i < BOOTH_SLOTS.length; i++) {
    if (!usedSlots.has(i)) {
      nextSlot = i;
      break;
    }
  }
  return {
    boothCode: `บูธ ${String(nextSlot + 1).padStart(2, '0')}`,
    slotIndex: nextSlot,
    auraColor: AURA_COLOR_OPTIONS[nextSlot % AURA_COLOR_OPTIONS.length].hex,
    title: '',
    category: 'วิทยาการคำนวณ',
    studentName: '',
    studentNickname: '',
    studentClass: defaultClass || 'ม.3/1',
    studentAvatar: 'boy',
    concept: '',
    description: '',
    tools: ['React', 'Design'],
    artworkKind: 'solar-greenhouse',
    imageUrl: '',
    mediaType: 'image',
    mediaUrl: '',
    externalLink: '',
    published: true,
  };
}

export function TeacherAdminModal({
  open,
  user,
  isAdmin,
  authLoading,
  signingIn,
  authError,
  settings,
  booths,
  hasCloudBooths,
  onSignInGoogle,
  onSignOut,
  onSettingsSaved,
  onClose,
}: TeacherAdminModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('booths');
  const [editingBooth, setEditingBooth] = useState<ExhibitionBooth | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [boothDraft, setBoothDraft] = useState<BoothDraftInput>(() =>
    createEmptyDraft(new Set(), settings.classroomLabel)
  );
  const [toolsInput, setToolsInput] = useState('');

  const [settingsDraft, setSettingsDraft] = useState<GallerySettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadHelperMsg, setUploadHelperMsg] = useState<string | null>(null);
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const usedSlots = new Set(booths.map((b) => b.slotIndex));

  const startCreateBooth = () => {
    const draft = createEmptyDraft(usedSlots, settings.classroomLabel);
    setEditingBooth(null);
    setIsCreatingNew(true);
    setBoothDraft(draft);
    setToolsInput(draft.tools.join(', '));
    setStatusMessage(null);
    setUploadHelperMsg(null);
  };

  const startEditBooth = (booth: ExhibitionBooth) => {
    setEditingBooth(booth);
    setIsCreatingNew(false);
    const derivedType: BoothMediaType =
      booth.mediaType ?? (booth.imageUrl ? 'image' : 'artwork');
    setBoothDraft({
      id: booth.id,
      boothCode: booth.boothCode,
      slotIndex: booth.slotIndex,
      auraColor: booth.auraColor,
      title: booth.title,
      category: booth.category,
      studentName: booth.studentName,
      studentNickname: booth.studentNickname,
      studentClass: booth.studentClass,
      studentAvatar: booth.studentAvatar,
      concept: booth.concept,
      description: booth.description,
      tools: booth.tools,
      artworkKind: booth.artworkKind,
      imageUrl: booth.imageUrl,
      mediaType: derivedType,
      mediaUrl: booth.mediaUrl || booth.imageUrl || '',
      externalLink: booth.externalLink || '',
      published: booth.published,
    });
    setToolsInput(booth.tools.join(', '));
    setStatusMessage(null);
    setUploadHelperMsg(null);
  };

  const cancelBoothEditor = () => {
    setEditingBooth(null);
    setIsCreatingNew(false);
    setStatusMessage(null);
    setUploadHelperMsg(null);
  };

  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;

    setUploadProgress(1);
    setUploadHelperMsg(null);
    setStatusMessage(null);

    try {
      const downloadUrl = await uploadBoothMediaFile(file, user.uid, (pct) => {
        setUploadProgress(pct);
      });

      let detectedType: BoothMediaType = boothDraft.mediaType;
      if (file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name)) {
        detectedType = 'video';
      } else if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        detectedType = 'document';
      } else if (file.type.startsWith('image/')) {
        detectedType = boothDraft.mediaType === 'infographic' ? 'infographic' : 'image';
      }

      setBoothDraft((prev) => ({
        ...prev,
        mediaType: detectedType,
        mediaUrl: downloadUrl,
        imageUrl: detectedType === 'image' || detectedType === 'infographic' ? downloadUrl : prev.imageUrl,
      }));
      setStatusMessage({
        type: 'success',
        text: `อัปโหลดไฟล์ "${file.name}" สำเร็จแล้ว! ตรวจสอบตัวอย่างด้านล่างแล้วกดบันทึกผลงานได้เลย`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setUploadHelperMsg(
        msg.includes('25 MB')
          ? msg
          : 'ยังไม่ได้เปิดใช้งาน Firebase Storage บนโปรเจกต์นี้ (หรือสิทธิ์อัปโหลดยังไม่เปิด) — วิธีที่ง่ายที่สุด: อัปโหลดไฟล์ลง Google Drive (แชร์แบบ ทุกคนที่มีลิงก์) หรือ YouTube / Canva แล้วนำลิงก์มาวางในช่องด้านล่าง ระบบจะแสดงภาพ/วิดีโอ/สไลด์ให้ทันที!'
      );
    } finally {
      setUploadProgress(null);
    }
  };

  const handleSaveBooth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!boothDraft.title.trim() || !boothDraft.studentName.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'กรุณากรอกชื่อผลงานและชื่อนักเรียนผู้สร้างให้ครบถ้วน',
      });
      return;
    }
    const cleanMediaUrl = boothDraft.mediaUrl.trim();
    const cleanExtLink = boothDraft.externalLink.trim();
    if (cleanMediaUrl && !/^https:\/\/.+/.test(cleanMediaUrl)) {
      setStatusMessage({
        type: 'error',
        text: 'ลิงก์ไฟล์ผลงานต้องขึ้นต้นด้วย https:// เท่านั้น',
      });
      return;
    }
    if (cleanExtLink && !/^https:\/\/.+/.test(cleanExtLink)) {
      setStatusMessage({
        type: 'error',
        text: 'ลิงก์เว็บไซต์/ผลงานเพิ่มเติมต้องขึ้นต้นด้วย https:// เท่านั้น',
      });
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    try {
      const parsedTools = toolsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);
      await saveBooth({ ...boothDraft, tools: parsedTools }, editingBooth, user.uid);
      setStatusMessage({
        type: 'success',
        text: isCreatingNew
          ? 'เพิ่มผลงานใหม่ขึ้นฐานข้อมูลออนไลน์เรียบร้อยแล้ว'
          : 'บันทึกการแก้ไขผลงานเรียบร้อยแล้ว',
      });
      setEditingBooth(null);
      setIsCreatingNew(false);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'ไม่สามารถบันทึกผลงานได้',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBooth = async (booth: ExhibitionBooth) => {
    if (!booth.isFromCloud) {
      setStatusMessage({
        type: 'error',
        text: 'ผลงานตัวอย่างยังไม่ได้บันทึกลงฐานข้อมูล กดปุ่ม "นำเข้าชุดตัวอย่างลงฐานข้อมูล" ก่อนแก้ไขหรือลบ',
      });
      return;
    }
    setSaving(true);
    setStatusMessage(null);
    try {
      await removeBooth(booth.id);
      setStatusMessage({ type: 'success', text: `ลบ "${booth.title}" ออกจากหอศิลป์แล้ว` });
      if (editingBooth?.id === booth.id) {
        setEditingBooth(null);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'ไม่สามารถลบผลงานได้',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSeedDemo = async () => {
    if (!user) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      await seedInitialExhibitionData(user.uid);
      setStatusMessage({
        type: 'success',
        text: 'บันทึกชุดผลงานตัวอย่าง 6 บูธลงฐานข้อมูลออนไลน์แล้ว พร้อมแก้ไขได้ทันที',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'ไม่สามารถนำเข้าข้อมูลตัวอย่างได้',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const rawBgmUrl = (settingsDraft.bgmUrl ?? '').trim();
    if (rawBgmUrl && !/^https:\/\/.+/.test(rawBgmUrl)) {
      setStatusMessage({
        type: 'error',
        text: 'ลิงก์เพลงประกอบต้องขึ้นต้นด้วย https:// เท่านั้น (เช่น ลิงก์ YouTube หรือไฟล์ .mp3)',
      });
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    try {
      const normalizedDraft: GallerySettings = {
        ...settingsDraft,
        bgmTitle: (settingsDraft.bgmTitle ?? '').trim(),
        bgmUrl: rawBgmUrl,
      };
      await saveGallerySettings(normalizedDraft, user.uid);
      onSettingsSaved(normalizedDraft);
      setStatusMessage({
        type: 'success',
        text: 'อัปเดตชื่อนิทรรศการ ชื่อวิชา ป้ายบอกทาง และเพลงประกอบเรียบร้อยแล้ว',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'ไม่สามารถบันทึกการตั้งค่าได้',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-admin-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060D]/85 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#EAB949]/45 bg-[#0E1425] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#141D35] px-6 py-4">
          <div>
            <p className="text-xs font-medium text-[#EAB949]">Teacher Management · ฐานข้อมูลออนไลน์</p>
            <h2 id="teacher-admin-title" className="mt-0.5 text-xl font-bold text-white">
              จัดการผลงานและตั้งค่านิทรรศการ
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/30 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">ออกจากระบบ</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0A0F1D] text-slate-300 hover:border-[#EAB949] hover:text-white"
              aria-label="ปิดหน้าต่างจัดการ"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {authLoading ? (
            <div className="py-16 text-center text-sm text-slate-400">กำลังตรวจสอบสิทธิ์ผู้ใช้งาน...</div>
          ) : !user ? (
            <div className="mx-auto max-w-md py-8 text-center">
              <Settings className="mx-auto h-11 w-11 text-[#EAB949]" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-bold text-white">เข้าสู่ระบบสำหรับครูผู้ดูแลนิทรรศการ</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                เข้าสู่ระบบด้วยบัญชี Google เพื่อแก้ไขชื่อวิชา ชื่อนิทรรศการ เพิ่ม/ลบผลงานนักเรียน
                ตั้งค่าเพลงประกอบ และบันทึกข้อมูลออนไลน์แบบเรียลไทม์
              </p>

              <button
                type="button"
                disabled={signingIn}
                onClick={() => void onSignInGoogle()}
                className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#EAB949] px-6 py-2.5 text-sm font-bold text-[#070911] transition-colors hover:bg-[#F7D774] disabled:opacity-65"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>กำลังเปิดหน้าต่างเข้าสู่ระบบ Google...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>เข้าสู่ระบบด้วย Google</span>
                  </>
                )}
              </button>

              {authError && (
                <div className="mt-5 rounded-xl border border-rose-500/40 bg-rose-950/45 p-4 text-left text-xs leading-relaxed text-rose-100">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-rose-200">{authError.message}</p>
                      <p className="mt-1 font-mono text-[11px] text-rose-300/80">
                        รหัสข้อผิดพลาด: {authError.code}
                      </p>
                      {authError.suggestNewTab && (
                        <a
                          href={typeof window !== 'undefined' ? window.location.href : '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#EAB949]/60 bg-[#1B2238] px-3.5 py-1.5 text-xs font-semibold text-[#F7D774] transition-colors hover:border-[#EAB949] hover:bg-[#252E4A]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>เปิดเว็บในแท็บใหม่เพื่อเข้าสู่ระบบ</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!authError && (
                <p className="mt-4 text-xs text-slate-400">
                  หากกดแล้วหน้าต่าง Google ไม่เด้งขึ้น (เพราะเบราว์เซอร์บล็อกป๊อปอัปในหน้าตัวอย่าง){' '}
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#7DD3FC] underline underline-offset-2 hover:text-white"
                  >
                    คลิกเปิดเว็บในแท็บเต็มที่นี่
                  </a>
                </p>
              )}
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto max-w-md py-10 text-center">
              <p className="text-base font-semibold text-white">
                บัญชี {user.email} ยังไม่มีสิทธิ์ผู้ดูแลระบบ
              </p>
              <p className="mt-2 text-sm text-slate-400">
                คุณยังสามารถเดินชมผลงานและกดมอบหัวใจบันทึกออนไลน์ได้ตามปกติ
                หากต้องการแก้ไขผลงาน กรุณาเข้าสู่ระบบด้วยบัญชีครูผู้สร้างแอปนี้
              </p>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 px-5 py-2 text-sm font-semibold text-slate-200 hover:border-[#EAB949]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>เปลี่ยนบัญชีผู้ใช้</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Signed-in Teacher Banner + Tabs */}
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0A0F1D] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('booths');
                      setStatusMessage(null);
                    }}
                    className={`min-h-[38px] whitespace-nowrap rounded-lg px-4 py-1.5 text-xs font-semibold sm:text-sm ${
                      activeTab === 'booths'
                        ? 'bg-[#EAB949] text-[#070911]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    จัดการบูธผลงาน ({booths.length}/12)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('settings');
                      setEditingBooth(null);
                      setIsCreatingNew(false);
                      setStatusMessage(null);
                    }}
                    className={`min-h-[38px] whitespace-nowrap rounded-lg px-4 py-1.5 text-xs font-semibold sm:text-sm ${
                      activeTab === 'settings'
                        ? 'bg-[#EAB949] text-[#070911]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    ตั้งค่าชื่อวิชาและห้องเรียน
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  ครูผู้ดูแล: <span className="font-medium text-slate-200">{user.email}</span>
                </p>
              </div>

              {/* Status Feedback Banner */}
              {statusMessage && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
                    statusMessage.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/50 text-rose-200'
                  }`}
                >
                  {statusMessage.type === 'success' && <Check className="h-4 w-4 shrink-0" />}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              {/* Tab 1: Booths CRUD */}
              {activeTab === 'booths' && (
                <div>
                  {/* Optional 1-click seed if Firestore has no booths yet */}
                  {!hasCloudBooths && !isCreatingNew && !editingBooth && (
                    <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-[#38BDF8]/35 bg-[#101C32] p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          ฐานข้อมูลออนไลน์ยังว่างอยู่ (กำลังแสดงชุดข้อมูลตัวอย่าง)
                        </p>
                        <p className="mt-0.5 text-xs text-slate-300">
                          กดปุ่มด้านขวาเพื่อนำเข้า 6 บูธตัวอย่างลงฐานข้อมูล แล้วแก้ไขหรือเพิ่มผลงานใหม่ได้ทันที
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleSeedDemo()}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-bold text-[#070911] hover:bg-[#7DD3FC] disabled:opacity-60"
                      >
                        <Database className="h-4 w-4" aria-hidden="true" />
                        <span>นำเข้าชุดตัวอย่างลงฐานข้อมูล</span>
                      </button>
                    </div>
                  )}

                  {isCreatingNew || editingBooth ? (
                    /* Booth Create / Edit Form */
                    <form onSubmit={(e) => void handleSaveBooth(e)} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-white">
                          {isCreatingNew ? 'เพิ่มผลงานนักเรียนใหม่' : `แก้ไขผลงาน: ${editingBooth?.title}`}
                        </h3>
                        <button
                          type="button"
                          onClick={cancelBoothEditor}
                          className="text-xs font-medium text-slate-400 hover:text-white"
                        >
                          ยกเลิกและกลับรายการ
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            ชื่อผลงาน *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={boothDraft.title}
                            onChange={(e) =>
                              setBoothDraft({ ...boothDraft, title: e.target.value })
                            }
                            placeholder="เช่น หุ่นยนต์รดน้ำอัตโนมัติ"
                            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            ชื่อวิชา / หมวดหมู่ผลงาน *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={60}
                            value={boothDraft.category}
                            onChange={(e) =>
                              setBoothDraft({ ...boothDraft, category: e.target.value })
                            }
                            placeholder="เช่น วิทยาการคำนวณ, ศิลปะดิจิทัล"
                            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            ชื่อ-นามสกุล นักเรียน *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            value={boothDraft.studentName}
                            onChange={(e) =>
                              setBoothDraft({ ...boothDraft, studentName: e.target.value })
                            }
                            placeholder="เช่น ด.ช. ธนกฤต ศิริโรจน์"
                            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              ชื่อเล่น *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={30}
                              value={boothDraft.studentNickname}
                              onChange={(e) =>
                                setBoothDraft({ ...boothDraft, studentNickname: e.target.value })
                              }
                              placeholder="เช่น กฤต"
                              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              ห้องเรียน *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={30}
                              value={boothDraft.studentClass}
                              onChange={(e) =>
                                setBoothDraft({ ...boothDraft, studentClass: e.target.value })
                              }
                              placeholder="เช่น ม.3/1"
                              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            รหัสบูธ & ตำแหน่งบนแผนที่
                          </label>
                          <div className="mt-1.5 grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              maxLength={20}
                              value={boothDraft.boothCode}
                              onChange={(e) =>
                                setBoothDraft({ ...boothDraft, boothCode: e.target.value })
                              }
                              className="min-h-[42px] rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            />
                            <select
                              value={boothDraft.slotIndex}
                              onChange={(e) =>
                                setBoothDraft({
                                  ...boothDraft,
                                  slotIndex: Number(e.target.value),
                                })
                              }
                              className="col-span-2 min-h-[42px] rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            >
                              {BOOTH_SLOTS.map((slot) => (
                                <option key={slot.slotIndex} value={slot.slotIndex}>
                                  ช่อง {slot.slotIndex + 1} ({slot.label})
                                  {usedSlots.has(slot.slotIndex) &&
                                  editingBooth?.slotIndex !== slot.slotIndex
                                    ? ' · มีบูธแล้ว'
                                    : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            ภาพผลงานเวกเตอร์ในตัว & สีออร่าบูธ
                          </label>
                          <div className="mt-1.5 grid grid-cols-2 gap-2">
                            <select
                              value={boothDraft.artworkKind}
                              onChange={(e) =>
                                setBoothDraft({
                                  ...boothDraft,
                                  artworkKind: e.target.value as ArtworkKind,
                                })
                              }
                              className="min-h-[42px] rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            >
                              {Object.entries(ARTWORK_KIND_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>
                                  {label}
                                </option>
                              ))}
                            </select>
                            <select
                              value={boothDraft.auraColor}
                              onChange={(e) =>
                                setBoothDraft({ ...boothDraft, auraColor: e.target.value })
                              }
                              className="min-h-[42px] rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            >
                              {AURA_COLOR_OPTIONS.map((opt) => (
                                <option key={opt.hex} value={opt.hex}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Student Avatar Picker */}
                      <div>
                        <p className="text-xs font-medium text-slate-300">อวตารตัวละครของนักเรียน</p>
                        <div className="mt-1.5 grid grid-cols-4 gap-2">
                          {AVATAR_PRESETS.map((preset) => {
                            const active = boothDraft.studentAvatar === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  setBoothDraft({
                                    ...boothDraft,
                                    studentAvatar: preset.id as AvatarId,
                                  })
                                }
                                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                                  active
                                    ? 'border-[#EAB949] bg-[#19223B] text-[#F7D774]'
                                    : 'border-white/10 bg-[#090D18] text-slate-300 hover:border-white/25'
                                }`}
                              >
                                <AvatarSvg avatarId={preset.id} className="h-7 w-7 shrink-0" />
                                <span className="hidden sm:inline">{preset.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          แนวคิดหลัก (1 ประโยคสั้นๆ) *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={200}
                          value={boothDraft.concept}
                          onChange={(e) =>
                            setBoothDraft({ ...boothDraft, concept: e.target.value })
                          }
                          placeholder="สรุปแนวคิดสำคัญของชิ้นงานนี้"
                          className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          คำอธิบายรายละเอียดผลงาน *
                        </label>
                        <textarea
                          required
                          rows={3}
                          maxLength={1000}
                          value={boothDraft.description}
                          onChange={(e) =>
                            setBoothDraft({ ...boothDraft, description: e.target.value })
                          }
                          placeholder="อธิบายขั้นตอนการทำ ผลลัพธ์ และจุดเด่นของผลงาน"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#090D18] p-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          เครื่องมือที่ใช้ (คั่นด้วยเครื่องหมายจุลภาค ,)
                        </label>
                        <input
                          type="text"
                          value={toolsInput}
                          onChange={(e) => setToolsInput(e.target.value)}
                          placeholder="เช่น Canva, Arduino, Python, Premiere Pro"
                          className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>

                      {/* Multi-Format Media Showcase Studio */}
                      <div className="space-y-3.5 rounded-2xl border border-[#38BDF8]/30 bg-[#0C1427] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-sm font-bold text-white">
                            <Layers className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                            <span>สื่อผลงานที่แสดงบนบูธ (ภาพ / อินโฟกราฟิก / วิดีโอ / เว็บไซต์ / PDF)</span>
                          </div>

                          <input
                            ref={mediaFileInputRef}
                            type="file"
                            accept="image/*,video/mp4,video/webm,application/pdf"
                            onChange={(e) => void handleMediaFileUpload(e)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={uploadProgress !== null}
                            onClick={() => mediaFileInputRef.current?.click()}
                            className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#38BDF8]/50 bg-[#12243F] px-3 py-1.5 text-xs font-semibold text-[#7DD3FC] transition-colors hover:border-[#38BDF8] hover:text-white disabled:opacity-60"
                          >
                            {uploadProgress !== null ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                <span>กำลังอัปโหลด {uploadProgress}%</span>
                              </>
                            ) : (
                              <>
                                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>อัปโหลดไฟล์จากเครื่อง</span>
                              </>
                            )}
                          </button>
                        </div>

                        {uploadHelperMsg && (
                          <div className="rounded-xl border border-amber-400/35 bg-amber-950/35 p-3 text-xs leading-relaxed text-amber-100">
                            <p>{uploadHelperMsg}</p>
                            <a
                              href="https://console.firebase.google.com/project/turnkey-shell-qn50x/storage"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#F7D774] underline underline-offset-2"
                            >
                              <span>เปิดตั้งค่า Firebase Storage (หากต้องการอัปโหลดตรง)</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              ประเภทสื่อผลงาน
                            </label>
                            <select
                              value={boothDraft.mediaType}
                              onChange={(e) =>
                                setBoothDraft({
                                  ...boothDraft,
                                  mediaType: e.target.value as BoothMediaType,
                                })
                              }
                              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#080C17] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            >
                              {MEDIA_TYPE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              ลิงก์ไฟล์ผลงานหลัก (YouTube / Google Drive / Canva / เว็บ / ภาพ)
                            </label>
                            <input
                              type="url"
                              maxLength={500}
                              value={boothDraft.mediaUrl}
                              onChange={(e) => {
                                const val = e.target.value;
                                const suggested = val.trim()
                                  ? detectSuggestedMediaType(val)
                                  : boothDraft.mediaType;
                                setBoothDraft((prev) => ({
                                  ...prev,
                                  mediaUrl: val,
                                  imageUrl:
                                    suggested === 'image' || suggested === 'infographic'
                                      ? val
                                      : prev.imageUrl,
                                  mediaType:
                                    prev.mediaType === 'artwork' || val.trim().length > 12
                                      ? suggested
                                      : prev.mediaType,
                                }));
                              }}
                              placeholder={
                                MEDIA_TYPE_OPTIONS.find((o) => o.value === boothDraft.mediaType)
                                  ?.placeholder ?? 'https://...'
                              }
                              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#080C17] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            ลิงก์เว็บไซต์หรือไฟล์เพิ่มเติม (ไม่บังคับ · แสดงเป็นปุ่มกดเปิดเต็มจอ)
                          </label>
                          <input
                            type="url"
                            maxLength={500}
                            value={boothDraft.externalLink}
                            onChange={(e) =>
                              setBoothDraft({ ...boothDraft, externalLink: e.target.value })
                            }
                            placeholder="เช่น ลิงก์เว็บไซต์นักเรียน, Canva, GitHub หรือ Google Drive โฟลเดอร์งาน"
                            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#080C17] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                          />
                        </div>

                        <p className="text-[11px] leading-relaxed text-slate-400">
                          เคล็ดลับ: รองรับลิงก์ <strong className="text-slate-200">Google Drive</strong> (ตั้งค่าแชร์เป็น “ทุกคนที่มีลิงก์”),{' '}
                          <strong className="text-slate-200">YouTube</strong>,{' '}
                          <strong className="text-slate-200">Canva</strong>,{' '}
                          <strong className="text-slate-200">Google Slides</strong>,{' '}
                          <strong className="text-slate-200">Scratch</strong> และ{' '}
                          <strong className="text-slate-200">เว็บไซต์นักเรียน</strong> โดยระบบจะแปลงเป็นตัวแสดงผลให้อัตโนมัติ
                        </p>

                        {/* Live Compact Media Preview inside Editor */}
                        {boothDraft.mediaUrl.trim() && /^https:\/\/.+/.test(boothDraft.mediaUrl.trim()) && (
                          <div className="pt-1">
                            <p className="mb-1.5 text-[11px] font-semibold text-[#EAB949]">
                              ตัวอย่างการแสดงผลจริงบนหน้าเว็บ:
                            </p>
                            <PortfolioMediaViewer
                              compact
                              title={boothDraft.title || 'ตัวอย่างผลงาน'}
                              artworkKind={boothDraft.artworkKind}
                              mediaType={boothDraft.mediaType}
                              mediaUrl={boothDraft.mediaUrl}
                              imageUrl={boothDraft.imageUrl}
                              externalLink={boothDraft.externalLink}
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                        <label className="inline-flex items-center gap-2 text-sm text-slate-200">
                          <input
                            type="checkbox"
                            checked={boothDraft.published}
                            onChange={(e) =>
                              setBoothDraft({ ...boothDraft, published: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#EAB949]"
                          />
                          <span>เผยแพร่ให้ผู้เข้าชมเห็นบนแผนที่</span>
                        </label>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={cancelBoothEditor}
                            className="min-h-[42px] rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white"
                          >
                            ยกเลิก
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#EAB949] px-5 py-2 text-sm font-bold text-[#070911] hover:bg-[#F7D774] disabled:opacity-60"
                          >
                            <Save className="h-4 w-4" aria-hidden="true" />
                            <span>{saving ? 'กำลังบันทึก...' : 'บันทึกผลงาน'}</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    /* Booths Management List */
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-4">
                        <p className="text-sm text-slate-300">
                          วางผลงานบนแผนที่ได้สูงสุด <span className="font-mono font-semibold text-white">12</span> บูธ
                        </p>
                        <button
                          type="button"
                          disabled={booths.length >= BOOTH_SLOTS.length}
                          onClick={startCreateBooth}
                          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#EAB949] px-4 py-2 text-xs font-bold text-[#070911] hover:bg-[#F7D774] disabled:opacity-50 sm:text-sm"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>เพิ่มผลงานใหม่</span>
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {booths.map((booth) => (
                          <div
                            key={booth.id}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#11182B] p-4 sm:flex-row sm:items-center"
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0A0F1D]">
                                <AvatarSvg avatarId={booth.studentAvatar} className="h-10 w-10" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs text-slate-400">
                                  {booth.boothCode} · ช่องที่ {booth.slotIndex + 1} · {booth.category}
                                  {!booth.published ? ' · ฉบับร่าง (ซ่อนอยู่)' : ''}
                                </p>
                                <h4 className="truncate text-sm font-bold text-white sm:text-base">
                                  {booth.title}
                                </h4>
                                <p className="text-xs text-slate-300">
                                  {booth.studentName} ({booth.studentNickname}) · {booth.studentClass}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={() => startEditBooth(booth)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#EAB949] hover:text-[#F7D774]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>แก้ไข</span>
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void handleDeleteBooth(booth)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:border-rose-400 hover:bg-rose-950/40"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>ลบ</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Gallery & Subject Settings */}
              {activeTab === 'settings' && (
                <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        ชื่อหอศิลป์ / ชื่อนิทรรศการ (แสดงบนผนังหอศิลป์และหน้าแรก)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={settingsDraft.exhibitionTitle}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, exhibitionTitle: e.target.value })
                        }
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        ชื่อรายวิชา
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={settingsDraft.subjectName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, subjectName: e.target.value })
                        }
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        ห้องเรียน / ระดับชั้น
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={settingsDraft.classroomLabel}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, classroomLabel: e.target.value })
                        }
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          ป้ายบอกทางซ้าย
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={40}
                          value={settingsDraft.leftSignLabel}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, leftSignLabel: e.target.value })
                          }
                          className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          ป้ายบอกทางขวา
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={40}
                          value={settingsDraft.rightSignLabel}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, rightSignLabel: e.target.value })
                          }
                          className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      คำอธิบายหน้าแรกนิทรรศการ
                    </label>
                    <textarea
                      required
                      rows={3}
                      maxLength={200}
                      value={settingsDraft.subtitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, subtitle: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#090D18] p-3 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                    />
                  </div>

                  {/* Gallery Background Music Configuration */}
                  <div className="rounded-xl border border-white/10 bg-[#10172B] p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#F7D774]">
                      <Music className="h-4 w-4" aria-hidden="true" />
                      <span>เพลงประกอบนิทรรศการ (ไม่บังคับ)</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      วางลิงก์ YouTube (เช่น https://youtu.be/...) หรือลิงก์ไฟล์ .mp3 แบบ https://
                      เพื่อให้แสดงเป็นเพลงแนะนำสำหรับผู้เข้าชมทุกคนในเครื่องเล่นเพลง
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          ชื่อเพลงประกอบ
                        </label>
                        <input
                          type="text"
                          maxLength={80}
                          value={settingsDraft.bgmTitle ?? ''}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, bgmTitle: e.target.value })
                          }
                          placeholder="เช่น Lo-Fi สำหรับเดินชมหอศิลป์"
                          className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          ลิงก์เพลง YouTube หรือไฟล์เสียง (https://)
                        </label>
                        <input
                          type="url"
                          maxLength={500}
                          value={settingsDraft.bgmUrl ?? ''}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, bgmUrl: e.target.value })
                          }
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#090D18] px-3.5 text-sm text-white focus:border-[#EAB949] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-white/10 pt-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EAB949] px-6 py-2 text-sm font-bold text-[#070911] hover:bg-[#F7D774] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่านิทรรศการ'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
