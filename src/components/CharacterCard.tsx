import { ChevronRight, Coins } from 'lucide-react';
import {
  calculateStudentLevel,
  getStudentTotalXp,
  type AccentTone,
  type StudentAdventurer,
} from '../data/guildData';
import { AvatarPortrait } from './AvatarPortrait';

interface CharacterCardProps {
  student: StudentAdventurer;
  totalKudos: number;
  onSelect: (student: StudentAdventurer) => void;
}

const HOVER_CLASS: Record<AccentTone, string> = {
  gold: 'guild-card-gold',
  violet: 'guild-card-violet',
  blue: 'guild-card-blue',
};

const LEVEL_TEXT_COLOR: Record<AccentTone, string> = {
  gold: 'text-[#F7D774]',
  violet: 'text-[#C4B5FD]',
  blue: 'text-[#7DD3FC]',
};

export function CharacterCard({ student, totalKudos, onSelect }: CharacterCardProps) {
  const level = calculateStudentLevel(student.quests.length);
  const totalXp = getStudentTotalXp(student);

  const statRows = [
    { label: 'Creativity', value: student.stats.creativity, barColor: 'bg-[#9D6BFF]' },
    { label: 'Coding', value: student.stats.coding, barColor: 'bg-[#38BDF8]' },
    { label: 'Teamwork', value: student.stats.teamwork, barColor: 'bg-[#EAB949]' },
  ];

  return (
    <button
      type="button"
      onClick={() => onSelect(student)}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111728] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAB949] ${HOVER_CLASS[student.accent]}`}
    >
      {/* Portrait header with measured gradient scrim */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0E1B]">
        <AvatarPortrait
          src={student.avatar}
          alt={`อวตารของ ${student.fullName} ฉายา ${student.rpgTitle}`}
          fallbackName={student.fullName}
          accent={student.accent}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111728] via-[#111728]/35 to-transparent" />

        {/* Unboxed Level & Quest Count overlay in bottom-left */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-3">
          <div>
            <p className="text-xs font-medium text-slate-300">
              {student.guildClass} · {student.subject}
            </p>
            <h3 className="mt-0.5 text-xl font-bold text-white transition-colors group-hover:text-[#F7D774]">
              {student.rpgTitle}
            </h3>
          </div>

          <div className="text-right">
            <span
              className={`block font-mono text-lg font-semibold leading-none tabular-nums ${LEVEL_TEXT_COLOR[student.accent]}`}
            >
              LV.{level}
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              {student.quests.length} ชิ้นงาน
            </span>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between p-5 pt-3">
        <div>
          <p className="text-sm font-medium text-slate-200">
            {student.fullName}{' '}
            <span className="text-slate-400">
              ({student.nickname}) · {student.rollNo}
            </span>
          </p>

          {/* Skill Stats Bars */}
          <div className="mt-4 space-y-2.5">
            {statRows.map((stat) => (
              <div key={stat.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400">{stat.label}</span>
                  <span className="font-mono font-medium tabular-nums text-slate-200">
                    {stat.value}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className={`h-full rounded-full ${stat.barColor}`}
                    style={{ width: `${stat.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer stats & view action */}
        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
          <div className="flex items-center gap-3 text-slate-300">
            <span className="font-mono font-semibold tabular-nums text-[#C4B5FD]">
              {totalXp.toLocaleString()} XP
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-medium tabular-nums text-[#F7D774]">
              <Coins className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {totalKudos}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-medium text-slate-300 transition-colors group-hover:text-white">
            <span>ดูผลงาน</span>
            <ChevronRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </button>
  );
}
