import { useMemo, useState } from 'react';
import { CheckCircle2, Gamepad2, RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import {
  ALPHABET_ITEMS,
  COLOR_ITEMS,
  NUMBER_ITEMS,
  PUZZLE_THEMES,
  SHAPE_ITEMS,
  type EarlyShapeItem,
} from '../../data/earlyLearningData';
import {
  createShuffledPuzzleOrder,
  isPuzzleSolved,
  swapPuzzleTiles,
  type EarlyLearningEvent,
} from '../../utils/earlyLearning';
import { pickRandomHint, pickRandomPraise } from '../../utils/earlyLearningAudio';
import { FriendlyFeedbackBanner, StepProgressBar } from '../StepProgressBar';
import { PassportTurnSummaryCard } from '../PassportTurnSummaryCard';

const MINI_TURN_LENGTH = 5;

interface MiniGamesModuleProps {
  onSpeak: (text: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onRecordEvent: (event: EarlyLearningEvent) => void;
}

type MiniGameId =
  | 'tebak-huruf'
  | 'tebak-angka'
  | 'cocok-gambar'
  | 'puzzle'
  | 'hitung-benda'
  | 'warna-bentuk';

const GAME_LIST: Array<{ id: MiniGameId; label: string; emoji: string; accent: string }> = [
  { id: 'tebak-huruf', label: 'Tebak Huruf', emoji: '🔤', accent: '#DC2626' },
  { id: 'tebak-angka', label: 'Tebak Angka', emoji: '🔢', accent: '#0284C7' },
  { id: 'cocok-gambar', label: 'Cocokkan Gambar', emoji: '🃏', accent: '#087C3B' },
  { id: 'puzzle', label: 'Susun Puzzle', emoji: '🧩', accent: '#7C3AED' },
  { id: 'hitung-benda', label: 'Hitung Benda', emoji: '🍎', accent: '#F58220' },
  { id: 'warna-bentuk', label: 'Warna & Bentuk', emoji: '🔷', accent: '#DB2777' },
];

const MEMORY_PAIRS = [
  { key: 'apel', emoji: '🍎', label: 'Apel' },
  { key: 'kucing', emoji: '🐱', label: 'Kucing' },
  { key: 'bintang', emoji: '⭐', label: 'Bintang' },
  { key: 'kupu', emoji: '🦋', label: 'Kupu-kupu' },
];

function createMemoryDeck(round: number) {
  const doubled = [...MEMORY_PAIRS, ...MEMORY_PAIRS].map((item, i) => ({
    id: `${item.key}-${i}`,
    ...item,
  }));
  // Deterministic friendly shuffle per round
  return doubled.sort((a, b) => {
    const scoreA = (a.id.charCodeAt(0) * 17 + a.id.charCodeAt(a.id.length - 1) * (round + 3)) % 29;
    const scoreB = (b.id.charCodeAt(0) * 17 + b.id.charCodeAt(b.id.length - 1) * (round + 3)) % 29;
    return scoreA - scoreB;
  });
}

export function ShapeSvgGlyph({
  shapeId,
  color,
  size = 84,
}: {
  shapeId: EarlyShapeItem['id'];
  color: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {shapeId === 'lingkaran' && <circle cx="50" cy="50" r="40" fill={color} stroke="#10281B" strokeWidth="3.5" />}
      {shapeId === 'persegi' && <rect x="14" y="14" width="72" height="72" rx="10" fill={color} stroke="#10281B" strokeWidth="3.5" />}
      {shapeId === 'segitiga' && <polygon points="50,12 90,86 10,86" fill={color} stroke="#10281B" strokeWidth="3.5" strokeLinejoin="round" />}
      {shapeId === 'bintang' && (
        <polygon
          points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36"
          fill={color}
          stroke="#10281B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {shapeId === 'hati' && (
        <path
          d="M50 86 C20 66 10 46 14 29 C18 16 32 13 43 22 C46 25 48 28 50 31 C52 28 54 25 57 22 C68 13 82 16 86 29 C90 46 80 66 50 86 Z"
          fill={color}
          stroke="#10281B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {shapeId === 'persegi-panjang' && <rect x="8" y="24" width="84" height="52" rx="10" fill={color} stroke="#10281B" strokeWidth="3.5" />}
    </svg>
  );
}

function PuzzleQuarterArt({ themeId, pieceIndex }: { themeId: string; pieceIndex: number }) {
  // Each piece renders one quadrant of a 200x200 illustration via SVG viewBox!
  const col = pieceIndex % 2;
  const row = Math.floor(pieceIndex / 2);
  const viewBox = `${col * 100} ${row * 100} 100 100`;

  return (
    <svg viewBox={viewBox} className="h-full w-full block" aria-hidden="true">
      {themeId === 'rumah' && (
        <>
          <rect x="0" y="0" width="200" height="200" fill="#BAE6FD" />
          <circle cx="164" cy="36" r="22" fill="#FDE047" />
          <rect x="0" y="150" width="200" height="50" fill="#4ADE80" />
          <polygon points="32,102 100,40 168,102" fill="#F58220" stroke="#7C2D12" strokeWidth="4" />
          <rect x="46" y="102" width="108" height="68" rx="6" fill="#FFFBEB" stroke="#7C2D12" strokeWidth="4" />
          <rect x="84" y="124" width="32" height="46" rx="4" fill="#087C3B" />
          <circle cx="66" cy="126" r="11" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
          <circle cx="134" cy="126" r="11" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
        </>
      )}
      {themeId === 'kucing' && (
        <>
          <rect x="0" y="0" width="200" height="200" fill="#FEF3C7" />
          <polygon points="48,80 60,30 90,62" fill="#F97316" stroke="#7C2D12" strokeWidth="4" />
          <polygon points="152,80 140,30 110,62" fill="#F97316" stroke="#7C2D12" strokeWidth="4" />
          <circle cx="100" cy="108" r="58" fill="#FB923C" stroke="#7C2D12" strokeWidth="4" />
          <circle cx="78" cy="98" r="9" fill="#10281B" />
          <circle cx="122" cy="98" r="9" fill="#10281B" />
          <circle cx="80" cy="95" r="3" fill="#FFFFFF" />
          <circle cx="124" cy="95" r="3" fill="#FFFFFF" />
          <polygon points="94,114 106,114 100,122" fill="#EC4899" />
          <path d="M84 128 Q100 142 116 128" fill="none" stroke="#7C2D12" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {themeId === 'roket' && (
        <>
          <rect x="0" y="0" width="200" height="200" fill="#1E1B4B" />
          <circle cx="34" cy="34" r="6" fill="#FDE047" />
          <circle cx="166" cy="48" r="8" fill="#FDE047" />
          <circle cx="158" cy="156" r="5" fill="#7DD3FC" />
          <polygon points="100,20 132,76 68,76" fill="#EF4444" />
          <rect x="68" y="76" width="64" height="68" fill="#F8FAFC" />
          <circle cx="100" cy="106" r="18" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
          <polygon points="68,124 44,158 68,144" fill="#F58220" />
          <polygon points="132,124 156,158 132,144" fill="#F58220" />
          <polygon points="82,144 100,186 118,144" fill="#FACC15" />
        </>
      )}
      {themeId === 'kupu' && (
        <>
          <rect x="0" y="0" width="200" height="200" fill="#FCE7F3" />
          <ellipse cx="62" cy="80" rx="42" ry="34" fill="#EC4899" stroke="#831843" strokeWidth="4" />
          <ellipse cx="138" cy="80" rx="42" ry="34" fill="#EC4899" stroke="#831843" strokeWidth="4" />
          <ellipse cx="68" cy="132" rx="32" ry="28" fill="#A855F7" stroke="#581C87" strokeWidth="4" />
          <ellipse cx="132" cy="132" rx="32" ry="28" fill="#A855F7" stroke="#581C87" strokeWidth="4" />
          <circle cx="62" cy="80" r="12" fill="#FDE047" />
          <circle cx="138" cy="80" r="12" fill="#FDE047" />
          <rect x="92" y="58" width="16" height="92" rx="8" fill="#10281B" />
          <path d="M95 58 Q80 34 68 38" fill="none" stroke="#10281B" strokeWidth="4" strokeLinecap="round" />
          <path d="M105 58 Q120 34 132 38" fill="none" stroke="#10281B" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function MiniGamesModule({ onSpeak, onRecordEvent }: MiniGamesModuleProps) {
  const [activeGame, setActiveGame] = useState<MiniGameId>('tebak-huruf');
  const [round, setRound] = useState(0);
  const [turnStep, setTurnStep] = useState(1); // 1..MINI_TURN_LENGTH
  const [turnStars, setTurnStars] = useState(0);
  const [turnCompleted, setTurnCompleted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedback, setFeedback] = useState<{ tone: 'correct' | 'retry'; message: string; hint?: string } | null>(null);

  // Memory Match State
  const [memoryDeck, setMemoryDeck] = useState(() => createMemoryDeck(0));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);

  // Puzzle State
  const [puzzleThemeIdx, setPuzzleThemeIdx] = useState(0);
  const [puzzleOrder, setPuzzleOrder] = useState<number[]>(() => createShuffledPuzzleOrder(0));
  const [selectedTileIdx, setSelectedTileIdx] = useState<number | null>(null);
  const [puzzleCelebrated, setPuzzleCelebrated] = useState(false);

  const activeGameLabel = GAME_LIST.find((g) => g.id === activeGame)?.label ?? 'Permainan Edukasi';

  const advanceQuizStep = () => {
    if (turnStep >= MINI_TURN_LENGTH) {
      setTurnCompleted(true);
      setStatus('idle');
      setFeedback(null);
      onSpeak(`Hebat sekali! Kamu sudah menuntaskan 5 langkah ${activeGameLabel}!`, 'pujian');
    } else {
      setTurnStep((s) => s + 1);
      setRound((r) => r + 1);
      setStatus('idle');
      setFeedback(null);
    }
  };

  const resetMiniTurn = () => {
    setTurnStep(1);
    setTurnStars(0);
    setTurnCompleted(false);
    setRound((r) => r + 1);
    setStatus('idle');
    setFeedback(null);
  };

  // Derived quizzes
  const letterQuestion = useMemo(() => {
    const target = ALPHABET_ITEMS[(round * 3 + 1) % ALPHABET_ITEMS.length];
    const choices = [
      target,
      ALPHABET_ITEMS[(round * 3 + 5) % ALPHABET_ITEMS.length],
      ALPHABET_ITEMS[(round * 3 + 11) % ALPHABET_ITEMS.length],
      ALPHABET_ITEMS[(round * 3 + 17) % ALPHABET_ITEMS.length],
    ].sort((a, b) => a.letter.localeCompare(b.letter));
    return { target, choices };
  }, [round]);

  const numberQuestion = useMemo(() => {
    const target = NUMBER_ITEMS[(round * 2 + 2) % 12];
    const vals = new Set<number>([target.value]);
    for (const d of [1, -1, 2, 3]) {
      if (vals.size >= 4) break;
      const v = target.value + d;
      if (v >= 1 && v <= 20) vals.add(v);
    }
    return { target, options: Array.from(vals).sort((a, b) => a - b) };
  }, [round]);

  const countQuestion = useMemo(() => {
    const target = NUMBER_ITEMS[(round * 3 + 2) % 9]; // 1..9 objects
    const vals = new Set<number>([target.value]);
    for (const d of [1, -1, 2, 3]) {
      if (vals.size >= 4) break;
      const v = target.value + d;
      if (v >= 1 && v <= 10) vals.add(v);
    }
    return { target, options: Array.from(vals).sort((a, b) => a - b) };
  }, [round]);

  const colorShapeQuestion = useMemo(() => {
    const isColorMode = round % 2 === 0;
    if (isColorMode) {
      const target = COLOR_ITEMS[round % COLOR_ITEMS.length];
      const options = [
        target,
        COLOR_ITEMS[(round + 2) % COLOR_ITEMS.length],
        COLOR_ITEMS[(round + 4) % COLOR_ITEMS.length],
        COLOR_ITEMS[(round + 5) % COLOR_ITEMS.length],
      ].sort((a, b) => a.name.localeCompare(b.name));
      return { kind: 'color' as const, target, options };
    }
    const target = SHAPE_ITEMS[round % SHAPE_ITEMS.length];
    const options = [
      target,
      SHAPE_ITEMS[(round + 1) % SHAPE_ITEMS.length],
      SHAPE_ITEMS[(round + 2) % SHAPE_ITEMS.length],
      SHAPE_ITEMS[(round + 4) % SHAPE_ITEMS.length],
    ].sort((a, b) => a.name.localeCompare(b.name));
    return { kind: 'shape' as const, target, options };
  }, [round]);

  const currentPuzzleTheme = PUZZLE_THEMES[puzzleThemeIdx % PUZZLE_THEMES.length];

  const switchGame = (gameId: MiniGameId) => {
    setActiveGame(gameId);
    setTurnStep(1);
    setTurnStars(0);
    setTurnCompleted(false);
    setStatus('idle');
    setFeedback(null);
    if (gameId === 'tebak-huruf') {
      onSpeak(`Cari huruf untuk gambar ${letterQuestion.target.word}!`, 'semangat');
    } else if (gameId === 'tebak-angka') {
      onSpeak(`Mana angka ${numberQuestion.target.word}?`, 'semangat');
    } else if (gameId === 'cocok-gambar') {
      onSpeak('Ayo buka dua kartu dan cocokkan gambar yang sama!', 'semangat');
    } else if (gameId === 'puzzle') {
      onSpeak(`Ayo ketuk dua potongan untuk menukar posisi puzzle ${currentPuzzleTheme.title}!`, 'semangat');
    } else if (gameId === 'hitung-benda') {
      onSpeak(`Hitung ada berapa ${countQuestion.target.objectName} di layar!`, 'semangat');
    } else if (gameId === 'warna-bentuk') {
      onSpeak('Ayo tebak nama warna dan bentuknya!', 'semangat');
    }
  };

  const handleFlipMemoryCard = (cardId: string, cardKey: string) => {
    if (flippedIds.includes(cardId) || matchedKeys.includes(cardKey) || flippedIds.length >= 2) {
      return;
    }
    const nextFlipped = [...flippedIds, cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const firstCard = memoryDeck.find((c) => c.id === nextFlipped[0]);
      const secondCard = memoryDeck.find((c) => c.id === nextFlipped[1]);
      if (firstCard && secondCard && firstCard.key === secondCard.key) {
        const nextMatched = [...matchedKeys, firstCard.key];
        setMatchedKeys(nextMatched);
        setFlippedIds([]);
        if (nextMatched.length === MEMORY_PAIRS.length) {
          setFeedback({ tone: 'correct', message: 'Hore! Semua 4 pasangan gambar cocok semua!' });
          onSpeak('Hore! Semua pasangan gambar berhasil kamu cocokkan! Hebat sekali!', 'pujian');
          onRecordEvent({
            topic: 'game',
            label: 'Menyelesaikan Game Mencocokkan Gambar',
            success: true,
            stars: 3,
          });
        } else {
          setFeedback({ tone: 'correct', message: `Cocok! Gambar ${firstCard.label} ketemu!` });
          onSpeak(`Cocok! Gambar ${firstCard.label}!`, 'pujian');
        }
      } else {
        setFeedback({
          tone: 'retry',
          message: 'Hampir sama!',
          hint: 'Ingat letak kedua gambar tadi, lalu coba buka kartu lain ya.',
        });
        onSpeak('Belum sama, ingat letak gambarnya lalu coba lagi ya!', 'petunjuk');
        window.setTimeout(() => {
          setFlippedIds([]);
        }, 700);
      }
    }
  };

  const handleTapPuzzleTile = (idx: number) => {
    if (isPuzzleSolved(puzzleOrder)) return;
    if (selectedTileIdx === null) {
      setSelectedTileIdx(idx);
      return;
    }
    if (selectedTileIdx === idx) {
      setSelectedTileIdx(null);
      return;
    }
    const nextOrder = swapPuzzleTiles(puzzleOrder, selectedTileIdx, idx);
    setPuzzleOrder(nextOrder);
    setSelectedTileIdx(null);

    if (isPuzzleSolved(nextOrder)) {
      setPuzzleCelebrated(true);
      setFeedback({ tone: 'correct', message: `Yeay! Puzzle ${currentPuzzleTheme.title} tersusun sempurna!` });
      onSpeak(`Yeay! Puzzle ${currentPuzzleTheme.title} berhasil tersusun sempurna!`, 'pujian');
      onRecordEvent({
        topic: 'game',
        label: `Menyusun Puzzle ${currentPuzzleTheme.title}`,
        success: true,
        stars: 3,
      });
    } else {
      setFeedback({
        tone: 'retry',
        message: 'Potongan sudah ditukar!',
        hint: 'Bandingkan dengan Contoh Gambar Utuh di samping ya.',
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* 6 Big Friendly Game Tabs */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        role="tablist"
        aria-label="Pilih 6 game edukasi"
      >
        {GAME_LIST.map((game) => {
          const isActive = activeGame === game.id;
          return (
            <button
              key={game.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => switchGame(game.id)}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-3 py-2.5 text-center transition-transform hover:scale-[1.03] ${
                isActive
                  ? 'border-[#087C3B] bg-[#087C3B] text-white shadow-md'
                  : 'border-[#DCE8DF] bg-white text-[#10281B] hover:border-[#FFC51B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {game.emoji}
              </span>
              <span className="font-display text-xs font-extrabold leading-tight">
                {game.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5-STEP TURN SUMMARY FOR QUIZ GAMES */}
      {turnCompleted &&
        (activeGame === 'tebak-huruf' ||
          activeGame === 'tebak-angka' ||
          activeGame === 'hitung-benda' ||
          activeGame === 'warna-bentuk') && (
          <div className="rounded-3xl border-2 border-[#A7F3D0] bg-gradient-to-b from-[#ECFDF5] to-white p-5 sm:p-8 shadow-sm space-y-5 text-center dark:border-[#245C3E] dark:from-[#0E241A] dark:to-[#10211A]">
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                Putaran 5 Langkah Selesai!
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Hore! Kamu Menuntaskan {activeGameLabel}!
              </h3>
            </div>
            <PassportTurnSummaryCard
              activityTitle={`Permainan ${activeGameLabel} (5 Langkah)`}
              starsEarned={Math.max(2, turnStars)}
              levelLabel="PAUD-TK (3–6 Tahun)"
            />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetMiniTurn}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#06612D]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Main Putaran Baru (Giliran Berikutnya)
              </button>
            </div>
          </div>
        )}

      {/* GAME 1: TEBAK HURUF */}
      {!turnCompleted && activeGame === 'tebak-huruf' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-8 shadow-sm space-y-5 text-center dark:border-[#244536] dark:bg-[#10211A]">
          <StepProgressBar currentStep={turnStep} totalSteps={MINI_TURN_LENGTH} label="Langkah" />

          {feedback && (
            <FriendlyFeedbackBanner
              tone={feedback.tone}
              message={feedback.message}
              hint={feedback.hint}
            />
          )}

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#DC2626]">Game 1 · Tebak Huruf</p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Huruf Awal Gambar Ini Apa Ya?
            </h3>
            <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-3xl bg-[#FFF8E8] shadow-inner">
              <span className="text-7xl leading-none" role="img" aria-label={letterQuestion.target.word}>
                {letterQuestion.target.emoji}
              </span>
              <span className="mt-1 font-display text-lg font-extrabold text-[#10281B]">
                {letterQuestion.target.word}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(`Huruf awal untuk kata ${letterQuestion.target.word} adalah apa?`, 'semangat')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#E0F2FE] px-4 py-1.5 text-xs font-extrabold text-[#0369A1]"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              Dengar Petunjuk Suara
            </button>
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4 gap-3">
            {letterQuestion.choices.map((item) => (
              <button
                key={item.letter}
                type="button"
                onClick={() => {
                  if (item.letter === letterQuestion.target.letter) {
                    if (status !== 'correct') setTurnStars((st) => st + 2);
                    setStatus('correct');
                    const praise = pickRandomPraise(round);
                    setFeedback({
                      tone: 'correct',
                      message: `${praise} Benar, huruf ${item.letter} untuk ${item.word}!`,
                    });
                    onSpeak(`${praise} Benar, huruf ${item.letter} untuk ${item.word}!`, 'pujian');
                    onRecordEvent({
                      topic: 'game',
                      label: `Game Tebak Huruf: ${item.letter}`,
                      success: true,
                      stars: 2,
                      masteredLetter: item.letter,
                    });
                  } else {
                    setStatus('wrong');
                    const hint = pickRandomHint(round);
                    setFeedback({
                      tone: 'retry',
                      message: hint,
                      hint: `Kata "${letterQuestion.target.word}" diawali bunyi huruf ${letterQuestion.target.letter}. Yuk coba pilih lagi!`,
                    });
                    onSpeak(`${hint} Kata ${letterQuestion.target.word} dimulai dari bunyi ${letterQuestion.target.letter}!`, 'petunjuk');
                    onRecordEvent({
                      topic: 'game',
                      label: `Game Tebak Huruf: ${letterQuestion.target.letter}`,
                      success: false,
                      completedActivity: false,
                    });
                  }
                }}
                className="min-h-[84px] rounded-3xl border-2 border-[#DCE8DF] bg-[#FFFDF6] font-display text-4xl font-extrabold text-[#10281B] shadow-xs transition-transform hover:scale-105 hover:border-[#087C3B] hover:bg-[#DCFCE7] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              >
                {item.letter}
                <span className="text-2xl opacity-75">{item.lower}</span>
              </button>
            ))}
          </div>

          {status === 'correct' && (
            <button
              type="button"
              onClick={advanceQuizStep}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#06612D]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {turnStep >= MINI_TURN_LENGTH ? 'Lihat Ringkasan Paspor Baca' : 'Lanjut Langkah Berikutnya (+2 Bintang!)'}
            </button>
          )}
        </div>
      )}

      {/* GAME 2: TEBAK ANGKA */}
      {!turnCompleted && activeGame === 'tebak-angka' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-8 shadow-sm space-y-5 text-center dark:border-[#244536] dark:bg-[#10211A]">
          <StepProgressBar currentStep={turnStep} totalSteps={MINI_TURN_LENGTH} label="Langkah" />

          {feedback && (
            <FriendlyFeedbackBanner
              tone={feedback.tone}
              message={feedback.message}
              hint={feedback.hint}
            />
          )}

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#0284C7]">Game 2 · Tebak Angka</p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Mana Angka “{numberQuestion.target.word}”?
            </h3>
            <button
              type="button"
              onClick={() => onSpeak(`Cari angka ${numberQuestion.target.word}!`, 'semangat')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#08A9EF] px-5 py-2 text-xs font-extrabold text-white shadow-xs"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              Dengar Nama Angka
            </button>
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4 gap-3">
            {numberQuestion.options.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  if (num === numberQuestion.target.value) {
                    if (status !== 'correct') setTurnStars((st) => st + 2);
                    setStatus('correct');
                    const praise = pickRandomPraise(round + num);
                    setFeedback({
                      tone: 'correct',
                      message: `${praise} Benar, itu angka ${numberQuestion.target.word} (${num})!`,
                    });
                    onSpeak(`${praise} Benar, itu angka ${numberQuestion.target.word}!`, 'pujian');
                    onRecordEvent({
                      topic: 'game',
                      label: `Game Tebak Angka: ${num}`,
                      success: true,
                      stars: 2,
                      masteredNumber: num,
                    });
                  } else {
                    setStatus('wrong');
                    setFeedback({
                      tone: 'retry',
                      message: `Itu angka ${num}, ayo coba lagi!`,
                      hint: `Yuk cari angka "${numberQuestion.target.word}" yang tepat.`,
                    });
                    onSpeak(`Itu angka ${num}. Ayo cari angka ${numberQuestion.target.word}!`, 'petunjuk');
                    onRecordEvent({
                      topic: 'game',
                      label: `Game Tebak Angka: ${numberQuestion.target.value}`,
                      success: false,
                      completedActivity: false,
                    });
                  }
                }}
                className="min-h-[84px] rounded-3xl border-2 border-[#DCE8DF] bg-[#FFFDF6] font-display font-mono-tabular text-4xl font-extrabold text-[#10281B] shadow-xs transition-transform hover:scale-105 hover:border-[#08A9EF] hover:bg-[#E0F2FE] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              >
                {num}
              </button>
            ))}
          </div>

          {status === 'correct' && (
            <button
              type="button"
              onClick={advanceQuizStep}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#06612D]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {turnStep >= MINI_TURN_LENGTH ? 'Lihat Ringkasan Paspor Baca' : 'Langkah Berikutnya (+2 Bintang!)'}
            </button>
          )}
        </div>
      )}

      {/* GAME 3: MENCOCOKKAN GAMBAR */}
      {activeGame === 'cocok-gambar' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-7 shadow-sm space-y-5 dark:border-[#244536] dark:bg-[#10211A]">
          <StepProgressBar
            currentStep={Math.min(MEMORY_PAIRS.length, matchedKeys.length + 1)}
            totalSteps={MEMORY_PAIRS.length}
            label="Pasangan"
          />

          {feedback && (
            <FriendlyFeedbackBanner
              tone={feedback.tone}
              message={feedback.message}
              hint={feedback.hint}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#087C3B]">Game 3 · Mencocokkan Gambar</p>
              <h3 className="font-display text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Buka Kartu & Temukan Pasangan Sama ({matchedKeys.length}/{MEMORY_PAIRS.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextRound = round + 1;
                setRound(nextRound);
                setMemoryDeck(createMemoryDeck(nextRound));
                setFlippedIds([]);
                setMatchedKeys([]);
                setFeedback(null);
                onSpeak('Kartu sudah diacak baru! Ayo cari pasangannya!', 'semangat');
              }}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border-2 border-[#DCE4DF] bg-[#FFFDF6] px-4 py-2 text-xs font-extrabold text-[#10281B]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Acak Ulang
            </button>
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-4 gap-3">
            {memoryDeck.map((card) => {
              const isRevealed =
                flippedIds.includes(card.id) || matchedKeys.includes(card.key);
              const isMatched = matchedKeys.includes(card.key);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleFlipMemoryCard(card.id, card.key)}
                  aria-label={isRevealed ? `Kartu ${card.label}` : 'Buka kartu tersembunyi'}
                  className={`flex aspect-square flex-col items-center justify-center rounded-3xl border-2 text-4xl sm:text-5xl transition-transform hover:scale-105 ${
                    isMatched
                      ? 'border-[#087C3B] bg-[#DCFCE7]'
                      : isRevealed
                        ? 'border-[#FFC51B] bg-[#FFFBEB]'
                        : 'border-[#08A9EF] bg-gradient-to-br from-[#38BDF8] to-[#0284C7] text-white shadow-sm'
                  }`}
                >
                  {isRevealed ? (
                    <>
                      <span aria-hidden="true">{card.emoji}</span>
                      <span className="mt-1 text-[11px] font-extrabold text-[#10281B]">
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <Gamepad2 className="h-8 w-8 opacity-90" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {matchedKeys.length === MEMORY_PAIRS.length && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#DCFCE7] p-3 text-sm font-extrabold text-[#087C3B]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Hore! Semua 4 pasangan cocok! (+3 Bintang)</span>
              </div>
              <PassportTurnSummaryCard
                activityTitle="Permainan Mencocokkan Gambar"
                starsEarned={3}
                levelLabel="PAUD-TK (3–6 Tahun)"
              />
            </div>
          )}
        </div>
      )}

      {/* GAME 4: MENYUSUN PUZZLE */}
      {activeGame === 'puzzle' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-7 shadow-sm space-y-5 dark:border-[#244536] dark:bg-[#10211A]">
          <StepProgressBar
            currentStep={Math.max(1, puzzleOrder.filter((val, i) => val === i).length)}
            totalSteps={4}
            label="Potongan Tepat"
          />

          {feedback && (
            <FriendlyFeedbackBanner
              tone={feedback.tone}
              message={feedback.message}
              hint={feedback.hint}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#7C3AED]">Game 4 · Menyusun Puzzle 2×2</p>
              <h3 className="font-display text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                {currentPuzzleTheme.title}
              </h3>
              <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                Ketuk satu potongan lalu ketuk potongan lain untuk menukar posisinya!
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PUZZLE_THEMES.map((theme, idx) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    setPuzzleThemeIdx(idx);
                    setPuzzleOrder(createShuffledPuzzleOrder(idx + 1));
                    setSelectedTileIdx(null);
                    setPuzzleCelebrated(false);
                    setFeedback(null);
                    onSpeak(`Ayo susun puzzle ${theme.title}!`, 'semangat');
                  }}
                  className={`min-h-[42px] rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    idx === puzzleThemeIdx
                      ? 'bg-[#7C3AED] text-white'
                      : 'border border-[#DCE4DF] bg-[#FFFDF6] text-[#10281B]'
                  }`}
                >
                  {theme.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center max-w-2xl mx-auto">
            {/* Interactive 2x2 Puzzle Board */}
            <div className="sm:col-span-8">
              <div className="grid grid-cols-2 gap-2 rounded-3xl border-4 border-[#DDD6FE] bg-[#F5F3FF] p-2.5 max-w-[320px] mx-auto">
                {puzzleOrder.map((pieceId, slotIdx) => {
                  const isPicked = selectedTileIdx === slotIdx;
                  return (
                    <button
                      key={`${slotIdx}-${pieceId}`}
                      type="button"
                      onClick={() => handleTapPuzzleTile(slotIdx)}
                      aria-label={`Potongan puzzle posisi ${slotIdx + 1}`}
                      className={`relative aspect-square overflow-hidden rounded-2xl border-4 transition-transform ${
                        isPicked
                          ? 'scale-95 border-[#F58220] ring-4 ring-[#FDE68A]'
                          : isPuzzleSolved(puzzleOrder)
                            ? 'border-[#087C3B]'
                            : 'border-white hover:scale-[1.02]'
                      }`}
                    >
                      <PuzzleQuarterArt themeId={currentPuzzleTheme.id} pieceIndex={pieceId} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mini Reference Preview */}
            <div className="sm:col-span-4 flex flex-col items-center gap-2 text-center">
              <p className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
                Contoh Gambar Utuh
              </p>
              <div className="grid grid-cols-2 w-28 h-28 overflow-hidden rounded-2xl border-2 border-[#DCE8DF] shadow-xs">
                {[0, 1, 2, 3].map((p) => (
                  <PuzzleQuarterArt key={p} themeId={currentPuzzleTheme.id} pieceIndex={p} />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setPuzzleOrder(createShuffledPuzzleOrder(puzzleThemeIdx + round + 2));
                  setRound((r) => r + 1);
                  setSelectedTileIdx(null);
                  setPuzzleCelebrated(false);
                  setFeedback(null);
                }}
                className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-3.5 py-1.5 text-xs font-bold text-[#10281B]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Acak Lagi
              </button>
            </div>
          </div>

          {puzzleCelebrated && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#DCFCE7] p-3 text-sm font-extrabold text-[#087C3B]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Hore! Puzzle {currentPuzzleTheme.title} selesai tersusun! (+3 Bintang)</span>
              </div>
              <PassportTurnSummaryCard
                activityTitle={`Menyusun Puzzle ${currentPuzzleTheme.title}`}
                starsEarned={3}
                levelLabel="PAUD-TK (3–6 Tahun)"
              />
            </div>
          )}
        </div>
      )}

      {/* GAME 5: MENGHITUNG BENDA */}
      {!turnCompleted && activeGame === 'hitung-benda' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-8 shadow-sm space-y-5 text-center dark:border-[#244536] dark:bg-[#10211A]">
          <StepProgressBar currentStep={turnStep} totalSteps={MINI_TURN_LENGTH} label="Langkah" />

          {feedback && (
            <FriendlyFeedbackBanner
              tone={feedback.tone}
              message={feedback.message}
              hint={feedback.hint}
            />
          )}

          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#F58220]">Game 5 · Menghitung Benda</p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Ada Berapa {countQuestion.target.objectName}?
            </h3>
          </div>

          <div
            className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-4 rounded-3xl p-6"
            style={{ backgroundColor: countQuestion.target.colorBg }}
          >
            {Array.from({ length: countQuestion.target.value }).map((_, idx) => (
              <span key={idx} className="text-5xl sm:text-6xl leading-none select-none">
                {countQuestion.target.emoji}
              </span>
            ))}
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4 gap-3">
            {countQuestion.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (opt === countQuestion.target.value) {
                    if (status !== 'correct') setTurnStars((st) => st + 2);
                    setStatus('correct');
                    const praise = pickRandomPraise(round + opt);
                    setFeedback({
                      tone: 'correct',
                      message: `${praise} Benar, semuanya ada ${opt} ${countQuestion.target.objectName}!`,
                    });
                    onSpeak(`${praise} Benar, semuanya ada ${opt} ${countQuestion.target.objectName}!`, 'pujian');
                    onRecordEvent({
                      topic: 'game',
                      label: `Game Hitung Benda: ${opt} ${countQuestion.target.objectName}`,
                      success: true,
                      stars: 2,
                      masteredNumber: opt,
                    });
                  } else {
                    setStatus('wrong');
                    setFeedback({
                      tone: 'retry',
                      message: 'Hampir tepat, ayo hitung bersama lagi!',
                      hint: `Tunjuk gambar ${countQuestion.target.objectName} satu per satu dari kiri ke kanan ya.`,
                    });
                    onSpeak(`Coba hitung lagi gambar ${countQuestion.target.objectName} satu per satu ya!`, 'petunjuk');
                    onRecordEvent({
                      topic: 'game',
                      label: `Game Hitung Benda: ${countQuestion.target.objectName}`,
                      success: false,
                      completedActivity: false,
                    });
                  }
                }}
                className="min-h-[82px] rounded-3xl border-2 border-[#DCE8DF] bg-[#FFFDF6] font-display font-mono-tabular text-4xl font-extrabold text-[#10281B] hover:scale-105 hover:border-[#F58220] hover:bg-[#FFF7ED] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              >
                {opt}
              </button>
            ))}
          </div>

          {status === 'correct' && (
            <button
              type="button"
              onClick={advanceQuizStep}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#06612D]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {turnStep >= MINI_TURN_LENGTH ? 'Lihat Ringkasan Paspor Baca' : 'Hitung Langkah Berikutnya (+2 Bintang!)'}
            </button>
          )}
        </div>
      )}

      {/* GAME 6: TEBAK WARNA & BENTUK */}
      {!turnCompleted && activeGame === 'warna-bentuk' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-8 shadow-sm space-y-5 text-center dark:border-[#244536] dark:bg-[#10211A]">
          <StepProgressBar currentStep={turnStep} totalSteps={MINI_TURN_LENGTH} label="Langkah" />

          {feedback && (
            <FriendlyFeedbackBanner
              tone={feedback.tone}
              message={feedback.message}
              hint={feedback.hint}
            />
          )}

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#DB2777]">
              Game 6 · Tebak {colorShapeQuestion.kind === 'color' ? 'Warna' : 'Bentuk'}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {colorShapeQuestion.kind === 'color'
                ? 'Apa Nama Warna Lingkaran Ini?'
                : 'Apa Nama Bentuk di Bawah Ini?'}
            </h3>

            <div className="flex justify-center py-3">
              {colorShapeQuestion.kind === 'color' ? (
                <div
                  className="h-28 w-28 rounded-full border-4 border-white shadow-lg ring-2 ring-[#E2E8E5]"
                  style={{ backgroundColor: colorShapeQuestion.target.hex }}
                  aria-label={`Contoh warna ${colorShapeQuestion.target.name}`}
                />
              ) : (
                <ShapeSvgGlyph
                  shapeId={colorShapeQuestion.target.id}
                  color={colorShapeQuestion.target.color}
                  size={112}
                />
              )}
            </div>
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 gap-3">
            {colorShapeQuestion.kind === 'color'
              ? colorShapeQuestion.options.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (c.id === colorShapeQuestion.target.id) {
                        if (status !== 'correct') setTurnStars((st) => st + 2);
                        setStatus('correct');
                        const praise = pickRandomPraise(round);
                        setFeedback({
                          tone: 'correct',
                          message: `${praise} Betul, itu warna ${c.name} (${c.example})!`,
                        });
                        onSpeak(`${praise} Betul, itu warna ${c.name}, ${c.example}!`, 'pujian');
                        onRecordEvent({
                          topic: 'game',
                          label: `Game Tebak Warna: ${c.name}`,
                          success: true,
                          stars: 2,
                          masteredColor: c.id,
                        });
                      } else {
                        setStatus('wrong');
                        setFeedback({
                          tone: 'retry',
                          message: 'Ayo coba lagi!',
                          hint: `Warna ini mirip seperti ${colorShapeQuestion.target.example}.`,
                        });
                        onSpeak(`Coba lagi ya! Warna ini ${colorShapeQuestion.target.example}.`, 'petunjuk');
                        onRecordEvent({
                          topic: 'game',
                          label: `Game Tebak Warna: ${colorShapeQuestion.target.name}`,
                          success: false,
                          completedActivity: false,
                        });
                      }
                    }}
                    className="min-h-[68px] rounded-2xl border-2 border-[#DCE8DF] bg-[#FFFDF6] px-4 py-3 font-display text-lg font-extrabold text-[#10281B] hover:scale-[1.03] hover:border-[#DB2777] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
                  >
                    {c.emoji} {c.name}
                  </button>
                ))
              : colorShapeQuestion.options.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (s.id === colorShapeQuestion.target.id) {
                        if (status !== 'correct') setTurnStars((st) => st + 2);
                        setStatus('correct');
                        const praise = pickRandomPraise(round);
                        setFeedback({
                          tone: 'correct',
                          message: `${praise} Benar sekali, itu bentuk ${s.name}!`,
                        });
                        onSpeak(`${praise} Benar sekali, itu bentuk ${s.name}!`, 'pujian');
                        onRecordEvent({
                          topic: 'game',
                          label: `Game Tebak Bentuk: ${s.name}`,
                          success: true,
                          stars: 2,
                          masteredShape: s.id,
                        });
                      } else {
                        setStatus('wrong');
                        setFeedback({
                          tone: 'retry',
                          message: 'Hampir benar, yuk coba lagi!',
                          hint: colorShapeQuestion.target.hint,
                        });
                        onSpeak(`Hampir benar! ${colorShapeQuestion.target.hint}`, 'petunjuk');
                        onRecordEvent({
                          topic: 'game',
                          label: `Game Tebak Bentuk: ${colorShapeQuestion.target.name}`,
                          success: false,
                          completedActivity: false,
                        });
                      }
                    }}
                    className="min-h-[68px] rounded-2xl border-2 border-[#DCE8DF] bg-[#FFFDF6] px-4 py-3 font-display text-lg font-extrabold text-[#10281B] hover:scale-[1.03] hover:border-[#DB2777] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
                  >
                    {s.name}
                  </button>
                ))}
          </div>

          {status === 'correct' && (
            <button
              type="button"
              onClick={advanceQuizStep}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#06612D]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {turnStep >= MINI_TURN_LENGTH ? 'Lihat Ringkasan Paspor Baca' : 'Lanjut Langkah Berikutnya (+2 Bintang!)'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
