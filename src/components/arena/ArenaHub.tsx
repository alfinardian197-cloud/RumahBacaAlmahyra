import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Gamepad2,
  Grid2x2,
  Music,
  Search,
  Sparkles,
  Star,
  Trophy,
  UserCircle2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ARENA_CATEGORIES,
  ARENA_GAMES,
  getArenaCategoryById,
  getArenaGameById,
  getArenaGamesByCategory,
  type ArenaCategoryId,
  type ArenaGameDef,
} from '../../data/arenaGamesRegistry';
import { DEFAULT_LOGO_URL } from '../../data/defaultDb';
import {
  ageGroupToDefaultDifficulty,
  ARENA_BADGES,
  createInitialArenaProgress,
  loadArenaProgress,
  recordArenaGameResult,
  saveArenaProgress,
  type ArenaDifficulty,
  type ArenaProgressState,
  type ChildAgeGroup,
} from '../../utils/arenaEngine';
import {
  isArenaBgmEnabled,
  playTapSound,
  setArenaBgmEnabled,
  setMasterAudioVolume,
  speakIndonesian,
  stopIndonesianSpeech,
} from '../../utils/earlyLearningAudio';
import { ResilientImage } from '../ResilientImage';
import { ArenaGameShell, type ArenaGameFinishPayload } from './ArenaGameShell';
import { ArenaParentDashboard } from './ArenaParentDashboard';
import { BubbleBalloonPopGame } from './mechanics/BubbleBalloonPopGame';
import { ColoringPaintGame } from './mechanics/ColoringPaintGame';
import { DragSortBinsGame } from './mechanics/DragSortBinsGame';
import { MatchPairsConnectGame } from './mechanics/MatchPairsConnectGame';
import { MemoryCardGame } from './mechanics/MemoryCardGame';
import { PicturePuzzleGame } from './mechanics/PicturePuzzleGame';
import { RupiahShopGame } from './mechanics/RupiahShopGame';
import { SimpleMazeGame } from './mechanics/SimpleMazeGame';
import { TracingWritingCanvasGame } from './mechanics/TracingWritingCanvasGame';
import { VisualExploreQuizGame } from './mechanics/VisualExploreQuizGame';
import { WordAndTrainBuilderGame } from './mechanics/WordAndTrainBuilderGame';

type ArenaTabId = 'kategori' | 'koleksi' | 'prestasiku' | 'profil' | 'orang-tua';

interface ArenaHubProps {
  initialGameId?: string | null;
  initialCategoryId?: ArenaCategoryId | null;
  onClearInitialSelection?: () => void;
  onBackHome?: () => void;
  onOpenLibrary?: () => void;
  onOpenPaud?: () => void;
}

export function ArenaHub({
  initialGameId,
  initialCategoryId,
  onClearInitialSelection,
  onBackHome,
  onOpenLibrary,
  onOpenPaud,
}: ArenaHubProps) {
  const [progress, setProgress] = useState<ArenaProgressState>(() => loadArenaProgress());
  const [activeTab, setActiveTab] = useState<ArenaTabId>('kategori');
  const [selectedCategoryId, setSelectedCategoryId] = useState<ArenaCategoryId | null>(
    initialCategoryId ?? null,
  );
  const [activeGameId, setActiveGameId] = useState<string | null>(initialGameId ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCatId, setFilterCatId] = useState<'all' | ArenaCategoryId>('all');
  const [muted, setMuted] = useState(() => !loadArenaProgress().settings.soundEnabled);
  const [bgmOn, setBgmOn] = useState(() => isArenaBgmEnabled());

  useEffect(() => {
    setMasterAudioVolume(progress.settings.volume);
  }, [progress.settings.volume]);

  useEffect(() => {
    if (initialGameId) {
      const found = getArenaGameById(initialGameId);
      if (found) {
        setActiveGameId(found.id);
        setSelectedCategoryId(found.categoryId);
        setActiveTab('kategori');
      }
      onClearInitialSelection?.();
    } else if (initialCategoryId) {
      setSelectedCategoryId(initialCategoryId);
      setActiveGameId(null);
      setActiveTab('kategori');
      onClearInitialSelection?.();
    }
  }, [initialCategoryId, initialGameId, onClearInitialSelection]);

  useEffect(() => {
    return () => {
      stopIndonesianSpeech();
    };
  }, []);

  const persistProgress = (next: ArenaProgressState) => {
    setProgress(next);
    saveArenaProgress(next);
  };

  const activeGame = useMemo<ArenaGameDef | undefined>(
    () => (activeGameId ? getArenaGameById(activeGameId) : undefined),
    [activeGameId],
  );

  const selectedCategory = useMemo(
    () => (selectedCategoryId ? getArenaCategoryById(selectedCategoryId) : null),
    [selectedCategoryId],
  );

  const categoryGames = useMemo(
    () => (selectedCategoryId ? getArenaGamesByCategory(selectedCategoryId) : []),
    [selectedCategoryId],
  );

  const filteredCollectionGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARENA_GAMES.filter((g) => {
      if (filterCatId !== 'all' && g.categoryId !== filterCatId) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.mechanicLabel.toLowerCase().includes(q) ||
        g.objective.toLowerCase().includes(q)
      );
    });
  }, [filterCatId, searchQuery]);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) stopIndonesianSpeech();
    persistProgress({
      ...progress,
      settings: { ...progress.settings, soundEnabled: !nextMuted },
    });
  };

  const handleToggleBgm = () => {
    const next = setArenaBgmEnabled(!bgmOn);
    setBgmOn(next);
    persistProgress({
      ...progress,
      settings: { ...progress.settings, bgmEnabled: next },
    });
  };

  const handleSelectAgeGroup = (ageGroup: ChildAgeGroup) => {
    playTapSound(muted);
    persistProgress({
      ...progress,
      profile: { ...progress.profile, ageGroup },
    });
    speakIndonesian(`Kelompok belajar diubah ke ${ageGroup}!`, { muted, mood: 'semangat' });
  };

  const handleGameComplete = (difficulty: ArenaDifficulty, payload: ArenaGameFinishPayload) => {
    if (!activeGame) {
      return {
        starsEarned: 1,
        medal: 'perunggu' as const,
        percent: 100,
        feedbackText: 'Hebat sekali!',
        newlyUnlockedBadges: [],
        newlyUnlockedTrophy: null,
      };
    }
    const recorded = recordArenaGameResult(progress, {
      gameId: activeGame.id,
      categoryId: activeGame.categoryId,
      gameTitle: activeGame.title,
      difficulty,
      score: payload.score,
      maxScore: payload.maxScore,
    });
    persistProgress(recorded.nextState);
    return {
      starsEarned: recorded.starsEarned,
      medal: recorded.medal,
      percent: recorded.percent,
      feedbackText: recorded.feedbackText,
      newlyUnlockedBadges: recorded.newlyUnlockedBadges,
      newlyUnlockedTrophy: recorded.newlyUnlockedTrophy,
    };
  };

  const defaultDifficulty = ageGroupToDefaultDifficulty(progress.profile.ageGroup);

  const renderMechanic = (
    game: ArenaGameDef,
    ctx: {
      difficulty: ArenaDifficulty;
      runKey: number;
      muted: boolean;
      onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
      onFinish: (payload: ArenaGameFinishPayload) => void;
    },
  ) => {
    const key = `${game.id}-${ctx.difficulty}-${ctx.runKey}`;
    switch (game.mechanic) {
      case 'bubble-pop':
        return (
          <BubbleBalloonPopGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'tracing-canvas':
        return (
          <TracingWritingCanvasGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'word-train-builder':
        return (
          <WordAndTrainBuilderGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'memory-cards':
        return (
          <MemoryCardGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'drag-sort-bins':
        return (
          <DragSortBinsGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'match-pairs':
        return (
          <MatchPairsConnectGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'picture-puzzle':
        return (
          <PicturePuzzleGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'simple-maze':
        return (
          <SimpleMazeGame
            key={key}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'rupiah-shop':
        return (
          <RupiahShopGame
            key={key}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      case 'coloring-paint':
        return (
          <ColoringPaintGame
            key={key}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
      default:
        return (
          <VisualExploreQuizGame
            key={key}
            variant={game.variant}
            difficulty={ctx.difficulty}
            muted={ctx.muted}
            onMascotSpeak={ctx.onMascotSpeak}
            onFinish={ctx.onFinish}
          />
        );
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* ACTIVE GAME VIEW */}
      {activeGame ? (
        <ArenaGameShell
          game={activeGame}
          childName={progress.profile.name}
          defaultDifficulty={defaultDifficulty}
          muted={muted}
          onToggleMute={handleToggleMute}
          onBack={() => setActiveGameId(null)}
          onGameComplete={handleGameComplete}
        >
          {(ctx) => renderMechanic(activeGame, ctx)}
        </ArenaGameShell>
      ) : (
        <>
          {onBackHome && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCE8DF] bg-white px-4 py-2.5 shadow-xs dark:border-[#203D30] dark:bg-[#10211A]">
              <button
                type="button"
                onClick={() => {
                  stopIndonesianSpeech();
                  onBackHome();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE4DF] bg-[#FFFDF6] px-4 py-2 text-sm font-extrabold text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#274636] dark:bg-[#132920] dark:text-[#EDF5F0]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#087C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </button>
              <span className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
                Putaran singkat 3–5 menit · Ramah bergantian bermain
              </span>
            </div>
          )}

          {/* ARENA BERMAIN HERO GREETING BANNER */}
          <section
            aria-label="Sambutan Arena Bermain Rumah Baca Almahyra"
            className="rounded-3xl border-2 border-[#A7F3D0] bg-gradient-to-br from-[#ECFDF5] via-[#FFFDF6] to-[#FEF3C7] p-5 sm:p-7 shadow-sm space-y-5 dark:border-[#245C3E] dark:from-[#0F241A] dark:via-[#10211A] dark:to-[#241C0F]"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <ResilientImage
                  src={DEFAULT_LOGO_URL}
                  fallbackSrc={DEFAULT_LOGO_URL}
                  alt="Maskot Kak Alma Rumah Baca Almahyra"
                  className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 object-contain drop-shadow-md"
                />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#087C3B] dark:text-[#6EE7B7]">
                    ARENA BERMAIN RUMAH BACA ALMAHYRA · 13 KATEGORI · {ARENA_GAMES.length} PERMAINAN
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0] leading-tight">
                    Halo, {progress.profile.name}! Selamat Datang di Arena Bermain!
                  </h1>
                  <p className="text-xs sm:text-sm font-medium text-[#3B5246] dark:text-[#CBE0D6]">
                    Ayo belajar sambil bermain bersama Kak Alma — kumpulkan bintang, medali, lencana, dan trofi tanpa rasa takut salah!
                  </p>
                </div>
              </div>

              {/* Right Quick Status & Audio Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    speakIndonesian(
                      `Halo, ${progress.profile.name}! Selamat datang di Arena Bermain Rumah Baca Almahyra! Ayo pilih permainan kesukaanmu hari ini!`,
                      { muted, mood: 'sapa' },
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#FFC51B] px-4 py-2 text-xs font-extrabold text-[#10281B] shadow-xs hover:opacity-95"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Sapa Kak Alma
                </button>

                <button
                  type="button"
                  onClick={handleToggleBgm}
                  aria-pressed={bgmOn}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-extrabold ${
                    bgmOn
                      ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
                      : 'border-[#DCE4DF] bg-white text-[#3B5246] dark:border-[#244536] dark:bg-[#132920] dark:text-[#DCECE4]'
                  }`}
                >
                  <Music className="h-4 w-4" aria-hidden="true" />
                  {bgmOn ? 'Musik Nyala' : 'Musik Latar'}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-pressed={muted}
                  aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DCE4DF] bg-white text-[#087C3B] dark:border-[#244536] dark:bg-[#132920] dark:text-[#6EE7B7]"
                >
                  {muted ? <VolumeX className="h-4 w-4 text-rose-600" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Child Group Switcher (PAUD / TK A / TK B) + Stars & Cross-Links */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE8DF] pt-4 dark:border-[#244536]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
                  Jenjang Anak:
                </span>
                {(['PAUD', 'TK A', 'TK B'] as ChildAgeGroup[]).map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => handleSelectAgeGroup(grp)}
                    aria-pressed={progress.profile.ageGroup === grp}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-colors ${
                      progress.profile.ageGroup === grp
                        ? 'bg-[#087C3B] text-white shadow-xs'
                        : 'bg-white text-[#3B5246] border border-[#DCE4DF] hover:border-[#087C3B] dark:bg-[#132920] dark:border-[#244536] dark:text-[#DCECE4]'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-[#92400E] border border-[#FDE68A] dark:bg-[#132920] dark:text-[#FCD34D]">
                  <Star className="h-4 w-4 fill-[#FFC51B] text-[#D97706]" aria-hidden="true" />
                  {progress.totalStars} Bintang
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-[#087C3B] border border-[#A7F3D0] dark:bg-[#132920] dark:text-[#6EE7B7]">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  {progress.unlockedTrophies.length}/13 Trofi
                </span>
                {onOpenLibrary && (
                  <button
                    type="button"
                    onClick={onOpenLibrary}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E0F2FE] px-3.5 py-1.5 text-[#0369A1] hover:bg-[#BAE6FD]"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Perpustakaan Digital
                  </button>
                )}
                {onOpenPaud && (
                  <button
                    type="button"
                    onClick={onOpenPaud}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCE7F3] px-3.5 py-1.5 text-[#BE185D] hover:bg-[#FBCFE8]"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Belajar Interaktif 3–6 Th
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* INTERNAL NAVIGATION TABS */}
          <nav
            aria-label="Menu Arena Bermain"
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#DCE8DF] bg-white p-2 shadow-xs dark:border-[#203D30] dark:bg-[#10211A]"
          >
            {(
              [
                { id: 'kategori', label: 'Arena Bermain (13 Kategori)', icon: Grid2x2 },
                { id: 'koleksi', label: 'Koleksi Permainan', icon: Gamepad2 },
                { id: 'prestasiku', label: 'Prestasiku', icon: Trophy },
                { id: 'profil', label: 'Profil Anak', icon: UserCircle2 },
                { id: 'orang-tua', label: 'Orang Tua / Guru', icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playTapSound(muted);
                    setActiveTab(tab.id);
                    if (tab.id === 'kategori') setSelectedCategoryId(null);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#087C3B] text-white shadow-sm'
                      : 'text-[#3B5246] hover:bg-[#FFF8E8] hover:text-[#10281B] dark:text-[#CBE0D6] dark:hover:bg-[#132920]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* TAB 1: 13 CATEGORIES GRID OR SELECTED CATEGORY GAMES LIST */}
          {activeTab === 'kategori' && !selectedCategory && (
            <section aria-label="13 Kategori Permainan Edukasi" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  Pilih 13 Kategori Permainan Edukasi (A–M)
                </h2>
                <p className="text-xs font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
                  Sentuh kartu warna-warni untuk memilih permainan seru!
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ARENA_CATEGORIES.map((cat) => {
                  const games = getArenaGamesByCategory(cat.id);
                  const playedCount = games.filter((g) => Boolean(progress.gameRecords[g.id])).length;
                  const hasTrophy = progress.unlockedTrophies.includes(cat.id);

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        playTapSound(muted);
                        setSelectedCategoryId(cat.id);
                        speakIndonesian(`Kategori ${cat.title}. Ayo pilih permainannya!`, {
                          muted,
                          mood: 'semangat',
                        });
                      }}
                      className={`group flex flex-col justify-between gap-3 rounded-3xl border-2 p-5 text-left shadow-xs transition-all hover:-translate-y-1 hover:shadow-md ${cat.pastelBg} ${cat.pastelBorder} ${cat.darkBg}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow-xs border border-white dark:bg-[#10211A]">
                          <span aria-hidden="true">{cat.emoji}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono-tabular text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
                            Kategori {cat.code} · {games.length} Game
                          </span>
                          {hasTrophy && (
                            <span className="mt-1 block text-xs font-extrabold text-[#D97706]">
                              🏆 Trofi Diraih
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                          {cat.title}
                        </h3>
                        <p className="text-xs font-medium text-[#3B5246] dark:text-[#CBE0D6] leading-relaxed">
                          {cat.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-3 text-xs font-extrabold dark:border-white/10">
                        <span className="text-[#4A5D54] dark:text-[#A2BCB0]">{cat.ageTag}</span>
                        <span style={{ color: cat.accentHex }}>
                          {playedCount}/{games.length} dimainkan →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* SELECTED CATEGORY SUB-GAMES */}
          {activeTab === 'kategori' && selectedCategory && (
            <section aria-label={`Daftar permainan ${selectedCategory.title}`} className="space-y-5">
              <div
                className={`rounded-3xl border-2 p-5 flex flex-wrap items-center justify-between gap-4 ${selectedCategory.pastelBg} ${selectedCategory.pastelBorder} ${selectedCategory.darkBg}`}
              >
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound(muted);
                      setSelectedCategoryId(null);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-extrabold text-[#10281B] shadow-xs hover:bg-[#FFF8E8] dark:bg-[#10211A] dark:text-[#EDF5F0]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Semua 13 Kategori
                  </button>
                  <div>
                    <p className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
                      Kategori {selectedCategory.code} · {selectedCategory.ageTag}
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                      {selectedCategory.emoji} {selectedCategory.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categoryGames.map((game) => {
                  const rec = progress.gameRecords[game.id];
                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => {
                        playTapSound(muted);
                        setActiveGameId(game.id);
                      }}
                      className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-1 hover:border-[#087C3B] hover:shadow-md dark:border-[#203D30] dark:bg-[#10211A]"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF8E8] text-3xl dark:bg-[#172C22]">
                            {game.emoji}
                          </span>
                          <div className="text-right">
                            <span className="block text-[11px] font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                              {game.mechanicLabel}
                            </span>
                            {rec && (
                              <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[#D97706]">
                                {'⭐'.repeat(rec.bestStars)} ({rec.bestScore}%)
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                          {game.title}
                        </h3>
                        <p className="text-xs font-medium text-[#4A5D54] dark:text-[#A2BCB0] leading-relaxed">
                          {game.objective}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#EEF3F0] pt-3 text-xs font-extrabold dark:border-[#203D30]">
                        <span className="text-[#4A5D54] dark:text-[#A2BCB0]">{game.recommendedAges}</span>
                        <span className="rounded-xl bg-[#087C3B] px-3.5 py-1.5 text-white">
                          Mainkan →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 2: KOLEKSI PERMAINAN (ALL GAMES SEARCH & FILTER) */}
          {activeTab === 'koleksi' && (
            <section aria-label="Koleksi Semua Permainan Edukasi" className="space-y-4">
              <div className="flex flex-col gap-3 rounded-3xl border border-[#DCE8DF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#203D30] dark:bg-[#10211A]">
                <div className="relative flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari permainan (contoh: balon, buah, rupiah, puzzle, labirin)..."
                    aria-label="Cari permainan di Koleksi Permainan"
                    className="w-full rounded-xl border border-[#DCE4DF] bg-[#FFFDF6] py-2.5 pl-10 pr-4 text-xs sm:text-sm font-semibold text-[#10281B] focus:border-[#087C3B] focus:outline-none dark:border-[#244536] dark:bg-[#132920] dark:text-white"
                  />
                </div>

                <select
                  aria-label="Filter kategori permainan"
                  value={filterCatId}
                  onChange={(e) => setFilterCatId(e.target.value as 'all' | ArenaCategoryId)}
                  className="rounded-xl border border-[#DCE4DF] bg-[#FFFDF6] px-3.5 py-2.5 text-xs font-extrabold text-[#10281B] dark:border-[#244536] dark:bg-[#132920] dark:text-white"
                >
                  <option value="all">Semua 13 Kategori ({ARENA_GAMES.length} Game)</option>
                  {ARENA_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}. {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCollectionGames.map((game) => {
                  const cat = getArenaCategoryById(game.categoryId);
                  const rec = progress.gameRecords[game.id];
                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => {
                        playTapSound(muted);
                        setActiveGameId(game.id);
                      }}
                      className="flex items-start gap-3.5 rounded-2xl border-2 border-[#DCE8DF] bg-white p-4 text-left transition-all hover:border-[#087C3B] hover:shadow-sm dark:border-[#203D30] dark:bg-[#10211A]"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF8E8] text-2xl dark:bg-[#162C22]">
                        {game.emoji}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-[11px] font-bold text-[#087C3B] dark:text-[#6EE7B7]">
                          {cat.title} · {game.mechanicLabel}
                        </p>
                        <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                          {game.title}
                        </p>
                        <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
                          {rec ? `Terbaik: ${rec.bestScore}% (${'⭐'.repeat(rec.bestStars)})` : game.recommendedAges}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 3: PRESTASIKU (BINTANG, MEDALI, LENCANA, TROFI) */}
          {activeTab === 'prestasiku' && (
            <section aria-label="Prestasiku di Arena Bermain" className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-5 text-center dark:border-[#5C4418] dark:bg-[#241C0F]">
                  <Star className="mx-auto h-10 w-10 fill-[#FFC51B] text-[#D97706]" aria-hidden="true" />
                  <p className="mt-2 font-display text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {progress.totalStars}
                  </p>
                  <p className="text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                    Total Bintang Terkumpul
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#A7F3D0] bg-[#ECFDF5] p-5 text-center dark:border-[#245C3E] dark:bg-[#0F241A]">
                  <Award className="mx-auto h-10 w-10 text-[#087C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
                  <p className="mt-2 font-display text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {progress.unlockedBadges.length} / {ARENA_BADGES.length}
                  </p>
                  <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                    Lencana Prestasi Terbuka
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#DDD6FE] bg-[#F5F3FF] p-5 text-center dark:border-[#432B6E] dark:bg-[#1C142B]">
                  <Trophy className="mx-auto h-10 w-10 text-[#7C3AED] dark:text-[#C4B5FD]" aria-hidden="true" />
                  <p className="mt-2 font-display text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {progress.unlockedTrophies.length} / 13
                  </p>
                  <p className="text-xs font-extrabold text-[#6D28D9] dark:text-[#C4B5FD]">
                    Trofi Kategori Juara
                  </p>
                </div>
              </div>

              {/* Badges Shelf */}
              <div className="rounded-3xl border border-[#DCE8DF] bg-white p-5 sm:p-6 space-y-4 dark:border-[#203D30] dark:bg-[#10211A]">
                <h2 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  Koleksi Lencana Petualangan
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {ARENA_BADGES.map((badge) => {
                    const unlocked = progress.unlockedBadges.includes(badge.id);
                    return (
                      <div
                        key={badge.id}
                        className={`rounded-2xl border-2 p-4 text-center space-y-1.5 ${
                          unlocked
                            ? 'border-[#FDE68A] bg-[#FFFBEB] dark:border-[#5C4418] dark:bg-[#241C0F]'
                            : 'border-dashed border-[#DCE4DF] bg-[#F8FAF9] opacity-60 dark:border-[#244536] dark:bg-[#0D1B14]'
                        }`}
                      >
                        <span className="text-3xl block" aria-hidden="true">
                          {unlocked ? badge.emoji : '🔒'}
                        </span>
                        <p className="font-display text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                          {badge.title}
                        </p>
                        <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
                          {badge.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category Trophies */}
              <div className="rounded-3xl border border-[#DCE8DF] bg-white p-5 sm:p-6 space-y-4 dark:border-[#203D30] dark:bg-[#10211A]">
                <h2 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  Lemari Trofi 13 Kategori
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                  {ARENA_CATEGORIES.map((cat) => {
                    const won = progress.unlockedTrophies.includes(cat.id);
                    return (
                      <div
                        key={cat.id}
                        className={`rounded-2xl border-2 p-3.5 text-center space-y-1 ${
                          won
                            ? 'border-[#86EFAC] bg-[#ECFDF5] dark:border-[#1E5734] dark:bg-[#0F241A]'
                            : 'border-dashed border-[#DCE4DF] bg-[#F8FAF9] opacity-65 dark:border-[#244536] dark:bg-[#0D1B14]'
                        }`}
                      >
                        <span className="text-3xl block">{won ? '🏆' : cat.emoji}</span>
                        <p className="font-display text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                          {cat.shortTitle}
                        </p>
                        <p className="text-[10px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
                          {won ? 'Trofi Diraih!' : 'Mainkan 2 game'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* TAB 4: PROFIL ANAK */}
          {activeTab === 'profil' && (
            <section
              aria-label="Profil Anak Arena Bermain"
              className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-6 space-y-5 dark:border-[#203D30] dark:bg-[#10211A]"
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FFF8E8] text-5xl border-2 border-[#FDE68A] dark:bg-[#172C22]">
                  {progress.profile.avatarEmoji}
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {progress.profile.name}
                  </h2>
                  <p className="text-sm font-bold text-[#087C3B] dark:text-[#6EE7B7]">
                    Kelompok {progress.profile.ageGroup} · {progress.totalStars} Bintang ·{' '}
                    {Object.keys(progress.gameRecords).length} Permainan Dicoba
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
                  Pilih Avatar Favoritmu:
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {['🦁', '🐰', '🐼', '🦋', '🦊', '🐯', '🐢', '🦉'].map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => {
                        playTapSound(muted);
                        persistProgress({
                          ...progress,
                          profile: { ...progress.profile, avatarEmoji: av },
                        });
                      }}
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-3xl transition-transform hover:scale-105 ${
                        progress.profile.avatarEmoji === av
                          ? 'border-[#087C3B] bg-[#ECFDF5] shadow-sm'
                          : 'border-[#DCE4DF] bg-[#FFFDF6] dark:border-[#244536] dark:bg-[#132920]'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#F0FDF4] p-4 text-xs font-semibold text-[#1F3A2C] dark:bg-[#132920] dark:text-[#DCECE4]">
                💡 Ingin mengubah nama panggilan anak, volume, atau batas waktu bermain harian? Buka tab{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('orang-tua')}
                  className="font-extrabold text-[#087C3B] underline dark:text-[#6EE7B7]"
                >
                  Orang Tua / Guru
                </button>{' '}
                yang dilindungi Gerbang Orang Tua.
              </div>
            </section>
          )}

          {/* TAB 5: ORANG TUA / GURU DASHBOARD */}
          {activeTab === 'orang-tua' && (
            <ArenaParentDashboard
              progress={progress}
              onUpdateProfile={(patch) =>
                persistProgress({
                  ...progress,
                  profile: { ...progress.profile, ...patch },
                })
              }
              onUpdateSettings={(patch) =>
                persistProgress({
                  ...progress,
                  settings: { ...progress.settings, ...patch },
                })
              }
              onResetProgress={() => {
                const fresh = createInitialArenaProgress();
                persistProgress(fresh);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
