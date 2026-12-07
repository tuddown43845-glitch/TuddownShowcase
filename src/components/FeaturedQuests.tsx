import { ArrowUpRight, Coins } from 'lucide-react';
import type { QuestItem, StudentAdventurer } from '../data/guildData';
import { QuestVisualPreview } from './QuestVisualPreview';

interface FeaturedQuestEntry {
  student: StudentAdventurer;
  quest: QuestItem;
}

interface FeaturedQuestsProps {
  entries: FeaturedQuestEntry[];
  extraQuestKudos: Record<string, number>;
  onOpenQuest: (student: StudentAdventurer, questId: string) => void;
}

export function FeaturedQuests({
  entries,
  extraQuestKudos,
  onOpenQuest,
}: FeaturedQuestsProps) {
  return (
    <section id="featured-quests" className="border-t border-white/10 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#38BDF8]">
            Featured Quests · ผลงานระดับ S-Rank ประจำภาคเรียน
          </p>
          <h2
            className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            ภารกิจเด่นแห่งห้องเรียนจอมเวท
          </h2>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            คัดสรรโครงงานสร้างสรรค์จากหลากหลายสายอาชีพ คลิกเพื่อเปิดอ่านบันทึกภารกิจและร่วมมอบเหรียญตรา
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
          {entries.map(({ student, quest }) => {
            const kudosCount = quest.kudos + (extraQuestKudos[quest.id] ?? 0);
            const hoverClass =
              quest.visualAccent === 'gold'
                ? 'guild-card-gold'
                : quest.visualAccent === 'blue'
                ? 'guild-card-blue'
                : 'guild-card-violet';

            return (
              <button
                key={quest.id}
                type="button"
                onClick={() => onOpenQuest(student, quest.id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111728] p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAB949] ${hoverClass}`}
              >
                <QuestVisualPreview quest={quest} compact />

                <div className="mt-4 flex flex-1 flex-col justify-between px-1">
                  <div>
                    <p className="text-xs text-slate-400">
                      <span className="font-mono font-semibold text-[#F7D774]">{quest.rank}</span>{' '}
                      · {quest.mediaKind} · {student.subject}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-white transition-colors group-hover:text-[#F7D774]">
                      {quest.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-400">
                      {quest.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                    <div className="min-w-0 truncate text-slate-300">
                      <span>{student.fullName}</span>
                    </div>

                    <div className="ml-3 flex shrink-0 items-center gap-3 font-mono tabular-nums">
                      <span className="text-[#C4B5FD]">+{quest.xp} XP</span>
                      <span className="inline-flex items-center gap-1 text-[#F7D774]">
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        {kudosCount}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                        aria-hidden="true"
                      />
                    </div>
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
