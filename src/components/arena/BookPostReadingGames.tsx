import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Gamepad2, RotateCcw, Sparkles, Star } from 'lucide-react';
import type { Book } from '../../types/almahyra';
import {
  buildBookPostReadingActivities,
  recommendArenaGamesForBook,
} from '../../utils/arenaEngine';
import {
  playHintSound,
  playStarFanfare,
  playSuccessSound,
  playTapSound,
  speakIndonesian,
} from '../../utils/earlyLearningAudio';

import { PassportTurnSummaryCard } from '../PassportTurnSummaryCard';
import { FriendlyFeedbackBanner, StepProgressBar } from '../StepProgressBar';

interface BookPostReadingGamesProps {
  book: Book;
  onLaunchArenaGame?: (gameId: string) => void;
}

export function BookPostReadingGames({
  book,
  onLaunchArenaGame,
}: BookPostReadingGamesProps) {
  const activities = useMemo(() => buildBookPostReadingActivities(book), [book]);
  const recommendedGames = useMemo(() => recommendArenaGamesForBook(book), [book]);

  // Activity 1: Tebak Tokoh & Pesan Cerita
  const [charAnswer, setCharAnswer] = useState<number | null>(null);

  // Activity 2: Susun Urutan Cerita (shuffled [1, 2, 0] -> user taps 0, 1, 2)
  const shuffledOrder = useMemo(() => {
    const s = activities.storyOrderSteps;
    return [s[1], s[2], s[0]].filter(Boolean);
  }, [activities.storyOrderSteps]);
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);
  const [orderNotice, setOrderNotice] = useState('');

  // Activity 3: Cocokkan Gambar & Isi Cerita
  const shuffledTexts = useMemo(() => {
    const p = activities.pictureMatchPairs;
    return [p[2], p[0], p[1]].filter(Boolean);
  }, [activities.pictureMatchPairs]);
  const [selectedPairLeft, setSelectedPairLeft] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [matchNotice, setMatchNotice] = useState('');

  const handleChooseChar = (idx: number) => {
    setCharAnswer(idx);
    if (idx === activities.characterQuiz.correctIndex) {
      playSuccessSound();
      speakIndonesian('Hebat sekali! Kamu memahami isi cerita buku ini!', { mood: 'pujian' });
    } else {
      playHintSound();
      speakIndonesian('Ayo coba lagi! Pilih sikap baik yang sesuai dengan cerita ya!', { mood: 'petunjuk' });
    }
  };

  const handleTapOrderStep = (orderIndex: number) => {
    if (pickedOrder.includes(orderIndex)) return;
    const expected = pickedOrder.length;
    if (orderIndex === expected) {
      playSuccessSound();
      const next = [...pickedOrder, orderIndex];
      setPickedOrder(next);
      if (next.length === activities.storyOrderSteps.length) {
        playStarFanfare();
        setOrderNotice('Hore! Urutan awal, tengah, dan akhir cerita tersusun dengan benar!');
        speakIndonesian('Hore! Kamu berhasil menyusun urutan cerita dengan benar!', { mood: 'pujian' });
      } else {
        setOrderNotice('Bagus! Pilih bagian cerita berikutnya ya!');
      }
    } else {
      playHintSound();
      setOrderNotice('Ayo coba lagi! Mulai dari Awal Cerita, lalu Tengah, lalu Akhir Cerita ya.');
    }
  };

  const handleTapMatchRight = (pairId: string) => {
    if (matchedPairIds.includes(pairId)) return;
    if (!selectedPairLeft) {
      setMatchNotice('Ketuk ikon gambar di kolom kiri terlebih dahulu ya!');
      return;
    }
    if (selectedPairLeft === pairId) {
      playSuccessSound();
      const next = [...matchedPairIds, pairId];
      setMatchedPairIds(next);
      setSelectedPairLeft(null);
      if (next.length === activities.pictureMatchPairs.length) {
        playStarFanfare();
        setMatchNotice('Pintar sekali! Semua gambar dan isi cerita berhasil dicocokkan!');
      } else {
        setMatchNotice('Cocok! Ayo cocokkan pasangan berikutnya!');
      }
    } else {
      playHintSound();
      setMatchNotice('Belum cocok, yuk coba pilihan lain di sebelah kanan!');
    }
  };

  const charSolved = charAnswer === activities.characterQuiz.correctIndex;
  const orderSolved = pickedOrder.length === activities.storyOrderSteps.length;
  const matchSolved = matchedPairIds.length === activities.pictureMatchPairs.length;
  const completedStepsCount = (charSolved ? 1 : 0) + (orderSolved ? 1 : 0) + (matchSolved ? 1 : 0);
  const currentActiveStep = Math.min(3, completedStepsCount + 1);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-[#A7F3D0] bg-gradient-to-r from-[#ECFDF5] to-[#FFFDF6] p-4 sm:p-5 dark:border-[#245C3E] dark:from-[#10251C] dark:to-[#122019]">
        <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7] flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-[#F58220]" aria-hidden="true" />
          Permainan Setelah Membaca · Rumah Baca Almahyra
        </p>
        <h3 className="mt-1 font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          3 Langkah Seru dari Cerita “{book.judul}”
        </h3>
        <p className="text-xs sm:text-sm text-[#4A5D54] dark:text-[#A2BCB0]">
          Selesaikan 3 langkah ringan ini, lalu catat bintangmu di Paspor Baca!
        </p>
      </div>

      <StepProgressBar
        currentStep={currentActiveStep}
        totalSteps={3}
        label="Langkah Aktivitas"
      />

      {/* 1. Tebak Tokoh & Pesan Cerita */}
      <section className="rounded-2xl border border-[#DFD7C4] bg-[#FFFDF7] p-4 sm:p-5 space-y-3 dark:border-[#243B30] dark:bg-[#122019]">
        <h4 className="font-display text-base font-extrabold text-[#16221A] dark:text-[#F1F7F3]">
          1. Tebak Tokoh &amp; Pesan Cerita
        </h4>
        <p className="text-sm font-semibold text-[#2D3E33] dark:text-[#DCECE4]">
          {activities.characterQuiz.question}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {activities.characterQuiz.options.map((opt, idx) => {
            const picked = charAnswer === idx;
            const correct = idx === activities.characterQuiz.correctIndex;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleChooseChar(idx)}
                className={`flex items-start gap-2.5 rounded-xl border-2 p-3 text-left text-xs font-bold transition-colors ${
                  picked && correct
                    ? 'border-[#16A34A] bg-[#ECFDF5] text-[#065F46]'
                    : picked && !correct
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : 'border-[#DFD7C4] bg-white text-[#1C2820] hover:border-[#087C3B] dark:border-[#243B30] dark:bg-[#162720] dark:text-[#EDF5F0]'
                }`}
              >
                <span className="text-xl shrink-0">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
        {charAnswer !== null && (
          <FriendlyFeedbackBanner
            tone={charAnswer === activities.characterQuiz.correctIndex ? 'correct' : 'retry'}
            message={
              charAnswer === activities.characterQuiz.correctIndex
                ? 'Hebat sekali! Jawabanmu tepat!'
                : 'Belum tepat, yuk coba pilihan lainnya!'
            }
            hint={
              charAnswer === activities.characterQuiz.correctIndex
                ? activities.characterQuiz.explanation
                : 'Pilih sikap baik yang sesuai dengan cerita yang baru kita baca ya.'
            }
          />
        )}
      </section>

      {/* 2. Menyusun Urutan Cerita */}
      <section className="rounded-2xl border border-[#DFD7C4] bg-[#FFFDF7] p-4 sm:p-5 space-y-3 dark:border-[#243B30] dark:bg-[#122019]">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-base font-extrabold text-[#16221A] dark:text-[#F1F7F3]">
            2. Susun Urutan Cerita (Awal → Tengah → Akhir)
          </h4>
          {pickedOrder.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setPickedOrder([]);
                setOrderNotice('');
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Ulangi
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {shuffledOrder.map((step) => {
            const doneIdx = pickedOrder.indexOf(step.orderIndex);
            const isPicked = doneIdx !== -1;
            return (
              <button
                key={step.id}
                type="button"
                disabled={isPicked}
                onClick={() => handleTapOrderStep(step.orderIndex)}
                className={`flex flex-col gap-1.5 rounded-xl border-2 p-3 text-left transition-all ${
                  isPicked
                    ? 'border-[#16A34A] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#DFD7C4] bg-white hover:border-[#087C3B] dark:border-[#243B30] dark:bg-[#162720]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">{step.emoji}</span>
                  <span className="rounded-lg bg-[#FFF2CC] px-2 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                    {isPicked ? `Urutan #${doneIdx + 1}` : step.label}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#2D3E33] dark:text-[#DCECE4] leading-relaxed">
                  {step.snippet}
                </p>
              </button>
            );
          })}
        </div>
        {orderNotice && (
          <p className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">{orderNotice}</p>
        )}
      </section>

      {/* 3. Mencocokkan Gambar dan Isi Cerita */}
      <section className="rounded-2xl border border-[#DFD7C4] bg-[#FFFDF7] p-4 sm:p-5 space-y-3 dark:border-[#243B30] dark:bg-[#122019]">
        <h4 className="font-display text-base font-extrabold text-[#16221A] dark:text-[#F1F7F3]">
          3. Cocokkan Gambar &amp; Isi Cerita ({matchedPairIds.length}/{activities.pictureMatchPairs.length})
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            {activities.pictureMatchPairs.map((pair) => {
              const matched = matchedPairIds.includes(pair.id);
              const selected = selectedPairLeft === pair.id;
              return (
                <button
                  key={`pl-${pair.id}`}
                  type="button"
                  disabled={matched}
                  onClick={() => {
                    playTapSound();
                    setSelectedPairLeft(pair.id);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-extrabold ${
                    matched
                      ? 'border-[#16A34A] bg-[#ECFDF5] text-[#065F46]'
                      : selected
                        ? 'border-[#087C3B] bg-[#F0FDF4] ring-2 ring-[#A7F3D0]'
                        : 'border-[#DFD7C4] bg-white text-[#1C2820] dark:border-[#243B30] dark:bg-[#162720] dark:text-[#EDF5F0]'
                  }`}
                >
                  <span className="text-2xl">{pair.emoji}</span>
                  <span>{pair.sceneTitle}</span>
                  {matched && <CheckCircle2 className="ml-auto h-4 w-4 text-[#16A34A]" />}
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {shuffledTexts.map((pair) => {
              const matched = matchedPairIds.includes(pair.id);
              return (
                <button
                  key={`pr-${pair.id}`}
                  type="button"
                  disabled={matched}
                  onClick={() => handleTapMatchRight(pair.id)}
                  className={`flex w-full items-center rounded-xl border-2 px-3 py-2.5 text-left text-xs font-semibold ${
                    matched
                      ? 'border-[#16A34A] bg-[#ECFDF5] text-[#065F46]'
                      : 'border-[#DFD7C4] bg-[#FBF7EE] text-[#2D3E33] hover:border-[#F58220] dark:border-[#243B30] dark:bg-[#0F1C16] dark:text-[#DCECE4]'
                  }`}
                >
                  {pair.storyText}
                </button>
              );
            })}
          </div>
        </div>
        {matchNotice && (
          <FriendlyFeedbackBanner
            tone={matchNotice.includes('Belum') || matchNotice.includes('Ketuk') ? 'retry' : 'correct'}
            message={matchNotice}
          />
        )}
      </section>

      {completedStepsCount === 3 && (
        <PassportTurnSummaryCard
          activityTitle={`Permainan Cerita: ${book.judul}`}
          starsEarned={3}
          pointsEarned={10}
          levelLabel={book.jenjangPembaca ?? 'Semua Usia'}
          familyPrompt={`Hore! Kamu sudah menamatkan 3 permainan dari cerita "${book.judul}". Catat judul dan bintang ini di Paspor Baca fisikmu, lalu ceritakan kembali kisahnya kepada keluarga di rumah!`}
        />
      )}

      {/* Recommended Arena Bermain Games based on this Book's Theme */}
      <section className="rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-4 sm:p-5 space-y-3 dark:border-[#5C4418] dark:bg-[#241C0F]">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-5 w-5 text-[#F58220]" aria-hidden="true" />
          <div>
            <h4 className="font-display text-base font-extrabold text-[#16221A] dark:text-[#F1F7F3]">
              Rekomendasi Permainan Arena Bermain Bertema Buku Ini
            </h4>
            <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
              Lanjutkan serunya tema {book.kategori} sambil mengumpulkan bintang di Arena Bermain!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {recommendedGames.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onLaunchArenaGame?.(g.id)}
              className="flex flex-col justify-between gap-2 rounded-2xl border border-[#FDE68A] bg-white p-3.5 text-left shadow-xs transition-transform hover:-translate-y-0.5 hover:border-[#087C3B] dark:border-[#244536] dark:bg-[#10211A]"
            >
              <div className="space-y-1">
                <span className="text-2xl">{g.emoji}</span>
                <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  {g.title}
                </p>
                <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0] line-clamp-2">
                  {g.mechanicLabel} · {g.recommendedAges}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                <Star className="h-3.5 w-3.5 fill-[#FFC51B] text-[#D97706]" aria-hidden="true" />
                Mainkan Sekarang
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
