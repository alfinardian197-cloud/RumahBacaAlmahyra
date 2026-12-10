import { useMemo, useState } from 'react';
import {
  ARENA_ANIMALS,
  ARENA_COLORS,
  ARENA_EVERYDAY_OBJECTS,
  ARENA_FRUITS,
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
} from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';

interface SortBin {
  id: string;
  label: string;
  emoji: string;
  bgClass: string;
}

interface SortCard {
  id: string;
  label: string;
  emoji: string;
  binId: string;
}

interface DragSortBinsGameProps {
  variant: string; // 'sort-fruits-veggies' | 'sort-colors' | 'sort-shapes' | 'sort-animal-habitat' | 'sort-objects'
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

export function DragSortBinsGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: DragSortBinsGameProps) {
  const itemLimit = difficulty === 'mudah' ? 6 : difficulty === 'sedang' ? 8 : 10;

  const { bins, items } = useMemo<{ bins: SortBin[]; items: SortCard[] }>(() => {
    if (variant === 'sort-colors') {
      const targetColors = ARENA_COLORS.slice(0, difficulty === 'mudah' ? 2 : 3);
      const b: SortBin[] = targetColors.map((c, idx) => ({
        id: c.id,
        label: `Warna ${c.name}`,
        emoji: idx === 0 ? '🔴' : idx === 1 ? '🔵' : '🟡',
        bgClass:
          idx === 0
            ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
            : idx === 1
              ? 'border-[#93C5FD] bg-[#EFF6FF] text-[#1E40AF]'
              : 'border-[#FDE047] bg-[#FEFCE8] text-[#854D0E]',
      }));
      const list: SortCard[] = [];
      targetColors.forEach((c) => {
        c.examples.forEach((ex, i) => {
          list.push({ id: `${c.id}-${i}`, label: ex.name, emoji: ex.emoji, binId: c.id });
        });
      });
      return { bins: b, items: list.slice(0, itemLimit) };
    }

    if (variant === 'sort-shapes') {
      const b: SortBin[] = [
        { id: 'bulat', label: 'Bulat / Lingkaran', emoji: '⭕', bgClass: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]' },
        { id: 'kotak', label: 'Kotak / Persegi', emoji: '🟦', bgClass: 'border-[#93C5FD] bg-[#EFF6FF] text-[#1E40AF]' },
        { id: 'segitiga', label: 'Segitiga', emoji: '🔺', bgClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]' },
      ];
      const list: SortCard[] = [
        { id: 'sh-1', label: 'Jam Dinding', emoji: '🕒', binId: 'bulat' },
        { id: 'sh-2', label: 'Bola', emoji: '⚽', binId: 'bulat' },
        { id: 'sh-3', label: 'Donat', emoji: '🍩', binId: 'bulat' },
        { id: 'sh-4', label: 'Kado Kotak', emoji: '🎁', binId: 'kotak' },
        { id: 'sh-5', label: 'Buku', emoji: '📘', binId: 'kotak' },
        { id: 'sh-6', label: 'Jendela', emoji: '🪟', binId: 'kotak' },
        { id: 'sh-7', label: 'Tenda', emoji: '⛺', binId: 'segitiga' },
        { id: 'sh-8', label: 'Potongan Pizza', emoji: '🍕', binId: 'segitiga' },
        { id: 'sh-9', label: 'Rambu Segitiga', emoji: '⚠️', binId: 'segitiga' },
      ];
      const activeBins = difficulty === 'mudah' ? b.slice(0, 2) : b;
      const filtered = list.filter((it) => activeBins.some((bin) => bin.id === it.binId));
      return { bins: activeBins, items: filtered.slice(0, itemLimit) };
    }

    if (variant === 'sort-animal-habitat') {
      const b: SortBin[] = [
        { id: 'Darat', label: 'Hewan Darat', emoji: '🌳', bgClass: 'border-[#86EFAC] bg-[#F0FDF4] text-[#166534]' },
        { id: 'Air', label: 'Hewan Air', emoji: '🌊', bgClass: 'border-[#7DD3FC] bg-[#F0F9FF] text-[#075985]' },
        { id: 'Udara', label: 'Hewan Udara', emoji: '☁️', bgClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6]' },
      ];
      const activeBins = difficulty === 'mudah' ? b.slice(0, 2) : b;
      const pool = ARENA_ANIMALS.filter((a) => activeBins.some((bin) => bin.id === a.habitatGroup));
      const list: SortCard[] = pool.slice(0, itemLimit).map((a) => ({
        id: a.id,
        label: a.name,
        emoji: a.emoji,
        binId: a.habitatGroup,
      }));
      return { bins: activeBins, items: list };
    }

    if (variant === 'sort-objects') {
      const b: SortBin[] = [
        { id: 'Rumah', label: 'Di Rumah', emoji: '🏠', bgClass: 'border-[#FED7AA] bg-[#FFF7ED] text-[#9A3412]' },
        { id: 'Sekolah', label: 'Di Sekolah', emoji: '🏫', bgClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]' },
        { id: 'Transportasi', label: 'Transportasi', emoji: '🚌', bgClass: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]' },
      ];
      const activeBins = difficulty === 'mudah' ? b.slice(0, 2) : b;
      const pool = ARENA_EVERYDAY_OBJECTS.filter((o) =>
        activeBins.some((bin) => bin.id === o.group),
      );
      return {
        bins: activeBins,
        items: pool.slice(0, itemLimit).map((o) => ({
          id: o.id,
          label: o.name,
          emoji: o.emoji,
          binId: o.group,
        })),
      };
    }

    // Default: sort-fruits-veggies
    const b: SortBin[] = [
      { id: 'buah', label: 'Keranjang Buah', emoji: '🧺🍎', bgClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]' },
      { id: 'sayur', label: 'Keranjang Sayur', emoji: '🧺🥦', bgClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
    ];
    const half = Math.floor(itemLimit / 2);
    const list: SortCard[] = [];
    for (let i = 0; i < half; i++) {
      const f = ARENA_FRUITS[i % ARENA_FRUITS.length];
      const v = ARENA_VEGETABLES[i % ARENA_VEGETABLES.length];
      list.push({ id: f.id, label: f.name, emoji: f.emoji, binId: 'buah' });
      list.push({ id: v.id, label: v.name, emoji: v.emoji, binId: 'sayur' });
    }
    return { bins: b, items: list };
  }, [difficulty, itemLimit, variant]);

  const [sortedMap, setSortedMap] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const remainingItems = items.filter((it) => !sortedMap[it.id]);
  const activeItem = remainingItems.find((it) => it.id === selectedItemId) ?? remainingItems[0] ?? null;

  const handleDropIntoBin = (bin: SortBin, droppedId?: string) => {
    const target = items.find((it) => it.id === (droppedId ?? activeItem?.id));
    if (!target || sortedMap[target.id]) return;

    if (target.binId === bin.id) {
      playSuccessSound(muted);
      const nextMap = { ...sortedMap, [target.id]: bin.id };
      setSortedMap(nextMap);
      setSelectedItemId(null);

      const totalDone = Object.keys(nextMap).length;
      const praise = POSITIVE_PRAISE_PHRASES[totalDone % POSITIVE_PRAISE_PHRASES.length];
      onMascotSpeak(`${praise} ${target.label} masuk ke ${bin.label}!`, 'pujian');
      setFeedback({ tone: 'correct', message: `${praise} ${target.label} tepat di ${bin.label}!` });

      if (totalDone === items.length) {
        const finalScore = Math.max(Math.round(items.length * 0.6), items.length - Math.floor(mistakes / 2));
        window.setTimeout(() => {
          onFinish({
            score: finalScore,
            maxScore: items.length,
            summaryText: `Hebat! Semua ${items.length} benda berhasil dikelompokkan dengan benar!`,
          });
        }, 650);
      }
    } else {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      const retry = POSITIVE_RETRY_PHRASES[mistakes % POSITIVE_RETRY_PHRASES.length];
      onMascotSpeak(`${retry} Coba masukkan ${target.label} ke keranjang yang tepat!`, 'petunjuk');
      setFeedback({
        tone: 'retry',
        message: retry,
        hint: `Coba letakkan ${target.label} ke keranjang lainnya ya!`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar
        currentStep={Math.min(items.length, Object.keys(sortedMap).length + 1)}
        totalSteps={items.length}
        label="Benda"
      />

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFFDF6] px-4 py-3 border border-[#DCE8DF] dark:bg-[#132920] dark:border-[#244536]">
        <p className="text-xs sm:text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          Tarik kartu ke keranjang, atau ketuk kartu lalu ketuk keranjangnya!
        </p>
        <span className="font-mono-tabular text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
          Selesai: {Object.keys(sortedMap).length} / {items.length}
        </span>
      </div>

      {/* Remaining Cards Queue */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 dark:border-[#2A4638] dark:bg-[#0D1B14]">
        {remainingItems.map((item) => {
          const isSelected = activeItem?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', item.id);
                setSelectedItemId(item.id);
              }}
              onClick={() => {
                playTapSound(muted);
                setSelectedItemId(item.id);
              }}
              className={`flex min-h-[74px] items-center gap-2 rounded-2xl border-2 px-4 py-2.5 shadow-xs transition-all cursor-grab active:cursor-grabbing ${
                isSelected
                  ? 'border-[#087C3B] bg-[#ECFDF5] ring-4 ring-[#A7F3D0] scale-105 dark:bg-[#163829]'
                  : 'border-[#DCE8DF] bg-white hover:border-[#087C3B] dark:border-[#244536] dark:bg-[#132920]'
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Target Bins */}
      <div
        className={`grid gap-4 ${
          bins.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        {bins.map((bin) => {
          const placedHere = items.filter((it) => sortedMap[it.id] === bin.id);
          return (
            <button
              key={bin.id}
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain');
                handleDropIntoBin(bin, droppedId);
              }}
              onClick={() => handleDropIntoBin(bin)}
              className={`flex min-h-[160px] flex-col items-center justify-between gap-3 rounded-3xl border-2 p-4 text-center transition-transform hover:scale-[1.01] ${bin.bgClass}`}
            >
              <div className="space-y-1">
                <span className="text-4xl block" aria-hidden="true">
                  {bin.emoji}
                </span>
                <span className="font-display text-base font-extrabold block">{bin.label}</span>
                <span className="text-[11px] font-bold opacity-80">
                  Ketuk atau lepas di sini
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 min-h-[36px]">
                {placedHere.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-2.5 py-1 text-xs font-extrabold text-[#10281B] shadow-xs"
                  >
                    <span>{p.emoji}</span>
                    <span>{p.label}</span>
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
