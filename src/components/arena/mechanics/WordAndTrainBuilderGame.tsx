import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { ARENA_FRUITS, ARENA_VEGETABLES } from '../../../data/arenaCatalogData';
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

interface BuilderPiece {
  id: string;
  label: string;
  sub?: string;
  visualScale?: number;
}

interface BuilderRound {
  prompt: string;
  speech: string;
  englishSpeech?: string;
  emoji: string;
  mode: 'slots' | 'pattern';
  prefixPieces?: string[]; // for pattern mode
  expectedOrder: BuilderPiece[];
  shuffledPieces: BuilderPiece[];
  isTrain?: boolean;
}

interface WordAndTrainBuilderGameProps {
  variant: string;
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.abs(seed * 13 + i * 7) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  // Avoid already identical order if > 1 item
  if (copy.length > 1 && copy.every((v, idx) => v === arr[idx])) {
    const first = copy.shift()!;
    copy.push(first);
  }
  return copy;
}

export function WordAndTrainBuilderGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: WordAndTrainBuilderGameProps) {
  const meta = DIFFICULTY_META[difficulty];

  const rounds = useMemo<BuilderRound[]>(() => {
    const count = meta.roundsCount;
    const out: BuilderRound[] = [];

    if (variant === 'number-train') {
      const len = difficulty === 'mudah' ? 4 : difficulty === 'sedang' ? 5 : 6;
      for (let r = 0; r < count; r++) {
        const maxStart = Math.max(1, meta.numberMax - len + 1);
        const start = 1 + ((r * 2) % maxStart);
        const expected: BuilderPiece[] = Array.from({ length: len }, (_, i) => ({
          id: `num-${r}-${start + i}`,
          label: String(start + i),
        }));
        out.push({
          prompt: `Susun gerbong kereta angka dari ${start} sampai ${start + len - 1}!`,
          speech: `Ayo susun gerbong kereta mulai dari angka ${start} sampai ${start + len - 1}!`,
          emoji: '🚂',
          mode: 'slots',
          isTrain: true,
          expectedOrder: expected,
          shuffledPieces: deterministicShuffle(expected, r + 3),
        });
      }
      return out;
    }

    if (variant === 'order-sizes') {
      const subjects = [
        { name: 'Apel', emoji: '🍎' },
        { name: 'Bola', emoji: '⚽' },
        { name: 'Bintang', emoji: '⭐' },
        { name: 'Pohon', emoji: '🌳' },
        { name: 'Kucing', emoji: '🐱' },
        { name: 'Balon', emoji: '🎈' },
      ];
      const sizeCount = difficulty === 'mudah' ? 3 : 4;
      const scales = sizeCount === 3 ? [0.7, 1.05, 1.45] : [0.65, 0.9, 1.2, 1.5];
      const labels = sizeCount === 3 ? ['Kecil', 'Sedang', 'Besar'] : ['Paling Kecil', 'Kecil', 'Sedang', 'Besar'];

      for (let r = 0; r < count; r++) {
        const sub = subjects[r % subjects.length];
        const expected: BuilderPiece[] = scales.map((sc, i) => ({
          id: `sz-${r}-${i}`,
          label: sub.emoji,
          sub: labels[i],
          visualScale: sc,
        }));
        out.push({
          prompt: `Urutkan ${sub.name} dari yang PALING KECIL ke PALING BESAR!`,
          speech: `Yuk urutkan gambar ${sub.name} mulai dari ukuran yang paling kecil sampai paling besar!`,
          emoji: sub.emoji,
          mode: 'slots',
          expectedOrder: expected,
          shuffledPieces: deterministicShuffle(expected, r + 5),
        });
      }
      return out;
    }

    if (variant === 'complete-pattern') {
      const patterns = [
        { seq: ['🍎', '🍌', '🍎', '🍌', '🍎'], next: '🍌', choices: ['🍌', '🍇', '🍉'] },
        { seq: ['⭐', '🌙', '⭐', '🌙', '⭐'], next: '🌙', choices: ['☀️', '🌙', '☁️'] },
        { seq: ['🔴', '🔴', '🔵', '🔴', '🔴'], next: '🔵', choices: ['🔵', '🟢', '🟡'] },
        { seq: ['🐱', '🐶', '🐰', '🐱', '🐶'], next: '🐰', choices: ['🐸', '🐰', '🐻'] },
        { seq: ['🚗', '🚌', '🚗', '🚌', '🚗'], next: '🚌', choices: ['✈️', '🚌', '🚲'] },
        { seq: ['🌻', '🌺', '🌻', '🌺', '🌻'], next: '🌺', choices: ['🌿', '🌵', '🌺'] },
      ];
      for (let r = 0; r < count; r++) {
        const p = patterns[r % patterns.length];
        out.push({
          prompt: 'Gambar apakah yang melengkapi pola berikutnya?',
          speech: 'Perhatikan polanya baik-baik, gambar apa yang melengkapi kotak kosong?',
          emoji: '🔁',
          mode: 'pattern',
          prefixPieces: p.seq,
          expectedOrder: [{ id: `pat-ans-${r}`, label: p.next }],
          shuffledPieces: p.choices.map((c, idx) => ({ id: `pat-opt-${r}-${idx}`, label: c })),
        });
      }
      return out;
    }

    if (variant === 'build-syllables') {
      const words = [
        { word: 'BOLA', parts: ['BO', 'LA'], emoji: '⚽' },
        { word: 'BUKU', parts: ['BU', 'KU'], emoji: '📖' },
        { word: 'BAJU', parts: ['BA', 'JU'], emoji: '👕' },
        { word: 'MATA', parts: ['MA', 'TA'], emoji: '👀' },
        { word: 'SAPI', parts: ['SA', 'PI'], emoji: '🐄' },
        { word: 'ROTI', parts: ['RO', 'TI'], emoji: '🥐' },
      ];
      for (let r = 0; r < count; r++) {
        const item = words[r % words.length];
        const expected: BuilderPiece[] = item.parts.map((pt, i) => ({
          id: `syl-${r}-${i}`,
          label: pt,
        }));
        const extra = ['BI', 'BE', 'KU', 'PA', 'MA'].find((x) => !item.parts.includes(x)) ?? 'DA';
        const pool = difficulty === 'mudah' ? expected : [...expected, { id: `syl-extra-${r}`, label: extra }];
        out.push({
          prompt: `Gabungkan suku kata untuk gambar ${item.word}!`,
          speech: `Yuk susun suku kata menjadi kata ${item.word.toLowerCase()}!`,
          emoji: item.emoji,
          mode: 'slots',
          expectedOrder: expected,
          shuffledPieces: deterministicShuffle(pool, r + 9),
        });
      }
      return out;
    }

    if (variant === 'english-spell') {
      const enWords = [
        { word: 'CAT', idMean: 'Kucing', emoji: '🐱' },
        { word: 'RED', idMean: 'Merah', emoji: '🔴' },
        { word: 'ONE', idMean: 'Satu', emoji: '1️⃣' },
        { word: 'SUN', idMean: 'Matahari', emoji: '☀️' },
        { word: 'COW', idMean: 'Sapi', emoji: '🐄' },
        { word: 'FISH', idMean: 'Ikan', emoji: '🐟' },
      ];
      for (let r = 0; r < count; r++) {
        const item = enWords[r % enWords.length];
        const expected: BuilderPiece[] = item.word.split('').map((ch, i) => ({
          id: `en-${r}-${i}`,
          label: ch,
        }));
        out.push({
          prompt: `Susun kata Bahasa Inggris untuk "${item.idMean}" (${item.word})!`,
          speech: `Ayo susun huruf Bahasa Inggris untuk ${item.idMean}!`,
          englishSpeech: item.word,
          emoji: item.emoji,
          mode: 'slots',
          expectedOrder: expected,
          shuffledPieces: deterministicShuffle(expected, r + 7),
        });
      }
      return out;
    }

    if (variant === 'spell-fruit-veggie') {
      const list = [...ARENA_FRUITS, ...ARENA_VEGETABLES].filter(
        (x) => !x.name.includes(' ') && x.name.length <= (difficulty === 'mudah' ? 4 : 6),
      );
      for (let r = 0; r < count; r++) {
        const item = list[(r * 2) % list.length];
        const upper = item.name.toUpperCase();
        const expected: BuilderPiece[] = upper.split('').map((ch, i) => ({
          id: `fv-${r}-${i}`,
          label: ch,
        }));
        out.push({
          prompt: `Susun huruf nama ${item.kind === 'buah' ? 'buah' : 'sayur'}: ${item.name}!`,
          speech: `Ayo susun huruf menjadi nama ${item.name}!`,
          emoji: item.emoji,
          mode: 'slots',
          expectedOrder: expected,
          shuffledPieces: deterministicShuffle(expected, r + 11),
        });
      }
      return out;
    }

    // Default: build-word-letters
    const simpleWords = [
      { word: 'APEL', emoji: '🍎' },
      { word: 'BOLA', emoji: '⚽' },
      { word: 'BUKU', emoji: '📖' },
      { word: 'IKAN', emoji: '🐟' },
      { word: 'SAPI', emoji: '🐄' },
      { word: 'TOPI', emoji: '🧢' },
    ];
    for (let r = 0; r < count; r++) {
      const item = simpleWords[r % simpleWords.length];
      const expected: BuilderPiece[] = item.word.split('').map((ch, i) => ({
        id: `wd-${r}-${i}`,
        label: ch,
      }));
      out.push({
        prompt: `Susun huruf menjadi kata "${item.word}"!`,
        speech: `Ayo susun huruf menjadi kata ${item.word.toLowerCase()}!`,
        emoji: item.emoji,
        mode: 'slots',
        expectedOrder: expected,
        shuffledPieces: deterministicShuffle(expected, r + 4),
      });
    }
    return out;
  }, [difficulty, meta.numberMax, meta.roundsCount, variant]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [placed, setPlaced] = useState<BuilderPiece[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const current = rounds[roundIdx];

  useEffect(() => {
    if (!current) return;
    if (current.englishSpeech) {
      speakEnglishWithIndonesian(current.englishSpeech, current.speech, { muted });
    } else {
      speakIndonesian(current.speech, { muted, mood: 'sapa' });
    }
  }, [roundIdx, current, muted]);

  if (!current) return null;

  const advanceRound = (hadMistake: boolean) => {
    const nextScore = score + (hadMistake ? 0.8 : 1);
    setScore(nextScore);
    const praise = POSITIVE_PRAISE_PHRASES[roundIdx % POSITIVE_PRAISE_PHRASES.length];
    onMascotSpeak(`${praise} Susunanmu benar sekali!`, 'pujian');
    setFeedback({ tone: 'correct', message: `${praise} Susunanmu benar sekali!` });

    window.setTimeout(() => {
      if (roundIdx + 1 >= rounds.length) {
        onFinish({
          score: Math.round(nextScore * 10),
          maxScore: rounds.length * 10,
          summaryText: `Kamu berhasil menyusun ${rounds.length} rangkaian tantangan dengan rapi!`,
        });
      } else {
        setRoundIdx((prev) => prev + 1);
        setPlaced([]);
        setMistakes(0);
        setFeedback(null);
      }
    }, 750);
  };

  const handlePickPiece = (piece: BuilderPiece) => {
    if (current.mode === 'pattern') {
      const expected = current.expectedOrder[0];
      if (piece.label === expected.label) {
        playSuccessSound(muted);
        setPlaced([piece]);
        advanceRound(mistakes > 0);
      } else {
        playHintSound(muted);
        setMistakes((m) => m + 1);
        const retry = POSITIVE_RETRY_PHRASES[mistakes % POSITIVE_RETRY_PHRASES.length];
        onMascotSpeak(`${retry} Coba perhatikan urutan gambarnya sekali lagi!`, 'petunjuk');
        setFeedback({
          tone: 'retry',
          message: retry,
          hint: 'Ayo perhatikan urutan polanya pelan-pelan lalu pilih lagi ya!',
        });
      }
      return;
    }

    if (placed.some((p) => p.id === piece.id)) return;
    const expectedNext = current.expectedOrder[placed.length];
    if (!expectedNext) return;

    if (piece.label === expectedNext.label && piece.sub === expectedNext.sub) {
      playSuccessSound(muted);
      const nextPlaced = [...placed, piece];
      setPlaced(nextPlaced);
      if (nextPlaced.length === current.expectedOrder.length) {
        advanceRound(mistakes > 0);
      } else {
        onMascotSpeak('Bagus! Ayo pilih kartu berikutnya!', 'pujian');
        setFeedback({ tone: 'correct', message: 'Bagus! Ayo pilih kartu berikutnya!' });
      }
    } else {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      const retry = POSITIVE_RETRY_PHRASES[mistakes % POSITIVE_RETRY_PHRASES.length];
      onMascotSpeak(`${retry} Cari bagian yang cocok untuk kotak nomor ${placed.length + 1} ya!`, 'petunjuk');
      setFeedback({
        tone: 'retry',
        message: retry,
        hint: `Cari kartu yang cocok untuk kotak nomor ${placed.length + 1} ya!`,
      });
    }
  };

  return (
    <div className="space-y-5">
      <StepProgressBar currentStep={roundIdx + 1} totalSteps={rounds.length} label="Langkah" />

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      {/* Header Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFBEB] px-4 py-3 border border-[#FDE68A] dark:bg-[#241C0F] dark:border-[#5C4418]">
        <div className="flex items-center gap-3">
          <span className="text-4xl" aria-hidden="true">
            {current.emoji}
          </span>
          <div>
            <p className="text-xs font-extrabold text-[#B45309] dark:text-[#FCD34D]">
              Tantangan {roundIdx + 1} dari {rounds.length}
            </p>
            <p className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {current.prompt}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound(muted);
            if (current.englishSpeech) {
              speakEnglishWithIndonesian(current.englishSpeech, current.speech, { muted });
            } else {
              speakIndonesian(current.speech, { muted, mood: 'sapa' });
            }
          }}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFC51B] px-4 py-2 text-xs font-extrabold text-[#10281B]"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          Dengar
        </button>
      </div>

      {/* Target Slots or Pattern Row */}
      {current.mode === 'pattern' && current.prefixPieces ? (
        <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-3xl border-2 border-[#DDD6FE] bg-[#F5F3FF] p-5 dark:border-[#432B6E] dark:bg-[#1C142B]">
          {current.prefixPieces.map((sym, i) => (
            <div
              key={i}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-xs border border-[#E2E8F0] dark:bg-[#10211A] dark:border-[#244536]"
            >
              {sym}
            </div>
          ))}
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-[#7C3AED] bg-white/80 text-3xl font-extrabold text-[#7C3AED] dark:bg-[#10211A]">
            {placed[0]?.label ?? '?'}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-3xl border-2 border-[#BFDBFE] bg-[#EFF6FF] p-5 dark:border-[#1D446B] dark:bg-[#101E2E]">
          {current.isTrain && (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#EF4444] text-4xl text-white shadow-md">
              🚂
            </div>
          )}
          {current.expectedOrder.map((slot, i) => {
            const filled = placed[i];
            return (
              <div
                key={slot.id}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 transition-all ${
                  filled
                    ? 'border-[#087C3B] bg-[#ECFDF5] text-[#087C3B] shadow-sm dark:bg-[#132920] dark:text-[#6EE7B7]'
                    : 'border-dashed border-[#93C5FD] bg-white/85 text-[#94A3B8] dark:bg-[#10211A] dark:border-[#3B6B9B]'
                } ${current.isTrain ? 'h-20 w-20' : 'min-h-[76px] min-w-[72px] px-3'}`}
              >
                {filled ? (
                  <>
                    <span
                      className="font-display text-2xl sm:text-3xl font-extrabold"
                      style={
                        filled.visualScale
                          ? { transform: `scale(${filled.visualScale})` }
                          : undefined
                      }
                    >
                      {filled.label}
                    </span>
                    {filled.sub && <span className="mt-1 text-[10px] font-bold">{filled.sub}</span>}
                  </>
                ) : (
                  <span className="font-display text-xl font-bold">{i + 1}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Draggable / Tappable Pieces Bank */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
            Ketuk kartu yang tepat secara berurutan:
          </p>
          {placed.length > 0 && current.mode === 'slots' && (
            <button
              type="button"
              onClick={() => {
                playTapSound(muted);
                setPlaced([]);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Kosongkan
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {current.shuffledPieces.map((piece) => {
            const used = placed.some((p) => p.id === piece.id);
            return (
              <button
                key={piece.id}
                type="button"
                disabled={used}
                onClick={() => handlePickPiece(piece)}
                className={`flex min-h-[76px] min-w-[78px] flex-col items-center justify-center rounded-2xl border-2 px-4 py-3 font-display shadow-sm transition-all ${
                  used
                    ? 'scale-90 opacity-30 border-dashed border-[#CBD5E1] bg-[#F1F5F9]'
                    : 'border-[#DCE8DF] bg-white text-[#10281B] hover:-translate-y-1 hover:border-[#087C3B] hover:bg-[#F0FDF4] active:scale-95 dark:border-[#244536] dark:bg-[#132920] dark:text-[#EDF5F0]'
                }`}
              >
                <span
                  className="text-2xl sm:text-3xl font-extrabold leading-none"
                  style={
                    piece.visualScale
                      ? { transform: `scale(${piece.visualScale})` }
                      : undefined
                  }
                >
                  {piece.label}
                </span>
                {piece.sub && (
                  <span className="mt-1.5 text-[11px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
                    {piece.sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
