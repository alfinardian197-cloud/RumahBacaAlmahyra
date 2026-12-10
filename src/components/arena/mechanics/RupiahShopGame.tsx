import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, ShoppingBag, Volume2 } from 'lucide-react';
import {
  ARENA_RUPIAH_NOTES,
  ARENA_TOY_SHOP_ITEMS,
  type RupiahDenomination,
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
  speakIndonesian,
} from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';

interface RupiahShopGameProps {
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function RupiahShopGame({
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: RupiahShopGameProps) {
  const totalOrders = Math.min(4, DIFFICULTY_META[difficulty].roundsCount);

  const orders = useMemo(() => {
    const pool =
      difficulty === 'mudah'
        ? ARENA_TOY_SHOP_ITEMS.filter((it) => it.price <= 5000)
        : difficulty === 'sedang'
          ? ARENA_TOY_SHOP_ITEMS.filter((it) => it.price <= 12000)
          : ARENA_TOY_SHOP_ITEMS;
    return pool.slice(0, totalOrders);
  }, [difficulty, totalOrders]);

  const availableNotes = useMemo<RupiahDenomination[]>(() => {
    if (difficulty === 'mudah') {
      return ARENA_RUPIAH_NOTES.filter((n) => n.value <= 5000);
    }
    if (difficulty === 'sedang') {
      return ARENA_RUPIAH_NOTES.filter((n) => n.value <= 10000);
    }
    return ARENA_RUPIAH_NOTES;
  }, [difficulty]);

  const [orderIdx, setOrderIdx] = useState(0);
  const [paidNotes, setPaidNotes] = useState<RupiahDenomination[]>([]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  const currentItem = orders[orderIdx];
  const paidTotal = paidNotes.reduce((sum, n) => sum + n.value, 0);

  if (!currentItem) return null;

  const handleAddNote = (note: RupiahDenomination) => {
    playTapSound(muted);
    setPaidNotes((prev) => [...prev, note]);
    speakIndonesian(note.spoken, { muted, mood: 'sapa' });
  };

  const handleClearTray = () => {
    playTapSound(muted);
    setPaidNotes([]);
  };

  const handlePay = () => {
    if (paidTotal === currentItem.price) {
      playSuccessSound(muted);
      const nextScore = score + (mistakes === 0 ? 1 : 0.8);
      setScore(nextScore);
      const praise = POSITIVE_PRAISE_PHRASES[orderIdx % POSITIVE_PRAISE_PHRASES.length];
      onMascotSpeak(
        `${praise} Pembayaran ${formatRupiah(currentItem.price)} untuk ${currentItem.name} pas sekali!`,
        'pujian',
      );
      setFeedback({
        tone: 'correct',
        message: `${praise} Uangmu pas ${formatRupiah(currentItem.price)}!`,
      });
      window.setTimeout(() => {
        if (orderIdx + 1 >= orders.length) {
          onFinish({
            score: Math.round(nextScore * 10),
            maxScore: orders.length * 10,
            summaryText: `Kamu hebat menjadi kasir & pembeli cilik untuk ${orders.length} belanjaan di Toko Almahyra!`,
          });
        } else {
          setOrderIdx((i) => i + 1);
          setPaidNotes([]);
          setMistakes(0);
          setFeedback(null);
        }
      }, 750);
    } else if (paidTotal < currentItem.price) {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      const kurangan = currentItem.price - paidTotal;
      onMascotSpeak(
        `${POSITIVE_RETRY_PHRASES[0]} Uangnya masih kurang ${formatRupiah(kurangan)}. Tambah uang lagi ya!`,
        'petunjuk',
      );
      setFeedback({
        tone: 'retry',
        message: POSITIVE_RETRY_PHRASES[0],
        hint: `Uangnya masih kurang ${formatRupiah(kurangan)}. Ayo tambah lagi dari dompet!`,
      });
    } else {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      const lebih = paidTotal - currentItem.price;
      onMascotSpeak(
        `Wah uangnya kebanyakan ${formatRupiah(lebih)}! Tekan Kosongkan lalu hitung pas ${formatRupiah(currentItem.price)} ya!`,
        'petunjuk',
      );
      setFeedback({
        tone: 'retry',
        message: `Uangnya kelebihan ${formatRupiah(lebih)}.`,
        hint: `Tekan "Kosongkan" lalu susun pas ${formatRupiah(currentItem.price)} ya!`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar currentStep={orderIdx + 1} totalSteps={orders.length} label="Belanjaan" />

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      {/* Shop Counter Header */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="md:col-span-6 rounded-3xl border-2 border-[#86EFAC] bg-gradient-to-br from-[#F0FDF4] to-[#FFFDF6] p-5 flex items-center gap-4 dark:border-[#1E5734] dark:from-[#0D2316] dark:to-[#10211A]">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white text-5xl shadow-sm border border-[#BBF7D0] dark:bg-[#132920]">
            {currentItem.emoji}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#15803D] dark:text-[#6EE7B7]">
              Belanjaan {orderIdx + 1} dari {orders.length} · {currentItem.category}
            </p>
            <h3 className="font-display text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {currentItem.name}
            </h3>
            <p className="font-display text-2xl font-extrabold text-[#EA580C]">
              Harga: {formatRupiah(currentItem.price)}
            </p>
            <button
              type="button"
              onClick={() =>
                speakIndonesian(
                  `Ayo beli ${currentItem.name} seharga ${currentItem.price} rupiah!`,
                  { muted, mood: 'sapa' },
                )
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#087C3B] hover:underline dark:text-[#6EE7B7]"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              Dengar Harga
            </button>
          </div>
        </div>

        {/* Cash Payment Tray */}
        <div className="md:col-span-6 rounded-3xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-5 flex flex-col justify-between gap-3 dark:border-[#5C4418] dark:bg-[#241C0F]">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Uang Mainan di Meja Kasir
            </p>
            <span className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {formatRupiah(paidTotal)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-h-[44px] rounded-xl bg-white/90 p-2 border border-[#FDE68A] dark:bg-[#10211A]">
            {paidNotes.length === 0 ? (
              <span className="text-xs font-semibold text-[#64748B]">
                Ketuk uang Rupiah mainan di bawah untuk membayar...
              </span>
            ) : (
              paidNotes.map((n, i) => (
                <span
                  key={`${n.id}-${i}`}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold text-[#10281B] shadow-xs"
                  style={{ background: `linear-gradient(135deg, ${n.bgFrom}, ${n.bgTo})` }}
                >
                  {n.emblem} {n.label}
                </span>
              ))
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearTray}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-4 py-2 text-xs font-extrabold text-[#10281B] hover:bg-[#F8FAF9] dark:border-[#244536] dark:bg-[#132920] dark:text-[#EDF5F0]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Kosongkan
            </button>
            <button
              type="button"
              onClick={handlePay}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#087C3B] px-5 py-2 text-sm font-extrabold text-white shadow-md hover:bg-[#06612D]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Bayar Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Toy Rupiah Wallet (Custom Illustrated Banknotes & Coins) */}
      <div className="space-y-2.5">
        <p className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
          Dompet Uang Rupiah Mainan (ketuk untuk menambah ke meja kasir):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {availableNotes.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => handleAddNote(note)}
              className={`group relative overflow-hidden border-2 border-white/80 p-3.5 text-left shadow-md transition-transform hover:-translate-y-1 active:scale-95 ${
                note.type === 'koin' ? 'rounded-full aspect-[2/1] flex items-center justify-center' : 'rounded-2xl'
              }`}
              style={{
                background: `linear-gradient(135deg, ${note.bgFrom}, ${note.bgTo})`,
              }}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div>
                  <span
                    className="block text-[10px] font-extrabold uppercase tracking-wider"
                    style={{ color: note.accent }}
                  >
                    Uang Mainan
                  </span>
                  <span className="block font-display text-lg font-extrabold text-[#10281B]">
                    {note.label}
                  </span>
                </div>
                <span className="text-2xl" aria-hidden="true">
                  {note.emblem}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
