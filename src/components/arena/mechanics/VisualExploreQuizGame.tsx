import { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  ARENA_ANIMALS,
  ARENA_COLORS,
  ARENA_CULTURE_ITEMS,
  ARENA_ENGLISH_ITEMS,
  ARENA_EVERYDAY_OBJECTS,
  ARENA_FRUITS,
  ARENA_PROFESSIONS,
  ARENA_RUPIAH_NOTES,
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
import { FriendlyFeedbackBanner, StepProgressBar } from '../../StepProgressBar';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';

interface QuizOption {
  id: string;
  label: string;
  sub?: string;
  emoji?: string;
  colorHex?: string;
  scale?: number;
  isCorrect: boolean;
}

interface ExploreQuizRound {
  prompt: string;
  speech: string;
  englishSpeak?: string;
  indonesianMeaning?: string;
  heroEmoji?: string;
  heroBadge?: string;
  countableItems?: string[]; // interactive tap-to-count mode!
  hiddenGrid?: Array<{ id: string; emoji: string; isTarget: boolean }>; // hidden object detective mode!
  options?: QuizOption[];
}

interface VisualExploreQuizGameProps {
  variant: string;
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

export function VisualExploreQuizGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: VisualExploreQuizGameProps) {
  const meta = DIFFICULTY_META[difficulty];
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);

  const rounds = useMemo<ExploreQuizRound[]>(() => {
    const count = meta.roundsCount;
    const out: ExploreQuizRound[] = [];

    if (variant === 'count-objects') {
      const icons = ['🍎', '🍓', '🐱', '🦋', '🎈', '⭐'];
      for (let r = 0; r < count; r++) {
        const target = 1 + ((r * 3 + 1) % meta.numberMax);
        const icon = icons[r % icons.length];
        const choices = Array.from(
          new Set([
            target,
            Math.max(1, target - 1),
            Math.min(meta.numberMax, target + 1),
            Math.max(1, (target + 2) % (meta.numberMax + 1) || 2),
          ]),
        ).slice(0, 4);
        while (choices.length < 3) choices.push(choices.length + 1);
        choices.sort((a, b) => a - b);

        out.push({
          prompt: 'Sentuh gambar untuk menghitung, lalu pilih angka yang tepat!',
          speech: 'Ayo sentuh gambarnya satu per satu untuk menghitung jumlahnya ya!',
          countableItems: Array.from({ length: target }, () => icon),
          options: choices.map((n) => ({
            id: `cnt-${r}-${n}`,
            label: String(n),
            isCorrect: n === target,
          })),
        });
      }
      return out;
    }

    if (variant === 'simple-math') {
      const icons = ['🍎', '⭐', '🍌', '🎈', '🍓', '🐟'];
      for (let r = 0; r < count; r++) {
        const isAdd = r % 2 === 0 || difficulty === 'mudah';
        const maxVal = difficulty === 'mudah' ? 4 : difficulty === 'sedang' ? 6 : 9;
        const a = 2 + (r % (maxVal - 1));
        const b = 1 + ((r + 1) % Math.max(2, isAdd ? maxVal - 1 : a - 1));
        const ans = isAdd ? a + b : a - b;
        const icon = icons[r % icons.length];
        const opts = Array.from(new Set([ans, Math.max(0, ans - 1), ans + 1, ans + 2])).slice(0, 4);
        opts.sort((x, y) => x - y);

        out.push({
          prompt: isAdd
            ? `Berapa hasil ${a} + ${b} ?`
            : `Berapa hasil ${a} − ${b} ?`,
          speech: isAdd
            ? `Ayo hitung, ${a} ditambah ${b} sama dengan berapa ya?`
            : `Ayo hitung, ${a} dikurangi ${b} sama dengan berapa ya?`,
          heroBadge: `${icon.repeat(Math.min(a, 10))}  ${isAdd ? '➕' : '➖'}  ${icon.repeat(Math.min(b, 10))}`,
          options: opts.map((n) => ({
            id: `math-${r}-${n}`,
            label: String(n),
            isCorrect: n === ans,
          })),
        });
      }
      return out;
    }

    if (variant === 'hidden-objects') {
      const themes = [
        { target: '⭐', name: 'Bintang', decoys: ['☁️', '🌙', '🎈', '🍎', '🦋'] },
        { target: '🍓', name: 'Stroberi', decoys: ['🍏', '🍌', '🍇', '🥕', '🥦'] },
        { target: '🐱', name: 'Kucing', decoys: ['🐶', '🐰', '🐸', '🐦', '🐟'] },
        { target: '🚗', name: 'Mobil', decoys: ['🚌', '🚲', '✈️', '🚢', '🚂'] },
      ];
      for (let r = 0; r < Math.min(3, count); r++) {
        const th = themes[r % themes.length];
        const totalCells = difficulty === 'mudah' ? 9 : 12;
        const targetCount = 3;
        const grid: Array<{ id: string; emoji: string; isTarget: boolean }> = [];
        for (let i = 0; i < totalCells; i++) {
          const isT = i === 1 || i === Math.floor(totalCells / 2) || i === totalCells - 2;
          grid.push({
            id: `hid-${r}-${i}`,
            emoji: isT ? th.target : th.decoys[(i + r) % th.decoys.length],
            isTarget: isT,
          });
        }
        out.push({
          prompt: `Temukan ${targetCount} gambar ${th.name} (${th.target}) yang tersembunyi!`,
          speech: `Jadilah detektif cilik! Temukan semua gambar ${th.name} di papan ini ya!`,
          heroEmoji: th.target,
          hiddenGrid: grid,
        });
      }
      return out;
    }

    if (variant === 'odd-one-out') {
      const sets = [
        { common: '🍎', odd: '🚗', oddName: 'Mobil' },
        { common: '🐱', odd: '🍌', oddName: 'Pisang' },
        { common: '⭐', odd: '🥦', oddName: 'Brokoli' },
        { common: '🎈', odd: '🐟', oddName: 'Ikan' },
        { common: '🌸', odd: '👟', oddName: 'Sepatu' },
        { common: '🦋', odd: '📚', oddName: 'Buku' },
      ];
      for (let r = 0; r < count; r++) {
        const s = sets[r % sets.length];
        const oddIdx = (r + 1) % 4;
        const options: QuizOption[] = Array.from({ length: 4 }, (_, i) => ({
          id: `odd-${r}-${i}`,
          emoji: i === oddIdx ? s.odd : s.common,
          label: i === oddIdx ? 'Berbeda!' : 'Sama',
          isCorrect: i === oddIdx,
        }));
        out.push({
          prompt: 'Manakah SATU gambar yang berbeda sendiri?',
          speech: 'Amati baik-baik, pilih satu gambar yang berbeda dari yang lainnya!',
          options,
        });
      }
      return out;
    }

    if (variant === 'compare-sizes') {
      const items = [
        { q: 'Mana gambar yang PALING BESAR?', askBig: true, emoji: '🐘', name: 'Gajah' },
        { q: 'Mana gambar yang PALING KECIL?', askBig: false, emoji: '🍎', name: 'Apel' },
        { q: 'Mana pohon yang PALING TINGGI?', askBig: true, emoji: '🌳', name: 'Pohon' },
        { q: 'Mana pensil yang PALING PENDEK?', askBig: false, emoji: '✏️', name: 'Pensil' },
        { q: 'Mana bintang yang PALING BESAR?', askBig: true, emoji: '⭐', name: 'Bintang' },
        { q: 'Mana bola yang PALING KECIL?', askBig: false, emoji: '⚽', name: 'Bola' },
      ];
      for (let r = 0; r < count; r++) {
        const it = items[r % items.length];
        const scales = [0.65, 1.05, 1.5];
        const targetIdx = it.askBig ? 2 : 0;
        out.push({
          prompt: it.q,
          speech: it.q,
          options: scales.map((sc, i) => ({
            id: `cmp-${r}-${i}`,
            emoji: it.emoji,
            label: i === 0 ? 'Kecil / Pendek' : i === 1 ? 'Sedang' : 'Besar / Tinggi',
            scale: sc,
            isCorrect: i === targetIdx,
          })),
        });
      }
      return out;
    }

    if (variant === 'color-find') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_COLORS[r % ARENA_COLORS.length];
        const distractors = ARENA_COLORS.filter((c) => c.id !== target.id).slice(0, 3);
        const options: QuizOption[] = [target, ...distractors]
          .map((c) => ({
            id: `col-${r}-${c.id}`,
            emoji: c.examples[0].emoji,
            label: c.examples[0].name,
            sub: c.name,
            isCorrect: c.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Pilih benda yang berwarna ${target.name}!`,
          speech: `Ayo cari benda yang warnanya ${target.name}!`,
          heroBadge: target.name,
          options,
        });
      }
      return out;
    }

    if (variant === 'fruits-veggies-quiz') {
      const all = [...ARENA_FRUITS, ...ARENA_VEGETABLES];
      for (let r = 0; r < count; r++) {
        const target = all[(r * 7) % all.length];
        const others = all.filter((x) => x.id !== target.id).slice(r * 2, r * 2 + 3);
        const options = [target, ...others]
          .map((item) => ({
            id: `fvq-${r}-${item.id}`,
            emoji: item.emoji,
            label: item.name,
            sub: item.kind === 'buah' ? 'Buah' : 'Sayur',
            isCorrect: item.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Yang manakah gambar "${target.name}"?`,
          speech: `${target.fact} Ayo pilih gambar ${target.name}!`,
          heroBadge: target.fact,
          options,
        });
      }
      return out;
    }

    if (variant === 'animal-sounds') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_ANIMALS[(r * 2) % ARENA_ANIMALS.length];
        const others = ARENA_ANIMALS.filter((a) => a.id !== target.id).slice(r, r + 3);
        const options = [target, ...others]
          .map((a) => ({
            id: `an-${r}-${a.id}`,
            emoji: a.emoji,
            label: a.name,
            sub: `Habitat: ${a.habitatGroup}`,
            isCorrect: a.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Hewan apakah yang bersuara "${target.soundWord}"?`,
          speech: `${target.soundWord} ... Hewan apakah yang bersuara seperti itu?`,
          heroBadge: `🔊 "${target.soundWord}"`,
          options,
        });
      }
      return out;
    }

    if (variant === 'object-quiz') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_EVERYDAY_OBJECTS[(r * 3) % ARENA_EVERYDAY_OBJECTS.length];
        const others = ARENA_EVERYDAY_OBJECTS.filter((o) => o.id !== target.id).slice(r * 2, r * 2 + 3);
        const options = [target, ...others]
          .map((o) => ({
            id: `obj-${r}-${o.id}`,
            emoji: o.emoji,
            label: o.name,
            sub: o.group,
            isCorrect: o.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Benda apakah yang digunakan untuk: "${target.usage}"?`,
          speech: `Benda apa yang digunakan untuk ${target.usage}?`,
          heroBadge: `${target.usageEmoji} ${target.usage}`,
          options,
        });
      }
      return out;
    }

    if (variant === 'profession-quiz') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_PROFESSIONS[(r * 2) % ARENA_PROFESSIONS.length];
        const others = ARENA_PROFESSIONS.filter((p) => p.id !== target.id).slice(r, r + 3);
        const options = [target, ...others]
          .map((p) => ({
            id: `prf-${r}-${p.id}`,
            emoji: p.emoji,
            label: p.name,
            sub: p.workplace,
            isCorrect: p.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Siapakah profesi hebat ini?`,
          speech: target.description,
          heroBadge: `${target.toolEmoji} ${target.description}`,
          options,
        });
      }
      return out;
    }

    if (variant === 'culture-quiz') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_CULTURE_ITEMS[(r * 3) % ARENA_CULTURE_ITEMS.length];
        const others = ARENA_CULTURE_ITEMS.filter((c) => c.id !== target.id).slice(r * 2, r * 2 + 3);
        const options = [target, ...others]
          .map((c) => ({
            id: `cul-${r}-${c.id}`,
            emoji: c.emoji,
            label: c.name,
            sub: c.region,
            isCorrect: c.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Warisan budaya dari ${target.region} (${target.category}):`,
          speech: `${target.description} Budaya apakah ini?`,
          heroBadge: target.description,
          options,
        });
      }
      return out;
    }

    if (variant === 'english-listen-quiz') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_ENGLISH_ITEMS[(r * 6) % ARENA_ENGLISH_ITEMS.length];
        const others = ARENA_ENGLISH_ITEMS.filter((e) => e.id !== target.id).slice(r * 3, r * 3 + 3);
        const options = [target, ...others]
          .map((e) => ({
            id: `eng-${r}-${e.id}`,
            emoji: e.emoji,
            label: e.indonesian,
            sub: e.topic,
            isCorrect: e.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `English: "${target.english}" (baca: ${target.phoneticHint})`,
          speech: `Apa arti kata ${target.english}?`,
          englishSpeak: target.english,
          indonesianMeaning: undefined,
          heroBadge: `🌍 Topik: ${target.topic}`,
          options,
        });
      }
      return out;
    }

    if (variant === 'rupiah-quiz') {
      for (let r = 0; r < count; r++) {
        const target = ARENA_RUPIAH_NOTES[r % ARENA_RUPIAH_NOTES.length];
        const others = ARENA_RUPIAH_NOTES.filter((n) => n.id !== target.id).slice(0, 3);
        const options = [target, ...others]
          .map((n) => ({
            id: `rpq-${r}-${n.id}`,
            emoji: n.emblem,
            label: n.label,
            sub: n.type === 'koin' ? 'Uang Koin' : 'Uang Kertas',
            colorHex: n.bgTo,
            isCorrect: n.id === target.id,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        out.push({
          prompt: `Pilih uang mainan yang nilainya "${target.spoken}"!`,
          speech: `Ayo pilih uang mainan ${target.spoken}!`,
          heroBadge: `🪙 ${target.spoken}`,
          options,
        });
      }
      return out;
    }

    // Default: letter-audio-initial
    const items = [
      { letter: 'A', word: 'Apel', emoji: '🍎' },
      { letter: 'B', word: 'Bola', emoji: '⚽' },
      { letter: 'C', word: 'Ceri', emoji: '🍒' },
      { letter: 'G', word: 'Gajah', emoji: '🐘' },
      { letter: 'I', word: 'Ikan', emoji: '🐟' },
      { letter: 'K', word: 'Kucing', emoji: '🐱' },
    ];
    for (let r = 0; r < count; r++) {
      const target = items[r % items.length];
      const decoys = ['A', 'B', 'C', 'D', 'G', 'I', 'K', 'M']
        .filter((ch) => ch !== target.letter)
        .slice(r % 3, (r % 3) + 3);
      const options = [target.letter, ...decoys]
        .map((ch) => ({
          id: `li-${r}-${ch}`,
          label: `${ch} ${ch.toLowerCase()}`,
          isCorrect: ch === target.letter,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

      out.push({
        prompt: `Apa huruf awal dari gambar "${target.word}"?`,
        speech: `Apa huruf awal dari kata ${target.word}?`,
        heroEmoji: target.emoji,
        heroBadge: target.word,
        options,
      });
    }
    return out;
  }, [difficulty, meta.numberMax, meta.roundsCount, variant]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [foundHiddenIds, setFoundHiddenIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);

  const current = rounds[roundIdx];

  useEffect(() => {
    if (!current) return;
    if (current.englishSpeak) {
      speakEnglishWithIndonesian(current.englishSpeak, current.indonesianMeaning, { muted });
    } else {
      speakIndonesian(current.speech, { muted, mood: 'sapa' });
    }
  }, [roundIdx, current, muted]);

  if (!current) return null;

  const advance = (hadMistake: boolean) => {
    const nextScore = score + (hadMistake ? 0.8 : 1);
    setScore(nextScore);
    const praise = POSITIVE_PRAISE_PHRASES[roundIdx % POSITIVE_PRAISE_PHRASES.length];
    setFeedback({
      tone: 'correct',
      message: `${praise} Jawabanmu tepat sekali!`,
    });
    onMascotSpeak(`${praise} Jawabanmu tepat sekali!`, 'pujian');

    window.setTimeout(() => {
      if (roundIdx + 1 >= rounds.length) {
        onFinish({
          score: Math.round(nextScore * 10),
          maxScore: rounds.length * 10,
          summaryText: `Kamu menyelesaikan semua ${rounds.length} langkah dengan hebat!`,
        });
      } else {
        setRoundIdx((i) => i + 1);
        setCountedIndices([]);
        setFoundHiddenIds([]);
        setMistakes(0);
        setFeedback(null);
        setPickedOptionId(null);
      }
    }, 750);
  };

  const handleSelectOption = (opt: QuizOption) => {
    setPickedOptionId(opt.id);
    if (opt.isCorrect) {
      playSuccessSound(muted);
      advance(mistakes > 0);
    } else {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      const retry = POSITIVE_RETRY_PHRASES[mistakes % POSITIVE_RETRY_PHRASES.length];
      setFeedback({
        tone: 'retry',
        message: `${retry}`,
        hint: 'Tidak apa-apa, coba lihat gambarnya atau tekan Dengar Suara sekali lagi ya!',
      });
      onMascotSpeak(`${retry} Coba perhatikan gambar atau suaranya sekali lagi ya!`, 'petunjuk');
    }
  };

  const handleTapCountItem = (index: number) => {
    if (countedIndices.includes(index)) return;
    playTapSound(muted);
    const next = [...countedIndices, index];
    setCountedIndices(next);
    speakIndonesian(String(next.length), { muted, mood: 'sapa' });
  };

  const handleTapHiddenCell = (cell: { id: string; emoji: string; isTarget: boolean }) => {
    if (foundHiddenIds.includes(cell.id)) return;
    if (cell.isTarget) {
      playSuccessSound(muted);
      const next = [...foundHiddenIds, cell.id];
      setFoundHiddenIds(next);
      const totalTargets = current.hiddenGrid?.filter((c) => c.isTarget).length ?? 3;
      if (next.length >= totalTargets) {
        advance(mistakes > 0);
      } else {
        setFeedback({
          tone: 'correct',
          message: `Ketemu ${next.length}! Masih ada ${totalTargets - next.length} lagi.`,
        });
        onMascotSpeak(`Ketemu ${next.length}! Masih ada ${totalTargets - next.length} lagi!`, 'pujian');
      }
    } else {
      playHintSound(muted);
      setMistakes((m) => m + 1);
      setFeedback({
        tone: 'retry',
        message: 'Hampir ketemu! Yuk coba kotak lainnya.',
        hint: 'Cari gambar yang sama persis dengan contoh di atas ya.',
      });
      onMascotSpeak('Belum tepat, ayo cari gambar yang sama dengan petunjuk di atas!', 'petunjuk');
    }
  };

  return (
    <div className="space-y-4">
      <StepProgressBar currentStep={roundIdx + 1} totalSteps={rounds.length} />
      {/* Optional 44 Buah & Sayur Interactive Encyclopedia Drawer for Category F */}
      {variant === 'fruits-veggies-quiz' && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 dark:border-[#5E2222] dark:bg-[#261313]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#991B1B] dark:text-[#FCA5A5]">
              🍎 Ensiklopedia {ARENA_FRUITS.length} Buah &amp; {ARENA_VEGETABLES.length} Sayur Sehat
            </p>
            <button
              type="button"
              onClick={() => setShowEncyclopedia((v) => !v)}
              className="rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#DC2626] shadow-xs hover:bg-[#FEE2E2]"
            >
              {showEncyclopedia ? 'Tutup Ensiklopedia' : 'Lihat Semua 44 Buah & Sayur'}
            </button>
          </div>
          {showEncyclopedia && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-64 overflow-y-auto pr-1">
              {[...ARENA_FRUITS, ...ARENA_VEGETABLES].map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => {
                    playTapSound(muted);
                    speakIndonesian(`${it.name}. ${it.fact}`, { muted, mood: 'sapa' });
                  }}
                  className="flex flex-col items-center rounded-xl border border-white bg-white/95 p-2 text-center hover:border-[#087C3B] dark:bg-[#10211A] dark:border-[#244536]"
                >
                  <span className="text-2xl">{it.emoji}</span>
                  <span className="mt-1 text-[11px] font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {it.name}
                  </span>
                  <span className="text-[10px] font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
                    {it.kind === 'buah' ? 'Buah' : 'Sayur'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Prompt Card */}
      <div className="rounded-3xl border-2 border-[#DCE8DF] bg-[#FFFDF6] p-5 text-center space-y-3 dark:border-[#244536] dark:bg-[#132920]">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
          <span>
            Soal {roundIdx + 1} dari {rounds.length}
          </span>
          <button
            type="button"
            onClick={() => {
              playTapSound(muted);
              if (current.englishSpeak) {
                speakEnglishWithIndonesian(current.englishSpeak, current.indonesianMeaning, { muted });
              } else {
                speakIndonesian(current.speech, { muted, mood: 'sapa' });
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC51B] px-3.5 py-1.5 text-xs font-extrabold text-[#10281B]"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Dengar Suara
          </button>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          {current.prompt}
        </h3>

        {current.heroEmoji && (
          <div className="text-6xl leading-none py-1" aria-hidden="true">
            {current.heroEmoji}
          </div>
        )}

        {current.heroBadge && (
          <p className="mx-auto max-w-xl rounded-2xl bg-white px-4 py-2.5 text-sm sm:text-base font-bold text-[#1F3A2C] border border-[#DCE8DF] dark:bg-[#10211A] dark:border-[#244536] dark:text-[#DCECE4]">
            {current.heroBadge}
          </p>
        )}

        {/* Interactive Tap-to-Count Board */}
        {current.countableItems && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {current.countableItems.map((emoji, idx) => {
              const counted = countedIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTapCountItem(idx)}
                  aria-label={`Hitung benda nomor ${idx + 1}`}
                  className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 text-3xl transition-all ${
                    counted
                      ? 'border-[#087C3B] bg-[#ECFDF5] scale-105'
                      : 'border-[#DCE8DF] bg-white hover:scale-105'
                  }`}
                >
                  <span>{emoji}</span>
                  {counted && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#087C3B] font-mono-tabular text-xs font-extrabold text-white">
                      {countedIndices.indexOf(idx) + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Hidden Objects Detective Grid */}
      {current.hiddenGrid && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {current.hiddenGrid.map((cell) => {
            const found = foundHiddenIds.includes(cell.id);
            return (
              <button
                key={cell.id}
                type="button"
                disabled={found}
                onClick={() => handleTapHiddenCell(cell)}
                aria-label={`Gambar ${cell.emoji}`}
                className={`flex h-20 items-center justify-center rounded-2xl border-2 text-4xl transition-all ${
                  found
                    ? 'border-[#16A34A] bg-[#ECFDF5] ring-4 ring-[#A7F3D0] scale-95'
                    : 'border-[#DCE8DF] bg-white hover:scale-105 hover:border-[#0284C7] dark:border-[#244536] dark:bg-[#132920]'
                }`}
              >
                {cell.emoji}
              </button>
            );
          })}
        </div>
      )}

      {feedback && (
        <FriendlyFeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          hint={feedback.hint}
        />
      )}

      {/* Choice Cards */}
      {current.options && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {current.options.map((opt) => {
            const isPicked = pickedOptionId === opt.id;
            const stateClass =
              isPicked && opt.isCorrect
                ? 'border-[#16A34A] bg-[#ECFDF5] ring-4 ring-[#A7F3D0] dark:bg-[#103020]'
                : isPicked && !opt.isCorrect
                  ? 'border-[#F59E0B] bg-[#FFFBEB] ring-4 ring-[#FDE68A] dark:bg-[#291F0C]'
                  : 'border-[#DCE8DF] bg-white hover:-translate-y-1 hover:border-[#087C3B] hover:bg-[#F0FDF4] dark:border-[#244536] dark:bg-[#132920]';
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(opt)}
                className={`flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 text-center shadow-xs transition-all active:scale-95 ${stateClass}`}
              >
              {opt.colorHex && (
                <span
                  className="h-4 w-12 rounded-full"
                  style={{ backgroundColor: opt.colorHex }}
                  aria-hidden="true"
                />
              )}
              {opt.emoji && (
                <span
                  className="text-4xl leading-none"
                  style={opt.scale ? { transform: `scale(${opt.scale})` } : undefined}
                  aria-hidden="true"
                >
                  {opt.emoji}
                </span>
              )}
              <span className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                {opt.label}
              </span>
              {opt.sub && (
                <span className="text-[11px] font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
                  {opt.sub}
                </span>
              )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
