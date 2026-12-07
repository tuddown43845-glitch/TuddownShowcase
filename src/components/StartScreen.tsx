import { useState } from 'react';
import {
  Compass,
  Cpu,
  Disc3,
  Gamepad2,
  Keyboard,
  Leaf,
  Music,
  Music2,
  Palette,
  Settings,
  Sparkles,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  BOOTH_SLOTS,
  GALLERY_ZONES,
  type AvatarId,
  type ExhibitionBooth,
  type GallerySettings,
  type ZoneId,
} from '../data/galleryData';
import { AvatarSvg } from './AvatarSvg';

interface StartScreenProps {
  settings: GallerySettings;
  booths: ExhibitionBooth[];
  initialName: string;
  initialAvatar: AvatarId;
  musicPlaying: boolean;
  activeTrackTitle: string;
  onToggleMusicDrawer: () => void;
  onEnterGallery: (playerName: string, avatarId: AvatarId) => void;
  onOpenTeacherPanel: () => void;
}

const WING_ICONS: Record<Exclude<ZoneId, 'atrium'>, typeof Cpu> = {
  cyber: Cpu,
  botanical: Leaf,
  art: Palette,
  cosmic: Music2,
};

const WING_SUBTITLES: Record<Exclude<ZoneId, 'atrium'>, string> = {
  cyber: 'โครงงานนวัตกรรม AI โค้ดดิ้ง และเกมอินเทอร์แอคทีฟ',
  botanical: 'เทคโนโลยีเกษตรอัจฉริยะ เรือนกระจก และบรรจุภัณฑ์รักษ์โลก',
  art: 'หอศิลป์ร่วมสมัย จิตรกรรม วรรณศิลป์ และมรดกไทย',
  cosmic: 'ดนตรีอวกาศ ซาวด์ดีไซน์ และสื่อสร้างสรรค์มัลติมีเดีย',
};

export function StartScreen({
  settings,
  booths,
  initialName,
  initialAvatar,
  musicPlaying,
  activeTrackTitle,
  onToggleMusicDrawer,
  onEnterGallery,
  onOpenTeacherPanel,
}: StartScreenProps) {
  const [name, setName] = useState(initialName);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(initialAvatar);

  const selectedPreset =
    AVATAR_PRESETS.find((preset) => preset.id === selectedAvatar) ?? AVATAR_PRESETS[0];

  const wings = GALLERY_ZONES.filter((z) => z.id !== 'atrium');

  const countBoothsInZone = (zoneId: ZoneId) => {
    return booths.filter((b) => {
      const slot = BOOTH_SLOTS[b.slotIndex];
      return slot?.zoneId === zoneId;
    }).length;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterGallery(name.trim() || 'ผู้เข้าชม', selectedAvatar);
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#070911] px-4 py-8 sm:px-6 lg:px-10">
      {/* Refined ambient architectural backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 45% at 22% 18%, rgba(56,189,248,0.12), transparent 65%), radial-gradient(ellipse 60% 50% at 80% 82%, rgba(234,185,73,0.14), transparent 68%), linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 56px 56px, 56px 56px',
        }}
      />

      {/* Floating Music Player Trigger on Start Screen */}
      <button
        type="button"
        onClick={onToggleMusicDrawer}
        className={`fixed top-4 left-4 z-30 inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-[#EAB949] sm:top-5 sm:left-5 ${
          musicPlaying
            ? 'border-[#EAB949]/65 bg-[#19223B]/95 text-[#F7D774]'
            : 'border-white/15 bg-[#0C1223]/90 text-slate-200 hover:border-[#EAB949]/60 hover:text-white'
        }`}
        title="เปิดเครื่องเล่นเพลงและใส่เพลงฟังเอง"
      >
        {musicPlaying ? (
          <Disc3
            className="h-4 w-4 shrink-0 animate-spin text-[#EAB949]"
            style={{ animationDuration: '5s' }}
            aria-hidden="true"
          />
        ) : (
          <Music className="h-4 w-4 shrink-0 text-[#EAB949]" aria-hidden="true" />
        )}
        <span className="max-w-[140px] truncate">
          {musicPlaying ? activeTrackTitle : 'เปิดเพลง / ใส่เพลง'}
        </span>
      </button>

      <div className="relative mt-10 w-full max-w-5xl overflow-hidden rounded-3xl border border-[#EAB949]/25 bg-[#0C1120]/92 shadow-[0_32px_100px_-28px_rgba(0,0,0,0.92)] backdrop-blur-xl sm:mt-0">
        {/* Top delicate gilded hairline */}
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#EAB949]/70 to-transparent"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Editorial Column: Exhibition Identity + 4 Walkable Zones Showcase */}
          <section className="flex flex-col justify-between border-b border-white/10 bg-[#090D19]/75 p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#EAB949]">
                {settings.subjectName} · {settings.classroomLabel} · {booths.length} ผลงานจัดแสดง
              </p>

              <h1
                className="mt-3 text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {settings.exhibitionTitle}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {settings.subtitle}
              </p>

              {/* 4 Walkable Exhibition Wings */}
              <div className="mt-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                    4 โซนนิทรรศการเดินสำรวจ
                  </span>
                  <span
                    className="text-[11px] tracking-widest text-[#EAB949]/90 uppercase"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Grand Wings
                  </span>
                </div>

                <ul className="mt-3.5 space-y-3">
                  {wings.map((wing) => {
                    const wingKey = wing.id as Exclude<ZoneId, 'atrium'>;
                    const Icon = WING_ICONS[wingKey];
                    const wingCount = countBoothsInZone(wing.id);
                    return (
                      <li
                        key={wing.id}
                        className="group flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#0F162A]/70 px-3.5 py-2.5 transition-colors hover:border-white/15"
                      >
                        <div
                          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                          style={{
                            borderColor: `${wing.accent}45`,
                            backgroundColor: `${wing.accent}16`,
                            color: wing.accent,
                          }}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-white">
                              {wing.nameTh}
                            </p>
                            <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
                              {wingCount} บูธ
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                            {WING_SUBTITLES[wingKey]}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Hub highlight footer */}
            <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-4 text-xs text-slate-400">
              <Sparkles className="h-4 w-4 shrink-0 text-[#EAB949]" aria-hidden="true" />
              <span>
                เชื่อมต่อทุกโซนผ่าน <strong className="font-medium text-slate-200">โถงกลางแห่งดวงดาว</strong> พร้อมระบบวาร์ปด่วนบนแผนที่ย่อ
              </span>
            </div>
          </section>

          {/* Right Interactive Column: Visitor Character & Entry */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7"
          >
            <div>
              {/* Chic Avatar Pedestal Preview Strip */}
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121A31]/90 via-[#0E1528]/90 to-[#0A0F1D]/90 p-4">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#EAB949]/35 bg-[#090E1A]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 rounded-full opacity-35 blur-md"
                    style={{ backgroundColor: selectedPreset.accentColor }}
                  />
                  <AvatarSvg avatarId={selectedAvatar} className="relative h-16 w-16" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#EAB949]">บัตรผู้เข้าชมนิทรรศการ</p>
                  <p className="mt-0.5 truncate text-xl font-bold text-white">
                    {name.trim() || 'ผู้เข้าชม'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {selectedPreset.label} · {selectedPreset.role}
                  </p>
                </div>
              </div>

              {/* Nickname Input */}
              <div className="mt-6">
                <label
                  htmlFor="player-nickname"
                  className="block text-sm font-semibold text-slate-200"
                >
                  ตั้งชื่อเล่นผู้เข้าชม
                </label>
                <input
                  id="player-nickname"
                  type="text"
                  maxLength={18}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="พิมพ์ชื่อเล่นของคุณ (หากเว้นว่างจะใช้ชื่อ ผู้เข้าชม)"
                  className="mt-2 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#080C17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#EAB949] focus:outline-none sm:text-base"
                />
              </div>

              {/* Avatar Picker Grid */}
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-200">เลือกอวตารตัวละคร</p>
                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {AVATAR_PRESETS.map((preset) => {
                    const isSelected = selectedAvatar === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedAvatar(preset.id)}
                        aria-pressed={isSelected}
                        className={`flex flex-col items-center rounded-xl border p-3 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                          isSelected
                            ? 'border-[#EAB949] bg-[#18213A] shadow-[0_0_26px_-10px_rgba(234,185,73,0.65)]'
                            : 'border-white/10 bg-[#0A0F1D] hover:border-white/25 hover:bg-[#121A30]'
                        }`}
                      >
                        <AvatarSvg avatarId={preset.id} className="h-12 w-12" />
                        <span className="mt-2 text-xs font-semibold text-white sm:text-sm">
                          {preset.label}
                        </span>
                        <span className="mt-0.5 text-[11px] text-slate-400">
                          {preset.role}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-7">
              {/* Concise Controls Guide */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-y border-white/10 py-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Keyboard className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                  <span>WASD / ลูกศร เดิน · Shift วิ่งไว · Spacebar ชมผลงาน</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Gamepad2 className="h-4 w-4 shrink-0 text-[#EAB949]" aria-hidden="true" />
                  <span>รองรับจอยสติ๊กบนมือถือและแตะบูธโดยตรง</span>
                </span>
              </div>

              {/* Primary CTA + Teacher Management */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#EAB949] to-[#F3CA63] px-6 py-3 text-base font-bold text-[#070911] shadow-[0_14px_34px_-12px_rgba(234,185,73,0.7)] transition-all duration-150 hover:brightness-105 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D774]"
                >
                  <Compass className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>เข้าสู่หอศิลป์ (Enter Gallery)</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTeacherPanel}
                  className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#121A30] px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-[#EAB949] hover:text-[#F7D774] focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                >
                  <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>จัดการผลงาน (ครู)</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
