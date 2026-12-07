import { useState } from 'react';
import { Coins, Crown, Trophy } from 'lucide-react';
import {
  calculateStudentLevel,
  getStudentTotalXp,
  type StudentAdventurer,
} from '../data/guildData';
import { AvatarPortrait } from './AvatarPortrait';

interface HallOfFameProps {
  students: StudentAdventurer[];
  kudosByStudentId: Record<string, number>;
  onSelectStudent: (student: StudentAdventurer) => void;
}

type LeaderboardMetric = 'xp' | 'kudos';

export function HallOfFame({
  students,
  kudosByStudentId,
  onSelectStudent,
}: HallOfFameProps) {
  const [metric, setMetric] = useState<LeaderboardMetric>('xp');

  const ranked = [...students].sort((a, b) => {
    if (metric === 'xp') {
      return getStudentTotalXp(b) - getStudentTotalXp(a);
    }
    return (kudosByStudentId[b.id] ?? 0) - (kudosByStudentId[a.id] ?? 0);
  });

  const top3 = ranked.slice(0, 3);
  // Desktop podium display order: Rank 2 (left), Rank 1 (center elevated), Rank 3 (right)
  const podiumOrder = [
    { student: top3[1], rank: 2 as const },
    { student: top3[0], rank: 1 as const },
    { student: top3[2], rank: 3 as const },
  ].filter((entry): entry is { student: StudentAdventurer; rank: 1 | 2 | 3 } => Boolean(entry.student));

  return (
    <section
      id="hall-of-fame"
      className="border-t border-white/10 bg-[#0B0F1C]/80 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header & ranking criteria toggle */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#EAB949]">
              Hall of Fame · อันดับผู้กล้าประจำภาคเรียน
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              หอเกียรติยศ Top 3 แห่งกิลด์
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-400 sm:text-base">
              จัดอันดับอัตโนมัติจากคะแนนประสบการณ์สะสมและจำนวนเหรียญตราที่ผู้เข้าชมมอบให้
            </p>
          </div>

          {/* Interactive segmented control */}
          <div
            role="tablist"
            aria-label="เกณฑ์การจัดอันดับหอเกียรติยศ"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-[#111728] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={metric === 'xp'}
              onClick={() => setMetric('xp')}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                metric === 'xp'
                  ? 'bg-[#EAB949] text-[#070911]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>เรียงตามค่า XP</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={metric === 'kudos'}
              onClick={() => setMetric('kudos')}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                metric === 'kudos'
                  ? 'bg-[#EAB949] text-[#070911]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>เรียงตามเหรียญตรา</span>
            </button>
          </div>
        </div>

        {/* Top 3 Podium */}
        <div className="mt-12 grid grid-cols-1 items-end gap-6 md:grid-cols-3 lg:gap-8">
          {podiumOrder.map(({ student, rank }) => {
            const isFirst = rank === 1;
            const totalXp = getStudentTotalXp(student);
            const totalKudos = kudosByStudentId[student.id] ?? 0;
            const level = calculateStudentLevel(student.quests.length);

            const rankTheme =
              rank === 1
                ? {
                    border: 'border-[#EAB949]/60',
                    hover: 'guild-card-gold',
                    crownColor: 'text-[#F7D774]',
                    crownGlow: 'drop-shadow-[0_0_14px_rgba(234,185,73,0.75)]',
                    label: 'อันดับ 1 · แชมป์เปี้ยนแห่งกิลด์',
                    labelColor: 'text-[#F7D774]',
                    orderClass: 'order-1 md:order-2 md:-translate-y-4',
                    surface: 'bg-gradient-to-b from-[#1D1B1A] via-[#13192B] to-[#101626]',
                  }
                : rank === 2
                ? {
                    border: 'border-[#38BDF8]/40',
                    hover: 'guild-card-blue',
                    crownColor: 'text-[#7DD3FC]',
                    crownGlow: 'drop-shadow-[0_0_10px_rgba(56,189,248,0.55)]',
                    label: 'อันดับ 2 · รองแชมป์แห่งกิลด์',
                    labelColor: 'text-[#7DD3FC]',
                    orderClass: 'order-2 md:order-1',
                    surface: 'bg-[#111728]',
                  }
                : {
                    border: 'border-[#9D6BFF]/40',
                    hover: 'guild-card-violet',
                    crownColor: 'text-[#C4B5FD]',
                    crownGlow: 'drop-shadow-[0_0_10px_rgba(157,107,255,0.55)]',
                    label: 'อันดับ 3 · จอมเวทเกียรติยศ',
                    labelColor: 'text-[#C4B5FD]',
                    orderClass: 'order-3 md:order-3',
                    surface: 'bg-[#111728]',
                  };

            return (
              <button
                key={student.id}
                type="button"
                onClick={() => onSelectStudent(student)}
                className={`group relative flex flex-col items-center rounded-2xl border p-6 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAB949] ${rankTheme.border} ${rankTheme.surface} ${rankTheme.hover} ${rankTheme.orderClass}`}
              >
                {/* Floating Crown */}
                <div
                  className={`mb-4 flex flex-col items-center ${
                    isFirst ? 'animate-crown-float' : ''
                  }`}
                >
                  <Crown
                    className={`${isFirst ? 'h-9 w-9' : 'h-7 w-7'} ${rankTheme.crownColor} ${rankTheme.crownGlow}`}
                    aria-hidden="true"
                  />
                  <span className={`mt-1.5 text-xs font-semibold ${rankTheme.labelColor}`}>
                    {rankTheme.label}
                  </span>
                </div>

                {/* Circular Portrait with ornate double ring */}
                <div
                  className={`relative overflow-hidden rounded-full border-2 p-1 ${
                    isFirst
                      ? 'h-28 w-28 border-[#EAB949] shadow-[0_0_32px_-6px_rgba(234,185,73,0.45)]'
                      : rank === 2
                      ? 'h-24 w-24 border-[#38BDF8]/80'
                      : 'h-24 w-24 border-[#9D6BFF]/80'
                  }`}
                >
                  <AvatarPortrait
                    src={student.avatar}
                    alt={`อันดับ ${rank} ${student.fullName}`}
                    fallbackName={student.fullName}
                    accent={student.accent}
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                </div>

                <h3 className="mt-4 text-xl font-bold text-white group-hover:text-[#F7D774]">
                  {student.rpgTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  {student.fullName} ({student.nickname})
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {student.guildClass} · LV.{' '}
                  <span className="font-mono tabular-nums">{level}</span> ·{' '}
                  {student.quests.length} ชิ้นงาน
                </p>

                {/* Primary highlighted metric */}
                <div className="mt-5 grid w-full grid-cols-2 divide-x divide-white/10 border-t border-white/10 pt-4">
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-400">ค่าประสบการณ์</span>
                    <span
                      className={`mt-0.5 block font-mono text-base font-semibold tabular-nums ${
                        metric === 'xp' ? 'text-[#F7D774]' : 'text-slate-200'
                      }`}
                    >
                      {totalXp.toLocaleString()} XP
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-400">เหรียญตรา</span>
                    <span
                      className={`mt-0.5 block font-mono text-base font-semibold tabular-nums ${
                        metric === 'kudos' ? 'text-[#F7D774]' : 'text-slate-200'
                      }`}
                    >
                      {totalKudos.toLocaleString()}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
