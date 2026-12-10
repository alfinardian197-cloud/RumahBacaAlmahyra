import { useMemo, useState } from 'react';
import {
  ARENA_ANIMALS,
  ARENA_COLORS,
  ARENA_CULTURE_ITEMS,
  ARENA_ENGLISH_ITEMS,
  ARENA_EVERYDAY_OBJECTS,
  ARENA_FRUITS,
  ARENA_PROFESSIONS,
  ARENA_RUPIAH_NOTES,
  ARENA_SHAPES,
  ARENA_VEGETABLES,
} from '../../../data/arenaCatalogData';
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
  speakEnglishWithIndonesian,
  speakIndonesian,
} from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';

interface PairDef {
  id: string;
  leftEmoji?: string;
  leftColor?: string;
  leftTitle: string;
  leftSub?: string;
  rightEmoji?: string;
  rightTitle: string;
  rightSub?: string;
  shadowRight?: boolean;
  englishSpeak?: string;
}

interface MatchPairsConnectGameProps {
  variant: string;
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

export function MatchPairsConnectGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: MatchPairsConnectGameProps) {
  const pairCount = DIFFICULTY_META[difficulty].pairCount;

  const { leftItems, rightItems } = useMemo(() => {
    let pairs: PairDef[] = [];

    if (variant === 'letter-picture-pairs') {
      const sample = [
        { id: 'lp-a', l: 'A a', re: '🍎', rt: 'Apel' },
        { id: 'lp-b', l: 'B b', re: '⚽', rt: 'Bola' },
        { id: 'lp-c', l: 'C c', re: '🍒', rt: 'Ceri' },
        { id: 'lp-g', l: 'G g', re: '🐘', rt: 'Gajah' },
        { id: 'lp-i', l: 'I i', re: '🐟', rt: 'Ikan' },
      ];
      pairs = sample.slice(0, pairCount).map((s) => ({
        id: s.id,
        leftTitle: s.l,
        rightEmoji: s.re,
        rightTitle: s.rt,
      }));
    } else if (variant === 'number-quantity-pairs') {
      const nums = difficulty === 'mudah' ? [1, 2, 3, 4, 5] : [3, 5, 6, 7, 8];
      const emojis = ['🍎', '⭐', '🦋', '🍌', '🎈'];
      pairs = nums.slice(0, pairCount).map((n, i) => ({
        id: `nq-${n}`,
        leftTitle: String(n),
        leftSub: 'Angka',
        rightTitle: emojis[i % emojis.length].repeat(n),
        rightSub: `${n} benda`,
      }));
    } else if (variant === 'color-pairs') {
      pairs = ARENA_COLORS.slice(0, pairCount).map((c) => ({
        id: c.id,
        leftColor: c.hex,
        leftTitle: c.name,
        rightEmoji: c.examples[0].emoji,
        rightTitle: c.examples[0].name,
      }));
    } else if (variant === 'shape-pairs') {
      pairs = ARENA_SHAPES.slice(0, pairCount).map((s) => ({
        id: s.id,
        leftTitle: s.name,
        leftSub: s.sidesText,
        rightEmoji: s.exampleEmoji,
        rightTitle: s.exampleName,
      }));
    } else if (variant === 'fruits-veggies-pairs') {
      const mix = [ARENA_FRUITS[0], ARENA_VEGETABLES[0], ARENA_FRUITS[2], ARENA_VEGETABLES[1], ARENA_FRUITS[4]];
      pairs = mix.slice(0, pairCount).map((x) => ({
        id: x.id,
        leftEmoji: x.emoji,
        leftTitle: x.kind === 'buah' ? 'Buah' : 'Sayur',
        rightTitle: x.name,
      }));
    } else if (variant === 'animal-food-pairs') {
      const list = [ARENA_ANIMALS[0], ARENA_ANIMALS[1], ARENA_ANIMALS[5], ARENA_ANIMALS[8], ARENA_ANIMALS[17]];
      pairs = list.slice(0, pairCount).map((a) => ({
        id: a.id,
        leftEmoji: a.emoji,
        leftTitle: a.name,
        rightEmoji: a.foodEmoji,
        rightTitle: a.food,
      }));
    } else if (variant === 'object-usage-pairs') {
      const list = [
        ARENA_EVERYDAY_OBJECTS[3],
        ARENA_EVERYDAY_OBJECTS[9],
        ARENA_EVERYDAY_OBJECTS[18],
        ARENA_EVERYDAY_OBJECTS[6],
        ARENA_EVERYDAY_OBJECTS[1],
      ];
      pairs = list.slice(0, pairCount).map((o) => ({
        id: o.id,
        leftEmoji: o.emoji,
        leftTitle: o.name,
        rightEmoji: o.usageEmoji,
        rightTitle: o.usage,
      }));
    } else if (variant === 'profession-tool-pairs') {
      pairs = ARENA_PROFESSIONS.slice(0, pairCount).map((p) => ({
        id: p.id,
        leftEmoji: p.emoji,
        leftTitle: p.name,
        rightEmoji: p.toolEmoji,
        rightTitle: p.tool,
      }));
    } else if (variant === 'culture-region-pairs') {
      const list = [
        ARENA_CULTURE_ITEMS[0],
        ARENA_CULTURE_ITEMS[1],
        ARENA_CULTURE_ITEMS[2],
        ARENA_CULTURE_ITEMS[7],
        ARENA_CULTURE_ITEMS[12],
      ];
      pairs = list.slice(0, pairCount).map((c) => ({
        id: c.id,
        leftEmoji: c.emoji,
        leftTitle: c.name,
        rightTitle: c.region,
        rightSub: c.category,
      }));
    } else if (variant === 'english-id-pairs') {
      const pick = [
        ARENA_ENGLISH_ITEMS[0],
        ARENA_ENGLISH_ITEMS[2],
        ARENA_ENGLISH_ITEMS[12],
        ARENA_ENGLISH_ITEMS[18],
        ARENA_ENGLISH_ITEMS[38],
      ];
      pairs = pick.slice(0, pairCount).map((e) => ({
        id: e.id,
        leftEmoji: e.emoji,
        leftTitle: e.english,
        leftSub: `(${e.phoneticHint})`,
        rightTitle: e.indonesian,
        englishSpeak: e.english,
      }));
    } else if (variant === 'shadow-pairs') {
      const list = [
        { id: 'shw-1', emoji: '🐘', name: 'Gajah' },
        { id: 'shw-2', emoji: '🦋', name: 'Kupu-kupu' },
        { id: 'shw-3', emoji: '🚀', name: 'Roket' },
        { id: 'shw-4', emoji: '🍎', name: 'Apel' },
        { id: 'shw-5', emoji: '🐢', name: 'Penyu' },
      ];
      pairs = list.slice(0, pairCount).map((s) => ({
        id: s.id,
        leftEmoji: s.emoji,
        leftTitle: s.name,
        rightEmoji: s.emoji,
        rightTitle: 'Bayangan',
        shadowRight: true,
      }));
    } else {
      // rupiah-nominal-pairs
      pairs = ARENA_RUPIAH_NOTES.slice(0, pairCount).map((n) => ({
        id: n.id,
        leftEmoji: n.emblem,
        leftColor: n.bgTo,
        leftTitle: n.label,
        leftSub: n.type === 'koin' ? 'Uang Koin' : 'Uang Kertas',
        rightTitle: n.spoken,
      }));
    }

    // Deterministically rotate right column so pairs don't align horizontally
    const rightShuffled = [...pairs];
    if (rightShuffled.length > 1) {
      const shifted = rightShuffled.shift()!;
      rightShuffled.push(shifted);
      if (rightShuffled.length >= 4) {
        const tmp = rightShuffled[0];
        rightShuffled[0] = rightShuffled[2];
        rightShuffled[2] = tmp;
      }
    }

    return { leftItems: pairs, rightItems: rightShuffled };
  }, [difficulty, pairCount, variant]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const handleSelectLeft = (item: PairDef) => {
    if (matchedIds.includes(item.id)) return;
    playTapSound(muted);
    setSelectedLeft(item.id);
    if (item.englishSpeak) {
      speakEnglishWithIndonesian(item.englishSpeak, undefined, { muted });
    } else {
      speakIndonesian(item.leftTitle, { muted, mood: 'sapa' });
    }
  };

  const handleSelectRight = (item: PairDef) => {
    if (matchedIds.includes(item.id)) return;
    if (!selectedLeft) {
      playHintSound(muted);
      onMascotSpeak('Ketuk kartu di sebelah kiri dulu ya, baru pilih pasangannya di kanan!', 'petunjuk');
      setFeedback({
        tone: 'retry',
        message: 'Pilih kartu kiri dulu ya!',
        hint: 'Ketuk salah satu kartu di kolom kiri, lalu ketuk pasangannya di kanan.',
      });
      return;
    }

    if (selectedLeft === item.id) {
      playSuccessSound(muted);
      const nextMatched = [...matchedIds, item.id];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      const praise = POSITIVE_PRAISE_PHRASES[nextMatched.length % POSITIVE_PRAISE_PHRASES.length];
      onMascotSpeak(`${praise} Pasangannya cocok sekali!`, 'pujian');
      setFeedback({ tone: 'correct', message: `${praise} Pasangannya cocok sekali!` });

      if (nextMatched.length === leftItems.length) {
        const score = Math.max(
          Math.round(leftItems.length * 0.6),
          leftItems.length - Math.floor(mistakes / 2),
        );
        window.setTimeout(() => {
          onFinish({
            score,
            maxScore: leftItems.length,
            summaryText: `Kamu berhasil mencocokkan semua ${leftItems.length} pasangan dengan tepat!`,
          });
        }, 650);
      }
    } else {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      const retry = POSITIVE_RETRY_PHRASES[mistakes % POSITIVE_RETRY_PHRASES.length];
      onMascotSpeak(`${retry} Pasangan itu belum tepat, coba pilih yang lain ya!`, 'petunjuk');
      setFeedback({
        tone: 'retry',
        message: retry,
        hint: 'Pasangan itu belum tepat, ayo pilih kartu lain di sebelah kanan!',
      });
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar
        currentStep={Math.min(leftItems.length, matchedIds.length + 1)}
        totalSteps={leftItems.length}
        label="Pasangan"
      />

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#EFF6FF] px-4 py-3 border border-[#BFDBFE] dark:bg-[#101E2E] dark:border-[#1D446B]">
        <p className="text-xs sm:text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          1. Ketuk kartu di kiri · 2. Ketuk pasangannya di kanan
        </p>
        <span className="font-mono-tabular text-xs font-extrabold text-[#0284C7] dark:text-[#7DD3FC]">
          Cocok: {matchedIds.length} / {leftItems.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {/* Left Column */}
        <div className="space-y-2.5">
          {leftItems.map((item) => {
            const matched = matchedIds.includes(item.id);
            const selected = selectedLeft === item.id;
            return (
              <button
                key={`L-${item.id}`}
                type="button"
                disabled={matched}
                onClick={() => handleSelectLeft(item)}
                className={`flex min-h-[76px] w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-all ${
                  matched
                    ? 'border-[#16A34A] bg-[#ECFDF5] opacity-70 dark:bg-[#132920]'
                    : selected
                      ? 'border-[#087C3B] bg-[#F0FDF4] ring-4 ring-[#A7F3D0] scale-[1.02] dark:bg-[#163829]'
                      : 'border-[#DCE8DF] bg-white hover:border-[#087C3B] dark:border-[#244536] dark:bg-[#132920]'
                }`}
              >
                {item.leftColor && (
                  <span
                    className="h-9 w-9 shrink-0 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: item.leftColor }}
                    aria-hidden="true"
                  />
                )}
                {item.leftEmoji && (
                  <span className="text-3xl shrink-0" aria-hidden="true">
                    {item.leftEmoji}
                  </span>
                )}
                <div className="min-w-0">
                  <span className="block font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {item.leftTitle}
                  </span>
                  {item.leftSub && (
                    <span className="block text-[11px] font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
                      {item.leftSub}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="space-y-2.5">
          {rightItems.map((item) => {
            const matched = matchedIds.includes(item.id);
            return (
              <button
                key={`R-${item.id}`}
                type="button"
                disabled={matched}
                onClick={() => handleSelectRight(item)}
                className={`flex min-h-[76px] w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-all ${
                  matched
                    ? 'border-[#16A34A] bg-[#ECFDF5] opacity-70 dark:bg-[#132920]'
                    : 'border-[#DCE8DF] bg-[#FFFDF6] hover:border-[#F58220] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#10211A]'
                }`}
              >
                {item.rightEmoji && (
                  <span
                    className="text-3xl shrink-0"
                    style={
                      item.shadowRight
                        ? { filter: 'brightness(0) contrast(1.4)', opacity: 0.82 }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    {item.rightEmoji}
                  </span>
                )}
                <div className="min-w-0">
                  <span className="block font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0] break-words">
                    {item.rightTitle}
                  </span>
                  {item.rightSub && (
                    <span className="block text-[11px] font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
                      {item.rightSub}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
