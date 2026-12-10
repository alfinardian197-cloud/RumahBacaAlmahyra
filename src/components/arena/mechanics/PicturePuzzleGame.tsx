import { useMemo, useState } from 'react';
import {
  DIFFICULTY_META,
  POSITIVE_PRAISE_PHRASES,
  type ArenaDifficulty,
} from '../../../utils/arenaEngine';
import { playSuccessSound, playTapSound } from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';

interface PuzzleScene {
  id: string;
  title: string;
  emoji: string;
  bg: string;
  accent: string;
  subtitle: string;
}

interface PicturePuzzleGameProps {
  variant: string;
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

function buildSvgDataUri(scene: PuzzleScene): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${scene.bg}"/>
        <stop offset="100%" stop-color="${scene.accent}"/>
      </linearGradient>
    </defs>
    <rect width="360" height="360" rx="28" fill="url(#g)"/>
    <circle cx="70" cy="68" r="34" fill="rgba(255,255,255,0.28)"/>
    <circle cx="295" cy="290" r="46" fill="rgba(255,255,255,0.22)"/>
    <rect x="26" y="26" width="308" height="308" rx="22" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="5" stroke-dasharray="10 8"/>
    <text x="180" y="185" text-anchor="middle" dominant-baseline="central" font-size="138">${scene.emoji}</text>
    <rect x="44" y="276" width="272" height="46" rx="16" fill="rgba(255,255,255,0.92)"/>
    <text x="180" y="305" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="22" fill="#10281B">${scene.title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function PicturePuzzleGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: PicturePuzzleGameProps) {
  const grid = DIFFICULTY_META[difficulty].puzzleGrid; // 2 (2x2) or 3 (3x3)
  const totalTiles = grid * grid;

  const scene = useMemo<PuzzleScene>(() => {
    if (variant === 'letter-puzzle') {
      return { id: 'p-lit', title: 'A untuk Apel', emoji: '🍎', bg: '#FEE2E2', accent: '#FCA5A5', subtitle: 'Huruf A Kapital' };
    }
    if (variant === 'number-puzzle') {
      return { id: 'p-num', title: 'Angka 1 - 2 - 3', emoji: '🎈', bg: '#DBEAFE', accent: '#93C5FD', subtitle: 'Belajar Berhitung' };
    }
    if (variant === 'shape-puzzle') {
      return { id: 'p-shp', title: 'Bintang Ceria', emoji: '⭐', bg: '#FEF3C7', accent: '#FCD34D', subtitle: 'Bentuk Bintang' };
    }
    if (variant === 'fruit-veggie-puzzle') {
      return { id: 'p-fv', title: 'Semangka Segar', emoji: '🍉', bg: '#DCFCE7', accent: '#86EFAC', subtitle: 'Buah Sehat' };
    }
    if (variant === 'animal-puzzle') {
      return { id: 'p-ani', title: 'Gajah Baik Hati', emoji: '🐘', bg: '#E0F2FE', accent: '#7DD3FC', subtitle: 'Sahabat Hewan' };
    }
    if (variant === 'culture-puzzle') {
      return { id: 'p-bud', title: 'Rumah Gadang', emoji: '🏯', bg: '#FEF9C3', accent: '#FDE047', subtitle: 'Budaya Indonesia' };
    }
    return { id: 'p-kog', title: 'Roket Petualang', emoji: '🚀', bg: '#F3E8FF', accent: '#D8B4FE', subtitle: 'Petualangan Cilik' };
  }, [variant]);

  const imgUri = useMemo(() => buildSvgDataUri(scene), [scene]);

  const [tiles, setTiles] = useState<number[]>(() => {
    const arr = Array.from({ length: totalTiles }, (_, i) => i);
    // Deterministic solvable non-solved permutation
    if (totalTiles === 4) return [2, 0, 3, 1];
    return [1, 4, 2, 0, 8, 5, 3, 6, 7];
  });
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const solvedCount = tiles.filter((val, idx) => val === idx).length;

  const handleTileClick = (index: number) => {
    if (selectedIdx === null) {
      playTapSound(muted);
      setSelectedIdx(index);
      return;
    }
    if (selectedIdx === index) {
      setSelectedIdx(null);
      return;
    }

    const next = [...tiles];
    const tmp = next[selectedIdx];
    next[selectedIdx] = next[index];
    next[index] = tmp;

    const nextSwaps = swaps + 1;
    setTiles(next);
    setSwaps(nextSwaps);
    setSelectedIdx(null);

    const isComplete = next.every((val, idx) => val === idx);
    if (isComplete) {
      playSuccessSound(muted);
      const praise = POSITIVE_PRAISE_PHRASES[0];
      onMascotSpeak(`${praise} Puzzle ${scene.title} tersusun sempurna!`, 'pujian');
      setFeedback({ tone: 'correct', message: `${praise} Puzzle ${scene.title} sudah rapi sempurna!` });
      const score = Math.max(6, 10 - Math.max(0, nextSwaps - totalTiles));
      window.setTimeout(() => {
        onFinish({
          score,
          maxScore: 10,
          summaryText: `Kamu menyelesaikan puzzle ${grid}×${grid} "${scene.title}" dalam ${nextSwaps} tukaran!`,
        });
      }, 650);
    } else {
      playTapSound(muted);
      const rightNow = next.filter((val, idx) => val === idx).length;
      if (rightNow > solvedCount) {
        onMascotSpeak('Bagus! Potongan gambarnya makin rapi, ayo lanjutkan!', 'pujian');
        setFeedback({ tone: 'correct', message: 'Bagus! Potongan gambarnya makin pas!' });
      } else {
        setFeedback({
          tone: 'retry',
          message: 'Ayo terus dicoba!',
          hint: 'Cocokkan nomor kecil di sudut potongan dengan urutan gambar contoh ya.',
        });
      }
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar
        currentStep={Math.max(1, solvedCount)}
        totalSteps={totalTiles}
        label="Potongan Tepat"
      />

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFDF6] px-4 py-3 border border-[#DCE8DF] dark:bg-[#132920] dark:border-[#244536]">
        <div>
          <p className="font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Ketuk 2 potongan puzzle untuk menukarnya · Puzzle {grid}×{grid}
          </p>
          <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
            Posisi tepat: {solvedCount} / {totalTiles} · Tukaran: {swaps}
          </p>
        </div>

        {/* Miniature Reference Preview */}
        <div className="flex items-center gap-2 rounded-xl border border-[#DCE8DF] bg-white p-1.5 pr-3 dark:border-[#244536] dark:bg-[#10211A]">
          <img
            src={imgUri}
            alt={`Contoh hasil puzzle ${scene.title}`}
            className="h-12 w-12 rounded-lg object-cover"
          />
          <div className="text-left">
            <p className="text-[10px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Contoh Gambar</p>
            <p className="font-display text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {scene.title}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[360px]">
        <div
          className="grid gap-1.5 rounded-3xl border-4 border-[#DCE8DF] bg-[#EAF5EE] p-2 shadow-inner dark:border-[#244536] dark:bg-[#0D1B14]"
          style={{ gridTemplateColumns: `repeat(${grid}, minmax(0, 1fr))` }}
        >
          {tiles.map((pieceId, idx) => {
            const row = Math.floor(pieceId / grid);
            const col = pieceId % grid;
            const bgPosX = grid === 1 ? 0 : (col / (grid - 1)) * 100;
            const bgPosY = grid === 1 ? 0 : (row / (grid - 1)) * 100;
            const isSelected = selectedIdx === idx;
            const isCorrectPos = pieceId === idx;

            return (
              <button
                key={`slot-${idx}`}
                type="button"
                onClick={() => handleTileClick(idx)}
                aria-label={`Potongan puzzle kotak ${idx + 1}`}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'scale-95 border-[#F58220] ring-4 ring-[#FDE68A] z-10'
                    : isCorrectPos
                      ? 'border-[#16A34A]'
                      : 'border-white hover:border-[#0284C7]'
                }`}
                style={{
                  backgroundImage: `url("${imgUri}")`,
                  backgroundSize: `${grid * 100}% ${grid * 100}%`,
                  backgroundPosition: `${bgPosX}% ${bgPosY}%`,
                }}
              >
                <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-white/85 font-mono-tabular text-[10px] font-extrabold text-[#10281B]">
                  {pieceId + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
