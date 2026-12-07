import { useState } from 'react';
import { ArrowDownRight, ChevronRight, Compass } from 'lucide-react';
import {
  calculateStudentLevel,
  getStudentTotalXp,
  type StudentAdventurer,
} from '../data/guildData';
import { AvatarPortrait } from './AvatarPortrait';

interface HeroSectionProps {
  students: StudentAdventurer[];
  totalQuests: number;
  totalXp: number;
  totalKudos: number;
  onExploreRoster: () => void;
  onJumpToHallOfFame: () => void;
  onSelectStudent: (student: StudentAdventurer) => void;
}

export function HeroSection({
  students,
  totalQuests,
  totalXp,
  totalKudos,
  onExploreRoster,
  onJumpToHallOfFame,
  onSelectStudent,
}: HeroSectionProps) {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const activeHero = students[spotlightIndex] ?? students[0];
  const activeLevel = calculateStudentLevel(activeHero.quests.length);
  const activeXp = getStudentTotalXp(activeHero);

  return (
    <section id="hero" className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-20">
      {/* Subtle atmospheric dark-fantasy backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(157,107,255,0.28) 0%, rgba(56,189,248,0.14) 45%, rgba(7,9,17,0) 75%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Split-screen hero with equal-height columns on desktop */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Typographic hierarchy & primary CTA */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-4 text-sm font-medium text-[#EAB949]">
              ภาคเรียนที่ 2 · ปีการศึกษา 2569 · รายวิชาวิทยาการคำนวณและนวัตกรรม
            </p>

            <h1
              className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.5rem]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              ห้องเรียนจอมเวท ม.3/1
            </h1>

            <p
              className="mt-2 font-display text-base tracking-[0.14em] text-[#9D6BFF] sm:text-lg"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Adventurer&apos;s Guild Showcase
            </p>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              รวมพลังนักออกแบบ นักพัฒนาโค้ด ช่างกลนวัตกรรม และนักเล่าเรื่องดิจิทัล
              เปลี่ยนทุกโจทย์การเรียนรู้ในห้องเรียนให้กลายเป็นภารกิจระดับตำนาน
              พร้อมคลังผลงานที่ตรวจสอบและร่วมมอบเหรียญตราชื่นชมได้ทันที
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onExploreRoster}
                className="inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap rounded-xl bg-[#EAB949] px-7 py-3 text-sm font-semibold text-[#070911] shadow-[0_12px_32px_-12px_rgba(234,185,73,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7D774] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D774] sm:text-base"
              >
                <Compass className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>เข้าสู่กิลด์ (Explore Quests)</span>
              </button>

              <button
                type="button"
                onClick={onJumpToHallOfFame}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap text-sm font-medium text-slate-300 transition-colors hover:text-[#38BDF8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8]"
              >
                <span>ดูหอเกียรติยศ Top 3</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right column: Interactive Guild Spotlight Showcase */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-[#EAB949]/25 bg-[#0E1322] sm:min-h-[440px]">
              {/* Subtle rotating arcane astrolabe frame behind portrait */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 400"
                className="animate-runic-spin pointer-events-none absolute -top-16 -right-16 h-72 w-72 opacity-20"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="172"
                  fill="none"
                  stroke="#EAB949"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                />
                <circle cx="200" cy="200" r="136" fill="none" stroke="#38BDF8" strokeWidth="1" />
                <polygon
                  points="200,48 332,276 68,276"
                  fill="none"
                  stroke="#9D6BFF"
                  strokeWidth="1"
                />
              </svg>

              <AvatarPortrait
                src={activeHero.avatar}
                alt={`ภาพตัวละคร ${activeHero.fullName} — ${activeHero.rpgTitle}`}
                fallbackName={activeHero.fullName}
                accent={activeHero.accent}
                className="h-full w-full object-cover object-top transition-opacity duration-200 lg:absolute lg:inset-0"
              />

              {/* Measured dark contrast scrim for readable overlay text */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070911] via-[#070911]/55 to-transparent" />

              {/* Bottom info overlay + interactive preview switcher */}
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 sm:p-7">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-medium text-[#7DD3FC]">
                      {activeHero.guildClass} · {activeHero.subject} · LV.{' '}
                      <span className="font-mono tabular-nums">{activeLevel}</span>
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-white">
                      {activeHero.rpgTitle}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-300">
                      {activeHero.fullName} ({activeHero.nickname}) ·{' '}
                      <span className="font-mono tabular-nums text-[#F7D774]">
                        {activeXp.toLocaleString()} XP
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStudent(activeHero)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EAB949]/45 bg-[#0E1322]/90 px-4 py-2 text-xs font-semibold text-[#F7D774] backdrop-blur-sm transition-colors hover:border-[#EAB949] hover:bg-[#19223B] focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                  >
                    <span>เปิดดูคลังผลงาน</span>
                    <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                {/* Member switcher thumbnails */}
                <div className="flex items-center gap-2 border-t border-white/10 pt-4">
                  <span className="mr-1 text-xs text-slate-400">ตัวอย่างผู้กล้า</span>
                  <div className="flex items-center gap-2">
                    {students.slice(0, 4).map((student, idx) => {
                      const isSelected = idx === spotlightIndex;
                      return (
                        <button
                          key={student.id}
                          type="button"
                          onClick={() => setSpotlightIndex(idx)}
                          className={`relative h-10 w-10 overflow-hidden rounded-lg border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                            isSelected
                              ? 'scale-105 border-[#EAB949] ring-2 ring-[#EAB949]/35'
                              : 'border-white/15 opacity-70 hover:opacity-100'
                          }`}
                          aria-label={`ดูตัวอย่าง ${student.fullName} (${student.rpgTitle})`}
                          aria-pressed={isSelected}
                        >
                          <AvatarPortrait
                            src={student.avatar}
                            alt={student.fullName}
                            fallbackName={student.nickname}
                            accent={student.accent}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Guild Stats Strip below the hero split */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-white/10 py-7 lg:grid-cols-4 lg:gap-8">
          <div>
            <p className="text-xs font-medium text-slate-400">สมาชิกในกิลด์</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white sm:text-3xl">
              {students.length} <span className="font-sans text-sm font-normal text-slate-400">ผู้กล้า</span>
            </p>
          </div>

          <div className="lg:border-l lg:border-white/10 lg:pl-8">
            <p className="text-xs font-medium text-slate-400">ภารกิจสำเร็จรวม</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#38BDF8] sm:text-3xl">
              {totalQuests} <span className="font-sans text-sm font-normal text-slate-400">ชิ้นงาน</span>
            </p>
          </div>

          <div className="lg:border-l lg:border-white/10 lg:pl-8">
            <p className="text-xs font-medium text-slate-400">ค่าประสบการณ์รวมทั้งห้อง</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#C4B5FD] sm:text-3xl">
              {totalXp.toLocaleString()} <span className="font-mono text-sm font-normal text-slate-400">XP</span>
            </p>
          </div>

          <div className="lg:border-l lg:border-white/10 lg:pl-8">
            <p className="text-xs font-medium text-slate-400">เหรียญตราที่มอบแล้ว</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F7D774] sm:text-3xl">
              {totalKudos.toLocaleString()}{' '}
              <span className="font-sans text-sm font-normal text-slate-400">เหรียญ</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
