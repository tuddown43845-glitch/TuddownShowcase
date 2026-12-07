import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Check,
  Coins,
  Film,
  Image as ImageIcon,
  Layers,
  ScrollText,
  X,
} from 'lucide-react';
import {
  calculateStudentLevel,
  getStudentTotalXp,
  type QuestItem,
  type StudentAdventurer,
} from '../data/guildData';
import { AvatarPortrait } from './AvatarPortrait';
import { QuestVisualPreview } from './QuestVisualPreview';

interface QuestLogModalProps {
  student: StudentAdventurer | null;
  initialQuestId?: string | null;
  extraQuestKudos: Record<string, number>;
  studentTotalKudos: number;
  onGiveKudos: (questId: string) => void;
  onClose: () => void;
}

const RANK_COLOR: Record<QuestItem['rank'], string> = {
  'S-Rank': 'text-[#F7D774]',
  'A-Rank': 'text-[#7DD3FC]',
  'B-Rank': 'text-[#C4B5FD]',
};

export function QuestLogModal({
  student,
  initialQuestId,
  extraQuestKudos,
  studentTotalKudos,
  onGiveKudos,
  onClose,
}: QuestLogModalProps) {
  const [activeQuestId, setActiveQuestId] = useState<string>('');
  const [recentKudosQuestId, setRecentKudosQuestId] = useState<string | null>(null);

  useEffect(() => {
    if (!student) return;
    if (initialQuestId && student.quests.some((q) => q.id === initialQuestId)) {
      setActiveQuestId(initialQuestId);
    } else {
      setActiveQuestId(student.quests[0]?.id ?? '');
    }
  }, [student, initialQuestId]);

  useEffect(() => {
    if (!student) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [student, onClose]);

  const activeQuest =
    student?.quests.find((q) => q.id === activeQuestId) ?? student?.quests[0] ?? null;

  const handleKudosClick = (questId: string) => {
    onGiveKudos(questId);
    setRecentKudosQuestId(questId);
    window.setTimeout(() => {
      setRecentKudosQuestId((current) => (current === questId ? null : current));
    }, 900);
  };

  return (
    <AnimatePresence>
      {student && activeQuest && (
        <motion.div
          key="quest-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/85 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quest-modal-title"
        >
          <motion.div
            key="quest-modal-panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#EAB949]/30 bg-[#0D1322] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]"
          >
            {/* Modal Top Character Dossier Bar */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#11182C] px-6 py-5 sm:px-7">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#EAB949]/45 bg-[#080B14] sm:h-20 sm:w-20">
                  <AvatarPortrait
                    src={student.avatar}
                    alt={student.fullName}
                    fallbackName={student.fullName}
                    accent={student.accent}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-[#7DD3FC]">
                    {student.guildClass} ({student.classEn}) · {student.subject} · {student.grade}
                  </p>
                  <h2
                    id="quest-modal-title"
                    className="mt-0.5 text-xl font-bold text-white sm:text-2xl"
                  >
                    {student.rpgTitle}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-300">
                    {student.fullName} ({student.nickname}) · {student.rollNo} ·{' '}
                    <span className="font-mono font-semibold tabular-nums text-[#F7D774]">
                      LV.{calculateStudentLevel(student.quests.length)}
                    </span>{' '}
                    <span className="text-xs text-slate-400">
                      (คำนวณจาก {student.quests.length} ชิ้นงาน)
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0A0F1D] text-slate-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-[#EAB949]"
                aria-label="ปิดหน้าต่างแสดงผลงาน"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
              {/* Left Column: Character Bio, Skill Stats & Quest Inventory List */}
              <div className="border-b border-white/10 bg-[#0B101E] p-6 lg:col-span-5 lg:border-r lg:border-b-0">
                <p className="text-sm leading-relaxed text-slate-300">{student.bio}</p>
                <p className="mt-2.5 text-xs italic text-[#F7D774]/90">
                  &ldquo;{student.motto}&rdquo;
                </p>

                {/* Summary numbers & skill stats */}
                <div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                  <div>
                    <span className="text-xs text-slate-400">ค่าประสบการณ์รวม</span>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#C4B5FD]">
                      {getStudentTotalXp(student).toLocaleString()} XP
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400">เหรียญตราที่ได้รับ</span>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#F7D774]">
                      {studentTotalKudos.toLocaleString()} เหรียญ
                    </p>
                  </div>
                </div>

                {/* Compact Skill Bars */}
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { name: 'Creativity', value: student.stats.creativity, color: 'bg-[#9D6BFF]' },
                    { name: 'Coding', value: student.stats.coding, color: 'bg-[#38BDF8]' },
                    { name: 'Teamwork', value: student.stats.teamwork, color: 'bg-[#EAB949]' },
                  ].map((s) => (
                    <div key={s.name}>
                      <div className="flex items-baseline justify-between text-[11px]">
                        <span className="text-slate-400">{s.name}</span>
                        <span className="font-mono font-medium tabular-nums text-slate-200">
                          {s.value}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Inventory / Completed Quests List */}
                <div className="mt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                      <ScrollText className="h-4 w-4 text-[#EAB949]" aria-hidden="true" />
                      <span>คลังไอเทมผลงาน ({student.quests.length} ภารกิจ)</span>
                    </h3>
                    <span className="text-xs text-slate-400">เลือกเพื่อดูรายละเอียด</span>
                  </div>

                  <div className="space-y-2">
                    {student.quests.map((quest, index) => {
                      const isSelected = quest.id === activeQuest.id;
                      const questKudos = quest.kudos + (extraQuestKudos[quest.id] ?? 0);
                      return (
                        <button
                          key={quest.id}
                          type="button"
                          onClick={() => setActiveQuestId(quest.id)}
                          className={`flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                            isSelected
                              ? 'border-[#EAB949]/65 bg-[#161F38] text-white'
                              : 'border-white/8 bg-[#101627] text-slate-300 hover:border-white/20 hover:bg-[#141C32]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-slate-400">
                              <span className={`font-mono font-semibold ${RANK_COLOR[quest.rank]}`}>
                                {quest.rank}
                              </span>{' '}
                              · {quest.mediaKind}
                            </p>
                            <p className="mt-0.5 truncate text-sm font-semibold text-white">
                              0{index + 1}. {quest.title}
                            </p>
                          </div>

                          <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                            <span className="block font-semibold text-[#C4B5FD]">
                              +{quest.xp} XP
                            </span>
                            <span className="mt-0.5 block text-[11px] text-[#F7D774]/90">
                              {questKudos} เหรียญ
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Active Quest Detailed Showcase */}
              <div className="flex flex-col justify-between p-6 lg:col-span-7 sm:p-7">
                <div>
                  {/* Visual / Video preview */}
                  <QuestVisualPreview quest={activeQuest} />

                  {/* Unboxed Quest Metadata */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className={`font-mono font-semibold ${RANK_COLOR[activeQuest.rank]}`}>
                      {activeQuest.rank}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      {activeQuest.mediaKind === 'วิดีโอสาธิต' ? (
                        <Film className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                      ) : activeQuest.mediaKind === 'ต้นแบบโต้ตอบ' ? (
                        <Layers className="h-3.5 w-3.5 text-[#9D6BFF]" aria-hidden="true" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5 text-[#EAB949]" aria-hidden="true" />
                      )}
                      {activeQuest.mediaKind}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>ส่งภารกิจเมื่อ {activeQuest.completedDate}</span>
                  </div>

                  <h3 className="mt-2 text-2xl font-bold text-white">{activeQuest.title}</h3>
                  <p className="mt-1 text-sm font-medium text-[#7DD3FC]">{activeQuest.subtitle}</p>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                    {activeQuest.description}
                  </p>

                  {/* Key Highlights */}
                  {activeQuest.highlights.length > 0 && (
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p className="text-xs font-semibold text-slate-300">ผลลัพธ์ความสำเร็จของภารกิจ</p>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                        {activeQuest.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Award
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#EAB949]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tools used as clean unboxed typographic list */}
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="text-xs text-slate-400">
                      เครื่องมือและทักษะที่ใช้:{' '}
                      <span className="font-medium text-slate-200">
                        {activeQuest.tools.join(' · ')}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Quest XP & Give Kudos Action Footer */}
                <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-6">
                    <div>
                      <span className="block text-xs text-slate-400">รางวัลภารกิจ</span>
                      <span className="font-mono text-xl font-semibold tabular-nums text-[#C4B5FD]">
                        +{activeQuest.xp.toLocaleString()} XP
                      </span>
                    </div>
                    <div className="border-l border-white/10 pl-6">
                      <span className="block text-xs text-slate-400">เหรียญตราผลงานนี้</span>
                      <span className="font-mono text-xl font-semibold tabular-nums text-[#F7D774]">
                        {(activeQuest.kudos + (extraQuestKudos[activeQuest.id] ?? 0)).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleKudosClick(activeQuest.id)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#EAB949] px-6 py-2.5 text-sm font-semibold text-[#070911] shadow-[0_10px_28px_-10px_rgba(234,185,73,0.65)] transition-all duration-150 hover:bg-[#F7D774] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D774]"
                  >
                    {recentKudosQuestId === activeQuest.id ? (
                      <>
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>มอบเหรียญตราแล้ว (+1)</span>
                      </>
                    ) : (
                      <>
                        <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>ถูกใจ / มอบเหรียญตรา</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
