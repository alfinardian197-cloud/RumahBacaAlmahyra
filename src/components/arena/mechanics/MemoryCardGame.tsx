import { useMemo, useState } from 'react';
import { ARENA_ANIMALS, ARENA_PROFESSIONS } from '../../../data/arenaCatalogData';
import {
  DIFFICULTY_META,
  POSITIVE_PRAISE_PHRASES,
  type ArenaDifficulty,
} from '../../../utils/arenaEngine';
import {
  playHintSound,
  playSuccessSound,
  playTapSound,
} from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';

interface MemoryCardItem {
  cardId: string;
  pairKey: string;
  face: string;
  caption: string;
}

interface MemoryCardGameProps {
  variant: string; // 'memory-letters' | 'memory-animals' | 'memory-professions' | 'memory-cognitive'
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

export function MemoryCardGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: MemoryCardGameProps) {
  const pairCount = DIFFICULTY_META[difficulty].memoryPairs;

  const cards = useMemo<MemoryCardItem[]>(() => {
    const list: MemoryCardItem[] = [];

    if (variant === 'memory-letters') {
      const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      letters.slice(0, pairCount).forEach((ch) => {
        list.push({ cardId: `${ch}-up`, pairKey: ch, face: ch, caption: 'Kapital' });
        list.push({ cardId: `${ch}-lo`, pairKey: ch, face: ch.toLowerCase(), caption: 'Kecil' });
      });
    } else if (variant === 'memory-animals') {
      ARENA_ANIMALS.slice(0, pairCount).forEach((a) => {
        list.push({ cardId: `${a.id}-1`, pairKey: a.id, face: a.emoji, caption: a.name });
        list.push({ cardId: `${a.id}-2`, pairKey: a.id, face: a.emoji, caption: a.name });
      });
    } else if (variant === 'memory-professions') {
      ARENA_PROFESSIONS.slice(0, pairCount).forEach((p) => {
        list.push({ cardId: `${p.id}-1`, pairKey: p.id, face: p.emoji, caption: p.name });
        list.push({ cardId: `${p.id}-2`, pairKey: p.id, face: p.emoji, caption: p.name });
      });
    } else {
      const items = [
        { id: 'c1', emoji: '🌈', name: 'Pelangi' },
        { id: 'c2', emoji: '🚀', name: 'Roket' },
        { id: 'c3', emoji: '🦋', name: 'Kupu-kupu' },
        { id: 'c4', emoji: '🍓', name: 'Stroberi' },
        { id: 'c5', emoji: '🌻', name: 'Bunga' },
        { id: 'c6', emoji: '🎸', name: 'Gitar' },
      ];
      items.slice(0, pairCount).forEach((it) => {
        list.push({ cardId: `${it.id}-1`, pairKey: it.id, face: it.emoji, caption: it.name });
        list.push({ cardId: `${it.id}-2`, pairKey: it.id, face: it.emoji, caption: it.name });
      });
    }

    // Deterministic spread shuffle
    for (let i = list.length - 1; i > 0; i--) {
      const j = (i * 5 + 3) % (i + 1);
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }, [pairCount, variant]);

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const handleFlip = (card: MemoryCardItem) => {
    if (busy) return;
    if (matchedKeys.includes(card.pairKey) || flippedIds.includes(card.cardId)) return;

    playTapSound(muted);
    const nextFlipped = [...flippedIds, card.cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setBusy(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const first = cards.find((c) => c.cardId === nextFlipped[0]);
      const second = cards.find((c) => c.cardId === nextFlipped[1]);

      if (first && second && first.pairKey === second.pairKey) {
        playSuccessSound(muted);
        const nextMatched = [...matchedKeys, first.pairKey];
        setMatchedKeys(nextMatched);
        setFlippedIds([]);
        setBusy(false);

        const praise = POSITIVE_PRAISE_PHRASES[nextMatched.length % POSITIVE_PRAISE_PHRASES.length];
        onMascotSpeak(`${praise} Kamu menemukan pasangan ${first.caption}!`, 'pujian');
        setFeedback({ tone: 'correct', message: `${praise} Pasangan ${first.caption} ketemu!` });

        if (nextMatched.length === pairCount) {
          const efficiencyScore = Math.max(
            Math.round(pairCount * 0.6),
            pairCount * 2 - Math.max(0, nextMoves - pairCount),
          );
          window.setTimeout(() => {
            onFinish({
              score: Math.min(pairCount * 2, efficiencyScore),
              maxScore: pairCount * 2,
              summaryText: `Semua ${pairCount} pasang kartu ditemukan dalam ${nextMoves} langkah!`,
            });
          }, 650);
        }
      } else {
        playHintSound(muted);
        onMascotSpeak('Belum sama, ingat letak gambarnya dan coba buka lagi ya!', 'petunjuk');
        setFeedback({
          tone: 'retry',
          message: 'Hampir cocok!',
          hint: 'Ingat letak kedua gambarnya lalu buka kartu lain ya.',
        });
        window.setTimeout(() => {
          setFlippedIds([]);
          setBusy(false);
        }, 780);
      }
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar
        currentStep={Math.min(pairCount, matchedKeys.length + 1)}
        totalSteps={pairCount}
        label="Pasangan"
      />

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FDF4FF] px-4 py-3 border border-[#F5D0FE] dark:bg-[#241229] dark:border-[#592366]">
        <p className="font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          Pasangan Ditemukan: {matchedKeys.length} / {pairCount}
        </p>
        <p className="font-mono-tabular text-xs font-bold text-[#A21CAF] dark:text-[#F0ABFC]">
          Percobaan: {moves}
        </p>
      </div>

      <div
        className={`grid gap-3 ${
          pairCount <= 3
            ? 'grid-cols-3'
            : pairCount === 4
              ? 'grid-cols-4'
              : 'grid-cols-3 sm:grid-cols-4'
        }`}
      >
        {cards.map((card) => {
          const isOpen = flippedIds.includes(card.cardId) || matchedKeys.includes(card.pairKey);
          const isMatched = matchedKeys.includes(card.pairKey);

          return (
            <button
              key={card.cardId}
              type="button"
              onClick={() => handleFlip(card)}
              aria-label={isOpen ? `Kartu terbuka ${card.face} ${card.caption}` : 'Buka kartu memori'}
              className={`flex min-h-[96px] sm:min-h-[112px] flex-col items-center justify-center rounded-2xl border-2 p-2 transition-all duration-200 ${
                isMatched
                  ? 'border-[#16A34A] bg-[#ECFDF5] text-[#087C3B] scale-[0.98] dark:bg-[#132920] dark:text-[#6EE7B7]'
                  : isOpen
                    ? 'border-[#0284C7] bg-white text-[#10281B] shadow-md dark:bg-[#101E2E] dark:text-white'
                    : 'border-[#F5D0FE] bg-gradient-to-br from-[#A855F7] to-[#EC4899] text-white shadow-sm hover:scale-[1.03]'
              }`}
            >
              {isOpen ? (
                <>
                  <span className="font-display text-3xl sm:text-4xl font-extrabold leading-none">
                    {card.face}
                  </span>
                  <span className="mt-1.5 text-[11px] font-bold truncate max-w-full">
                    {card.caption}
                  </span>
                </>
              ) : (
                <span className="font-display text-3xl font-extrabold" aria-hidden="true">
                  ⭐
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
