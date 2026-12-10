import { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  DIFFICULTY_META,
  POSITIVE_PRAISE_PHRASES,
  POSITIVE_RETRY_PHRASES,
  type ArenaDifficulty,
} from '../../../utils/arenaEngine';
import {
  playHintSound,
  playSuccessSound,
  playTapSound,
  speakIndonesian,
} from '../../../utils/earlyLearningAudio';
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';

interface BubbleItem {
  id: string;
  label: string;
  isTarget: boolean;
  popped: boolean;
  bgClass: string;
  floatDelay: string;
}

interface BubbleBalloonPopGameProps {
  variant: string; // 'letters-bubbles' | 'letters-balloons' | 'numbers-balloons'
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

const LETTERS_EASY = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const LETTERS_ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const BALLOON_COLORS = [
  'from-[#FF8FA3] to-[#F43F5E] text-white border-[#FDA4AF]',
  'from-[#60A5FA] to-[#2563EB] text-white border-[#93C5FD]',
  'from-[#FDE047] to-[#EAB308] text-[#10281B] border-[#FEF08A]',
  'from-[#4ADE80] to-[#16A34A] text-white border-[#86EFAC]',
  'from-[#C084FC] to-[#9333EA] text-white border-[#D8B4FE]',
  'from-[#FB923C] to-[#EA580C] text-white border-[#FDBA74]',
];

export function BubbleBalloonPopGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: BubbleBalloonPopGameProps) {
  const meta = DIFFICULTY_META[difficulty];
  const totalRounds = meta.roundsCount;
  const isBalloons = variant.includes('balloons');
  const isNumbers = variant === 'numbers-balloons';

  const rounds = useMemo(() => {
    const out: Array<{
      promptLabel: string;
      promptSpeech: string;
      targetDisplay: string;
      bubbles: BubbleItem[];
    }> = [];

    const countOptions = difficulty === 'mudah' ? 6 : difficulty === 'sedang' ? 8 : 10;

    for (let r = 0; r < totalRounds; r++) {
      if (isNumbers) {
        const targetNum = 1 + ((r * 3 + 1) % meta.numberMax);
        const pool: number[] = [];
        for (let n = 1; n <= meta.numberMax; n++) {
          if (n !== targetNum) pool.push(n);
        }
        const items: BubbleItem[] = [];
        const targetCopies = 2;
        for (let i = 0; i < targetCopies; i++) {
          items.push({
            id: `r${r}-t${i}`,
            label: String(targetNum),
            isTarget: true,
            popped: false,
            bgClass: BALLOON_COLORS[(r + i) % BALLOON_COLORS.length],
            floatDelay: `${(i * 0.25).toFixed(2)}s`,
          });
        }
        for (let i = 0; i < countOptions - targetCopies; i++) {
          const dec = pool[(r * 2 + i) % pool.length] ?? ((targetNum % meta.numberMax) + 1);
          items.push({
            id: `r${r}-d${i}`,
            label: String(dec),
            isTarget: false,
            popped: false,
            bgClass: BALLOON_COLORS[(r + i + 2) % BALLOON_COLORS.length],
            floatDelay: `${((i + 1) * 0.18).toFixed(2)}s`,
          });
        }
        // Deterministic shuffle per round
        items.sort((a, b) => ((a.id.charCodeAt(a.id.length - 1) * 7 + r) % 11) - ((b.id.charCodeAt(b.id.length - 1) * 7 + r) % 11));
        out.push({
          promptLabel: `Pecahkan semua balon angka ${targetNum}!`,
          promptSpeech: `Ayo cari dan pecahkan balon angka ${targetNum}!`,
          targetDisplay: String(targetNum),
          bubbles: items,
        });
      } else {
        const source = difficulty === 'mudah' ? LETTERS_EASY : LETTERS_ALL;
        const targetUpper = source[(r * 4 + 1) % source.length];
        const matchLowercase = variant === 'letters-balloons';
        const targetBubbleLabel = matchLowercase ? targetUpper.toLowerCase() : targetUpper;
        const distractors = source.filter((ch) => ch !== targetUpper);

        const items: BubbleItem[] = [];
        const targetCopies = 2;
        for (let i = 0; i < targetCopies; i++) {
          items.push({
            id: `r${r}-t${i}`,
            label: targetBubbleLabel,
            isTarget: true,
            popped: false,
            bgClass: BALLOON_COLORS[(r + i) % BALLOON_COLORS.length],
            floatDelay: `${(i * 0.3).toFixed(2)}s`,
          });
        }
        for (let i = 0; i < countOptions - targetCopies; i++) {
          const dChar = distractors[(r * 3 + i) % distractors.length];
          items.push({
            id: `r${r}-d${i}`,
            label: matchLowercase ? dChar.toLowerCase() : dChar,
            isTarget: false,
            popped: false,
            bgClass: BALLOON_COLORS[(r + i + 3) % BALLOON_COLORS.length],
            floatDelay: `${((i + 1) * 0.2).toFixed(2)}s`,
          });
        }
        items.sort((a, b) => a.label.localeCompare(b.label) * (r % 2 === 0 ? 1 : -1));
        out.push({
          promptLabel: matchLowercase
            ? `Pecahkan balon huruf kecil dari "${targetUpper}"!`
            : `Pecahkan gelembung huruf "${targetUpper}"!`,
          promptSpeech: matchLowercase
            ? `Ayo pecahkan balon huruf kecil dari huruf ${targetUpper}!`
            : `Ayo pecahkan gelembung huruf ${targetUpper}!`,
          targetDisplay: targetUpper,
          bubbles: items,
        });
      }
    }
    return out;
  }, [difficulty, isNumbers, meta.numberMax, totalRounds, variant]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [mistakesInRound, setMistakesInRound] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const currentRound = rounds[roundIdx];
  const remainingTargets = currentRound
    ? currentRound.bubbles.filter((b) => b.isTarget && !poppedIds.includes(b.id)).length
    : 0;

  useEffect(() => {
    if (currentRound) {
      speakIndonesian(currentRound.promptSpeech, { muted, mood: 'sapa' });
    }
  }, [roundIdx, currentRound, muted]);

  if (!currentRound) return null;

  const handlePop = (item: BubbleItem) => {
    if (poppedIds.includes(item.id)) return;

    if (item.isTarget) {
      playSuccessSound(muted);
      const nextPopped = [...poppedIds, item.id];
      setPoppedIds(nextPopped);
      setWrongId(null);

      const left = currentRound.bubbles.filter(
        (b) => b.isTarget && !nextPopped.includes(b.id),
      ).length;

      if (left === 0) {
        const roundPoint = mistakesInRound === 0 ? 1 : 0.7;
        const nextScore = score + roundPoint;
        setScore(nextScore);
        const praise = POSITIVE_PRAISE_PHRASES[roundIdx % POSITIVE_PRAISE_PHRASES.length];
        setFeedback({
          tone: 'correct',
          message: `${praise} Semua target pada langkah ini sudah ketemu!`,
        });
        onMascotSpeak(`${praise} Semua target berhasil dipecahkan!`, 'pujian');

        window.setTimeout(() => {
          if (roundIdx + 1 >= totalRounds) {
            onFinish({
              score: Math.round(nextScore * 10),
              maxScore: totalRounds * 10,
              summaryText: `Kamu menyelesaikan ${totalRounds} langkah ${isBalloons ? 'balon' : 'gelembung'} dengan penuh semangat!`,
            });
          } else {
            setRoundIdx((prev) => prev + 1);
            setPoppedIds([]);
            setMistakesInRound(0);
            setFeedback(null);
          }
        }, 700);
      } else {
        setFeedback({
          tone: 'correct',
          message: `Tepat! Masih ada ${left} lagi yang sama.`,
        });
        onMascotSpeak(`Pintar! Masih ada ${left} lagi yang sama, ayo cari!`, 'pujian');
      }
    } else {
      playHintSound(muted);
      setWrongId(item.id);
      setMistakesInRound((m) => m + 1);
      const retry = POSITIVE_RETRY_PHRASES[mistakesInRound % POSITIVE_RETRY_PHRASES.length];
      setFeedback({
        tone: 'retry',
        message: `${retry} Yang barusan "${item.label}".`,
        hint: `Yuk cari yang "${currentRound.targetDisplay}" pelan-pelan ya!`,
      });
      onMascotSpeak(`${retry} Itu ${item.label}. Cari yang ${currentRound.targetDisplay} ya!`, 'petunjuk');
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar currentStep={roundIdx + 1} totalSteps={totalRounds} />

      {/* Progress & Target Prompt Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F0FDF4] px-4 py-3 border border-[#BBF7D0] dark:bg-[#12261E] dark:border-[#245C3E]">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087C3B] font-display text-3xl font-extrabold text-white shadow-sm">
            {currentRound.targetDisplay}
          </div>
          <div>
            <p className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
              Langkah {roundIdx + 1} dari {totalRounds} · Sisa target: {remainingTargets}
            </p>
            <p className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {currentRound.promptLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound(muted);
            speakIndonesian(currentRound.promptSpeech, { muted, mood: 'sapa' });
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFC51B] px-4 py-2 text-xs font-extrabold text-[#10281B] hover:opacity-95"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          Dengar Target
        </button>
      </div>

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      {/* Play Sky Arena */}
      <div className="rounded-3xl border-2 border-[#BAE6FD] bg-gradient-to-b from-[#E0F2FE] via-[#F0F9FF] to-[#ECFDF5] p-5 sm:p-7 dark:border-[#1D446B] dark:from-[#0E1E2E] dark:via-[#112434] dark:to-[#0E241C]">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 place-items-center">
          {currentRound.bubbles.map((item) => {
            const isPopped = poppedIds.includes(item.id);
            const isWrong = wrongId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isPopped}
                onClick={() => handlePop(item)}
                aria-label={`${isBalloons ? 'Balon' : 'Gelembung'} ${item.label}`}
                style={{ animationDelay: item.floatDelay }}
                className={`relative flex flex-col items-center justify-center transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#087C3B] ${
                  isPopped
                    ? 'scale-0 opacity-0 pointer-events-none'
                    : isWrong
                      ? 'scale-95 ring-4 ring-amber-400'
                      : 'hover:scale-110 active:scale-95'
                } ${
                  isBalloons
                    ? `h-28 w-24 rounded-[50%_50%_46%_46%] border-2 bg-gradient-to-b shadow-lg ${item.bgClass}`
                    : 'h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-white/90 bg-gradient-to-br from-[#BAE6FD]/90 via-[#E0F2FE]/80 to-[#93C5FD]/90 text-[#0C4A6E] shadow-md'
                }`}
              >
                {/* Glossy highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-3 h-4 w-4 rounded-full bg-white/55"
                />
                <span className="font-display text-3xl sm:text-4xl font-extrabold drop-shadow-xs">
                  {item.label}
                </span>
                {isBalloons && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-4 h-4 w-0.5 bg-[#64748B]/70"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
