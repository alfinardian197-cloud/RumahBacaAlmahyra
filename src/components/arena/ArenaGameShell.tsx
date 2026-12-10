import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getArenaCategoryById,
  type ArenaCategoryId,
  type ArenaGameDef,
} from '../../data/arenaGamesRegistry';
import { DEFAULT_LOGO_URL } from '../../data/defaultDb';
import {
  DIFFICULTY_META,
  type ArenaBadgeDef,
  type ArenaDifficulty,
  type ArenaMedal,
} from '../../utils/arenaEngine';
import {
  isArenaBgmEnabled,
  playStarFanfare,
  playTapSound,
  setArenaBgmEnabled,
  speakIndonesian,
  stopIndonesianSpeech,
} from '../../utils/earlyLearningAudio';
import { PassportTurnSummaryCard } from '../PassportTurnSummaryCard';
import { ResilientImage } from '../ResilientImage';

export interface ArenaGameFinishPayload {
  score: number;
  maxScore: number;
  summaryText?: string;
}

export interface ArenaGameResultSummary {
  starsEarned: number;
  medal: ArenaMedal;
  percent: number;
  feedbackText: string;
  newlyUnlockedBadges: ArenaBadgeDef[];
  newlyUnlockedTrophy: ArenaCategoryId | null;
}

interface ArenaGameShellProps {
  game: ArenaGameDef;
  childName?: string;
  defaultDifficulty: ArenaDifficulty;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onGameComplete: (
    difficulty: ArenaDifficulty,
    payload: ArenaGameFinishPayload,
  ) => ArenaGameResultSummary;
  children: (ctx: {
    difficulty: ArenaDifficulty;
    runKey: number;
    muted: boolean;
    onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
    onFinish: (payload: ArenaGameFinishPayload) => void;
  }) => ReactNode;
}

export function ArenaGameShell({
  game,
  childName,
  defaultDifficulty,
  muted,
  onToggleMute,
  onBack,
  onGameComplete,
  children,
}: ArenaGameShellProps) {
  const category = getArenaCategoryById(game.categoryId);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro');
  const [difficulty, setDifficulty] = useState<ArenaDifficulty>(defaultDifficulty);
  const [runKey, setRunKey] = useState(0);
  const [mascotMessage, setMascotMessage] = useState(game.audioInstruction);
  const [bgmOn, setBgmOn] = useState(() => isArenaBgmEnabled());
  const [result, setResult] = useState<
    (ArenaGameResultSummary & { score: number; maxScore: number; summaryText?: string }) | null
  >(null);

  useEffect(() => {
    setPhase('intro');
    setDifficulty(defaultDifficulty);
    setResult(null);
    setMascotMessage(game.audioInstruction);
    return () => {
      stopIndonesianSpeech();
    };
  }, [game.id, game.audioInstruction, defaultDifficulty]);

  const handleSpeakInstructions = () => {
    playTapSound(muted);
    speakIndonesian(game.audioInstruction, { muted, mood: 'sapa' });
  };

  const handleToggleBgm = () => {
    const next = setArenaBgmEnabled(!bgmOn);
    setBgmOn(next);
  };

  const handleStart = () => {
    playTapSound(muted);
    setResult(null);
    setRunKey((k) => k + 1);
    setMascotMessage(game.audioInstruction);
    setPhase('playing');
    speakIndonesian(game.audioInstruction, { muted, mood: 'semangat' });
  };

  const handleRestart = () => {
    playTapSound(muted);
    setResult(null);
    setRunKey((k) => k + 1);
    setMascotMessage('Ayo kita main lagi dengan semangat!');
    setPhase('playing');
    speakIndonesian('Ayo kita main lagi dengan semangat!', { muted, mood: 'semangat' });
  };

  const handleMascotSpeak = (
    msg: string,
    mood: 'sapa' | 'pujian' | 'petunjuk' | 'semangat' = 'sapa',
  ) => {
    setMascotMessage(msg);
    speakIndonesian(msg, { muted, mood });
  };

  const handleFinish = (payload: ArenaGameFinishPayload) => {
    const outcome = onGameComplete(difficulty, payload);
    setResult({
      ...outcome,
      score: payload.score,
      maxScore: payload.maxScore,
      summaryText: payload.summaryText,
    });
    setPhase('result');
    playStarFanfare(muted);
    speakIndonesian(outcome.feedbackText, { muted, mood: 'pujian' });
  };

  const medalMeta: Record<ArenaMedal, { label: string; emoji: string; bg: string }> = {
    emas: { label: 'Medali Emas', emoji: '🥇', bg: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]' },
    perak: { label: 'Medali Perak', emoji: '🥈', bg: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]' },
    perunggu: { label: 'Medali Perunggu', emoji: '🥉', bg: 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]' },
  };

  return (
    <div className="space-y-5">
      {/* Unified Top Game Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-[#DCE8DF] bg-white px-4 py-3 shadow-xs dark:border-[#203D30] dark:bg-[#10211A]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopIndonesianSpeech();
              onBack();
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-[#FFFDF6] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#274636] dark:bg-[#132920] dark:text-[#EDF5F0] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#4A5D54] dark:text-[#A2BCB0] truncate">
              {category.emoji} {category.title} · {game.mechanicLabel}
            </p>
            <h2 className="font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0] truncate">
              {game.emoji} {game.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {phase === 'playing' && (
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-[#FFF8E8] px-3 py-2 text-xs font-extrabold text-[#10281B] hover:bg-[#FEEBC8] dark:border-[#2A4A3B] dark:bg-[#173025] dark:text-[#EDF5F0]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulangi</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleBgm}
            aria-pressed={bgmOn}
            aria-label={bgmOn ? 'Matikan musik latar' : 'Nyalakan musik latar ceria'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
              bgmOn
                ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#DCE4DF] bg-white text-[#4A5D54] hover:bg-[#F8FAF9] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#A2BCB0]'
            }`}
          >
            <Music className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{bgmOn ? 'Musik Aktif' : 'Musik'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
              muted
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#087C3B] dark:border-[#245C3E] dark:bg-[#132920] dark:text-[#6EE7B7]'
            }`}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{muted ? 'Suara Mati' : 'Suara Aktif'}</span>
          </button>
        </div>
      </div>

      {/* PHASE 1: OPENING SCREEN (Halaman Pembuka + Tujuan + Petunjuk + Audio + 3 Level + Mulai) */}
      {phase === 'intro' && (
        <section
          aria-label={`Pembuka permainan ${game.title}`}
          className={`rounded-3xl border-2 ${category.pastelBorder} ${category.pastelBg} ${category.darkBg} p-6 sm:p-8 shadow-sm space-y-6`}
        >
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm border-2 border-white dark:bg-[#10211A] dark:border-[#244536]">
              <span aria-hidden="true">{game.emoji}</span>
            </div>

            <div className="space-y-2 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#087C3B] dark:text-[#6EE7B7]">
                {category.title} · {game.recommendedAges}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                {game.title}
              </h1>
              <p className="text-sm font-medium text-[#3B5246] dark:text-[#CBE0D6] leading-relaxed">
                {game.instructions}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/80 bg-white/90 p-4 space-y-1.5 dark:border-[#244536] dark:bg-[#10211A]/90">
              <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                🎯 Tujuan Pembelajaran
              </p>
              <p className="text-sm text-[#1F3A2C] dark:text-[#DCECE4] leading-relaxed">
                {game.objective}
              </p>
            </div>

            <div className="rounded-2xl border border-white/80 bg-white/90 p-4 flex flex-col justify-between gap-3 dark:border-[#244536] dark:bg-[#10211A]/90">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-[#F58220]">
                  🔊 Petunjuk Suara Kak Alma
                </p>
                <p className="text-sm text-[#1F3A2C] dark:text-[#DCECE4]">
                  “{game.audioInstruction}”
                </p>
              </div>
              <button
                type="button"
                onClick={handleSpeakInstructions}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 self-start rounded-xl bg-[#FFF2CC] px-4 py-2 text-xs font-extrabold text-[#7C4A03] hover:bg-[#FDE68A]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Dengarkan Petunjuk Suara
              </button>
            </div>
          </div>

          {/* 3-Level Selector: Mudah (PAUD), Sedang (TK A), Sulit (TK B) */}
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Pilih Tingkat Kesulitan (Tanpa Batas Waktu · Belajar Santai):
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {(['mudah', 'sedang', 'sulit'] as ArenaDifficulty[]).map((lvl) => {
                const meta = DIFFICULTY_META[lvl];
                const active = difficulty === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      playTapSound(muted);
                      setDifficulty(lvl);
                    }}
                    aria-pressed={active}
                    className={`flex flex-col items-start gap-0.5 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                      active
                        ? 'border-[#087C3B] bg-[#087C3B] text-white shadow-md scale-[1.01]'
                        : 'border-white bg-white/90 text-[#10281B] hover:border-[#087C3B] dark:border-[#244536] dark:bg-[#10211A] dark:text-[#EDF5F0]'
                    }`}
                  >
                    <span className="font-display text-sm font-extrabold">
                      {lvl === 'mudah' ? '🌟 Mudah' : lvl === 'sedang' ? '⭐⭐ Sedang' : '🏆 Sulit'}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        active ? 'text-[#D6F5E3]' : 'text-[#4A5D54] dark:text-[#A2BCB0]'
                      }`}
                    >
                      Cocok untuk {meta.groupLabel} · {meta.roundsCount} tantangan
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs sm:text-sm font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
              Putaran singkat 3–5 menit tanpa batas waktu — nyaman untuk bergantian bermain!
            </p>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex min-h-[56px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-[#087C3B] px-8 py-3.5 text-base font-extrabold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#06612D]"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>Mulai Bermain</span>
            </button>
          </div>
        </section>
      )}

      {/* PHASE 2: INTERACTIVE PLAY AREA + KAK ALMA MASCOT GUIDE */}
      {phase === 'playing' && (
        <div className="space-y-4">
          {/* Mascot Kak Alma Encouraging Bar */}
          <div className="flex items-center gap-3 rounded-2xl border border-[#DCE8DF] bg-gradient-to-r from-[#F0FDF4] via-[#FFFDF6] to-[#FFF8E8] px-4 py-3 dark:border-[#203D30] dark:from-[#10251C] dark:via-[#10211A] dark:to-[#1C2416]">
            <ResilientImage
              src={DEFAULT_LOGO_URL}
              fallbackSrc={DEFAULT_LOGO_URL}
              alt="Maskot Kak Alma"
              className="h-12 w-12 shrink-0 object-contain drop-shadow-xs"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                Kak Alma · {DIFFICULTY_META[difficulty].badgeText}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#10281B] dark:text-[#EDF5F0] leading-snug">
                {mascotMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => speakIndonesian(mascotMessage, { muted, mood: 'sapa' })}
              aria-label="Ulangi suara Kak Alma"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-white text-[#087C3B] hover:bg-[#ECFDF5] dark:border-[#245C3E] dark:bg-[#132920] dark:text-[#6EE7B7]"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-4 sm:p-6 shadow-sm dark:border-[#203D30] dark:bg-[#10211A]">
            {children({
              difficulty,
              runKey,
              muted,
              onMascotSpeak: handleMascotSpeak,
              onFinish: handleFinish,
            })}
          </div>
        </div>
      )}

      {/* PHASE 3: CELEBRATION RESULT SCREEN (Halaman Hasil + Bintang + Medali + Lencana + Ulangi/Kembali) */}
      {phase === 'result' && result && (
        <section
          aria-label="Hasil Permainan"
          className="rounded-3xl border-2 border-[#FDE68A] bg-gradient-to-b from-[#FFFBEB] via-[#FFFDF6] to-[#F0FDF4] p-6 sm:p-8 text-center shadow-md space-y-6 dark:border-[#5C4418] dark:from-[#261E0F] dark:via-[#10211A] dark:to-[#0E241A]"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`h-11 w-11 sm:h-14 sm:w-14 transition-transform ${
                    n <= result.starsEarned
                      ? 'fill-[#FFC51B] text-[#D97706] scale-105 drop-shadow-sm'
                      : 'text-[#DCE4DF] dark:text-[#2A4638]'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-1.5 text-sm font-extrabold ${
                medalMeta[result.medal].bg
              }`}
            >
              <span aria-hidden="true">{medalMeta[result.medal].emoji}</span>
              <span>{medalMeta[result.medal].label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Skor {result.percent}%</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {result.feedbackText}
            </h2>

            {result.summaryText && (
              <p className="max-w-lg text-sm font-medium text-[#4A5D54] dark:text-[#A2BCB0]">
                {result.summaryText}
              </p>
            )}
          </div>

          {(result.newlyUnlockedBadges.length > 0 || result.newlyUnlockedTrophy) && (
            <div className="mx-auto max-w-xl rounded-2xl border-2 border-[#A7F3D0] bg-white/95 p-4 space-y-3 dark:border-[#245C3E] dark:bg-[#10211A]">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                <Sparkles className="h-4 w-4 text-[#F58220]" aria-hidden="true" />
                Pencapaian Baru Terbuka!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {result.newlyUnlockedBadges.map((b) => (
                  <div
                    key={b.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-extrabold text-[#92400E]"
                  >
                    <Award className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                    <span>
                      {b.emoji} Lencana {b.title}
                    </span>
                  </div>
                ))}
                {result.newlyUnlockedTrophy && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] px-3 py-2 text-xs font-extrabold text-[#087C3B]">
                    <Trophy className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                    <span>🏆 Trofi Kategori {category.title}!</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <PassportTurnSummaryCard
            activityTitle={`${game.title} (${category.title})`}
            starsEarned={result.starsEarned}
            pointsEarned={result.starsEarned * 5}
            childName={childName}
            levelLabel={DIFFICULTY_META[difficulty].badgeText}
          />

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-md hover:bg-[#06612D]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Main Putaran Baru</span>
            </button>

            {difficulty !== 'sulit' && (
              <button
                type="button"
                onClick={() => {
                  const nextLvl: ArenaDifficulty = difficulty === 'mudah' ? 'sedang' : 'sulit';
                  setDifficulty(nextLvl);
                  setResult(null);
                  setRunKey((k) => k + 1);
                  setPhase('playing');
                  speakIndonesian(`Wah keren! Ayo coba level ${DIFFICULTY_META[nextLvl].label}!`, {
                    muted,
                    mood: 'semangat',
                  });
                }}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#FFC51B] px-6 py-3 text-sm sm:text-base font-extrabold text-[#10281B] shadow-md hover:opacity-95"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Naik ke Level {difficulty === 'mudah' ? 'Sedang (TK A)' : 'Sulit (TK B)'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-[#DCE4DF] bg-white px-6 py-3 text-sm sm:text-base font-extrabold text-[#10281B] hover:bg-[#F8FAF9] dark:border-[#244536] dark:bg-[#132920] dark:text-[#EDF5F0]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Pilih Permainan Lain</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
