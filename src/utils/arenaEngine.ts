// Pure, unit-testable engine for Arena Bermain Rumah Baca Almahyra:
// - Progress persistence (localStorage), stars, medals, badges, trophies & play history
// - 3-level difficulty scaling (Mudah/PAUD, Sedang/TK A, Sulit/TK B)
// - Parent & Teacher Dashboard analytics + Parent Gate math challenge
// - Digital Library integration: book-to-game recommendations & post-reading activities

import {
  ARENA_CATEGORIES,
  ARENA_GAMES,
  type ArenaCategoryId,
  type ArenaGameDef,
} from '../data/arenaGamesRegistry';
import type { Book } from '../types/almahyra';

export type ArenaDifficulty = 'mudah' | 'sedang' | 'sulit';
export type ChildAgeGroup = 'PAUD' | 'TK A' | 'TK B';
export type ArenaMedal = 'perunggu' | 'perak' | 'emas';

export interface ArenaGameRecord {
  gameId: string;
  categoryId: ArenaCategoryId;
  bestScore: number;
  bestStars: number;
  playsCount: number;
  completedLevels: ArenaDifficulty[];
  lastPlayedAt: string;
}

export interface ArenaHistoryEntry {
  id: string;
  gameId: string;
  gameTitle: string;
  categoryId: ArenaCategoryId;
  difficulty: ArenaDifficulty;
  score: number;
  maxScore: number;
  starsEarned: number;
  medal: ArenaMedal;
  playedAt: string;
}

export interface ArenaChildProfile {
  name: string;
  ageGroup: ChildAgeGroup;
  avatarEmoji: string;
}

export interface ArenaParentSettings {
  dailyPlayLimitMinutes: number;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  volume: number;
}

export interface ArenaProgressState {
  profile: ArenaChildProfile;
  settings: ArenaParentSettings;
  totalStars: number;
  totalScore: number;
  gameRecords: Record<string, ArenaGameRecord>;
  unlockedBadges: string[];
  unlockedTrophies: ArenaCategoryId[];
  history: ArenaHistoryEntry[];
  todayPlayMinutes: number;
  lastActiveDate: string;
}

export interface ArenaBadgeDef {
  id: string;
  title: string;
  emoji: string;
  description: string;
}

export const ARENA_BADGES: ArenaBadgeDef[] = [
  { id: 'langkah-pertama', title: 'Langkah Pertama', emoji: '🌱', description: 'Menyelesaikan permainan pertamamu di Arena Bermain.' },
  { id: 'bintang-10', title: 'Bintang Ceria', emoji: '⭐', description: 'Mengumpulkan minimal 10 bintang permainan.' },
  { id: 'bintang-30', title: 'Bintang Gemilang', emoji: '🌟', description: 'Mengumpulkan minimal 30 bintang permainan.' },
  { id: 'penjelajah-3', title: 'Penjelajah Cilik', emoji: '🧭', description: 'Mencoba permainan di 3 kategori berbeda.' },
  { id: 'penjelajah-7', title: 'Petualang Hebat', emoji: '🚀', description: 'Mencoba permainan di 7 kategori berbeda.' },
  { id: 'juara-emas', title: 'Peraih Medali Emas', emoji: '🥇', description: 'Meraih skor sempurna dengan Medali Emas.' },
  { id: 'jagoan-menulis', title: 'Tangan Terampil', emoji: '✍️', description: 'Menyelesaikan latihan di kategori Belajar Menulis.' },
  { id: 'sahabat-sehat', title: 'Sahabat Buah & Sayur', emoji: '🥗', description: 'Bermain dan belajar di kategori Buah & Sayur.' },
  { id: 'kasir-cilik', title: 'Kasir Cilik Pintar', emoji: '🪙', description: 'Menyelesaikan permainan di kategori Uang Rupiah.' },
  { id: 'cinta-budaya', title: 'Duta Budaya Cilik', emoji: '🏮', description: 'Menjelajahi permainan di kategori Budaya Indonesia.' },
];

export const ARENA_STORAGE_KEY = 'almahyra_arena_progress_v1';

export const DIFFICULTY_META: Record<
  ArenaDifficulty,
  {
    label: string;
    groupLabel: ChildAgeGroup;
    badgeText: string;
    numberMax: number;
    roundsCount: number;
    pairCount: number;
    puzzleGrid: number; // 2 = 2x2, 3 = 3x3
    memoryPairs: number;
  }
> = {
  mudah: {
    label: 'Mudah',
    groupLabel: 'PAUD',
    badgeText: 'Level 1 · Mudah (PAUD)',
    numberMax: 5,
    roundsCount: 4,
    pairCount: 3,
    puzzleGrid: 2,
    memoryPairs: 3,
  },
  sedang: {
    label: 'Sedang',
    groupLabel: 'TK A',
    badgeText: 'Level 2 · Sedang (TK A)',
    numberMax: 10,
    roundsCount: 5,
    pairCount: 4,
    puzzleGrid: 2,
    memoryPairs: 4,
  },
  sulit: {
    label: 'Sulit',
    groupLabel: 'TK B',
    badgeText: 'Level 3 · Sulit (TK B)',
    numberMax: 20,
    roundsCount: 6,
    pairCount: 5,
    puzzleGrid: 3,
    memoryPairs: 6,
  },
};

export function ageGroupToDefaultDifficulty(group: ChildAgeGroup): ArenaDifficulty {
  if (group === 'PAUD') return 'mudah';
  if (group === 'TK A') return 'sedang';
  return 'sulit';
}

export function getTodayIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createInitialArenaProgress(): ArenaProgressState {
  return {
    profile: {
      name: 'Adik Hebat',
      ageGroup: 'TK A',
      avatarEmoji: '🦁',
    },
    settings: {
      dailyPlayLimitMinutes: 30,
      soundEnabled: true,
      bgmEnabled: false,
      volume: 0.85,
    },
    totalStars: 0,
    totalScore: 0,
    gameRecords: {},
    unlockedBadges: [],
    unlockedTrophies: [],
    history: [],
    todayPlayMinutes: 0,
    lastActiveDate: getTodayIsoDate(),
  };
}

export function loadArenaProgress(): ArenaProgressState {
  const base = createInitialArenaProgress();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(ARENA_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ArenaProgressState>;
    const today = getTodayIsoDate();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      gameRecords: parsed.gameRecords && typeof parsed.gameRecords === 'object' ? parsed.gameRecords : {},
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      unlockedTrophies: Array.isArray(parsed.unlockedTrophies) ? parsed.unlockedTrophies : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      todayPlayMinutes: parsed.lastActiveDate === today ? Number(parsed.todayPlayMinutes ?? 0) : 0,
      lastActiveDate: today,
    };
  } catch {
    return base;
  }
}

export function saveArenaProgress(state: ArenaProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ARENA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeArenaScoreOutcome(score: number, maxScore: number): {
  percent: number;
  starsEarned: number;
  medal: ArenaMedal;
  feedbackText: string;
} {
  const safeMax = Math.max(1, maxScore);
  const clamped = Math.max(0, Math.min(safeMax, score));
  const percent = Math.round((clamped / safeMax) * 100);

  if (percent >= 85) {
    return {
      percent,
      starsEarned: 3,
      medal: 'emas',
      feedbackText: 'Hebat sekali! Kamu berhasil meraih Medali Emas!',
    };
  }
  if (percent >= 60) {
    return {
      percent,
      starsEarned: 2,
      medal: 'perak',
      feedbackText: 'Pintar! Kamu berhasil menyelesaikan permainan dengan baik!',
    };
  }
  return {
    percent,
    starsEarned: 1,
    medal: 'perunggu',
    feedbackText: 'Terus semangat! Kamu sudah hebat mencoba dan belajar hari ini!',
  };
}

export const POSITIVE_PRAISE_PHRASES = [
  'Hebat sekali!',
  'Kamu berhasil!',
  'Pintar!',
  'Wah, luar biasa!',
  'Kamu juara cilik!',
];

export const POSITIVE_RETRY_PHRASES = [
  'Ayo coba lagi!',
  'Terus semangat!',
  'Hampir tepat, yuk coba sekali lagi!',
];

export function recordArenaGameResult(
  current: ArenaProgressState,
  input: {
    gameId: string;
    categoryId: ArenaCategoryId;
    gameTitle: string;
    difficulty: ArenaDifficulty;
    score: number;
    maxScore: number;
    playedMinutes?: number;
  },
): {
  nextState: ArenaProgressState;
  starsEarned: number;
  medal: ArenaMedal;
  percent: number;
  feedbackText: string;
  newlyUnlockedBadges: ArenaBadgeDef[];
  newlyUnlockedTrophy: ArenaCategoryId | null;
} {
  const outcome = computeArenaScoreOutcome(input.score, input.maxScore);
  const nowIso = new Date().toISOString();
  const today = getTodayIsoDate();

  const prevRecord = current.gameRecords[input.gameId];
  const completedLevels = Array.from(
    new Set<ArenaDifficulty>([...(prevRecord?.completedLevels ?? []), input.difficulty]),
  );

  const nextRecord: ArenaGameRecord = {
    gameId: input.gameId,
    categoryId: input.categoryId,
    bestScore: Math.max(prevRecord?.bestScore ?? 0, outcome.percent),
    bestStars: Math.max(prevRecord?.bestStars ?? 0, outcome.starsEarned),
    playsCount: (prevRecord?.playsCount ?? 0) + 1,
    completedLevels,
    lastPlayedAt: nowIso,
  };

  const nextGameRecords: Record<string, ArenaGameRecord> = {
    ...current.gameRecords,
    [input.gameId]: nextRecord,
  };

  const nextTotalStars = current.totalStars + outcome.starsEarned;
  const nextTotalScore = current.totalScore + outcome.percent;

  const historyEntry: ArenaHistoryEntry = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    gameId: input.gameId,
    gameTitle: input.gameTitle,
    categoryId: input.categoryId,
    difficulty: input.difficulty,
    score: input.score,
    maxScore: input.maxScore,
    starsEarned: outcome.starsEarned,
    medal: outcome.medal,
    playedAt: nowIso,
  };

  const nextHistory = [historyEntry, ...current.history].slice(0, 60);

  // Check badges
  const playedCategories = new Set(Object.values(nextGameRecords).map((r) => r.categoryId));
  const candidateBadges = new Set(current.unlockedBadges);
  candidateBadges.add('langkah-pertama');
  if (nextTotalStars >= 10) candidateBadges.add('bintang-10');
  if (nextTotalStars >= 30) candidateBadges.add('bintang-30');
  if (playedCategories.size >= 3) candidateBadges.add('penjelajah-3');
  if (playedCategories.size >= 7) candidateBadges.add('penjelajah-7');
  if (outcome.medal === 'emas') candidateBadges.add('juara-emas');
  if (playedCategories.has('menulis')) candidateBadges.add('jagoan-menulis');
  if (playedCategories.has('buah-sayur')) candidateBadges.add('sahabat-sehat');
  if (playedCategories.has('rupiah')) candidateBadges.add('kasir-cilik');
  if (playedCategories.has('budaya')) candidateBadges.add('cinta-budaya');

  const newlyUnlockedBadges = ARENA_BADGES.filter(
    (b) => candidateBadges.has(b.id) && !current.unlockedBadges.includes(b.id),
  );

  // Check category trophy: unlocked when >= 2 games in that category played (or all games if category has < 2)
  const gamesInCat = ARENA_GAMES.filter((g) => g.categoryId === input.categoryId);
  const playedInCat = gamesInCat.filter((g) => Boolean(nextGameRecords[g.id])).length;
  const trophyThreshold = Math.min(2, gamesInCat.length);
  const nextTrophies = new Set<ArenaCategoryId>(current.unlockedTrophies);
  let newlyUnlockedTrophy: ArenaCategoryId | null = null;
  if (playedInCat >= trophyThreshold && !nextTrophies.has(input.categoryId)) {
    nextTrophies.add(input.categoryId);
    newlyUnlockedTrophy = input.categoryId;
  }

  const nextState: ArenaProgressState = {
    ...current,
    totalStars: nextTotalStars,
    totalScore: nextTotalScore,
    gameRecords: nextGameRecords,
    unlockedBadges: Array.from(candidateBadges),
    unlockedTrophies: Array.from(nextTrophies),
    history: nextHistory,
    todayPlayMinutes:
      (current.lastActiveDate === today ? current.todayPlayMinutes : 0) +
      Math.max(1, input.playedMinutes ?? 2),
    lastActiveDate: today,
  };

  return {
    nextState,
    starsEarned: outcome.starsEarned,
    medal: outcome.medal,
    percent: outcome.percent,
    feedbackText: outcome.feedbackText,
    newlyUnlockedBadges,
    newlyUnlockedTrophy,
  };
}

export interface ArenaCategoryProgressItem {
  categoryId: ArenaCategoryId;
  title: string;
  emoji: string;
  totalGames: number;
  playedGames: number;
  averageBestScore: number;
  totalStarsInCategory: number;
  completionPercent: number;
  hasTrophy: boolean;
}

export function getArenaCategoryStats(state: ArenaProgressState): ArenaCategoryProgressItem[] {
  return ARENA_CATEGORIES.map((cat) => {
    const games = ARENA_GAMES.filter((g) => g.categoryId === cat.id);
    const records = games
      .map((g) => state.gameRecords[g.id])
      .filter((r): r is ArenaGameRecord => Boolean(r));
    const playedGames = records.length;
    const totalStarsInCategory = records.reduce((sum, r) => sum + r.bestStars, 0);
    const averageBestScore =
      playedGames > 0
        ? Math.round(records.reduce((sum, r) => sum + r.bestScore, 0) / playedGames)
        : 0;
    const completionPercent =
      games.length > 0 ? Math.round((playedGames / games.length) * 100) : 0;

    return {
      categoryId: cat.id,
      title: cat.title,
      emoji: cat.emoji,
      totalGames: games.length,
      playedGames,
      averageBestScore,
      totalStarsInCategory,
      completionPercent,
      hasTrophy: state.unlockedTrophies.includes(cat.id),
    };
  });
}

export function getArenaParentInsights(state: ArenaProgressState): {
  totalGamesPlayed: number;
  uniqueGamesPlayed: number;
  totalStars: number;
  goldMedals: number;
  silverMedals: number;
  bronzeMedals: number;
  masteredCategories: ArenaCategoryProgressItem[];
  needsPracticeCategories: ArenaCategoryProgressItem[];
  categoryStats: ArenaCategoryProgressItem[];
} {
  const categoryStats = getArenaCategoryStats(state);
  const totalGamesPlayed = Object.values(state.gameRecords).reduce(
    (sum, r) => sum + r.playsCount,
    0,
  );
  const uniqueGamesPlayed = Object.keys(state.gameRecords).length;
  const goldMedals = state.history.filter((h) => h.medal === 'emas').length;
  const silverMedals = state.history.filter((h) => h.medal === 'perak').length;
  const bronzeMedals = state.history.filter((h) => h.medal === 'perunggu').length;

  const masteredCategories = categoryStats.filter(
    (c) => c.playedGames > 0 && c.averageBestScore >= 75,
  );
  const needsPracticeCategories = categoryStats.filter(
    (c) => c.playedGames === 0 || c.averageBestScore < 75,
  );

  return {
    totalGamesPlayed,
    uniqueGamesPlayed,
    totalStars: state.totalStars,
    goldMedals,
    silverMedals,
    bronzeMedals,
    masteredCategories,
    needsPracticeCategories,
    categoryStats,
  };
}

// ==================== PARENT GATE (GERBANG ORANG TUA) ====================
export interface ParentGateChallenge {
  question: string;
  answer: number;
}

export function generateParentGateChallenge(seed = Date.now()): ParentGateChallenge {
  const a = 3 + (Math.abs(seed) % 6); // 3..8
  const b = 2 + (Math.abs(Math.floor(seed / 7)) % 5); // 2..6
  return {
    question: `Berapa hasil ${a} + ${b} ?`,
    answer: a + b,
  };
}

export function verifyParentGateAnswer(
  challenge: ParentGateChallenge,
  rawInput: string,
): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return false;
  return Number(trimmed) === challenge.answer;
}

// ==================== DIGITAL LIBRARY INTEGRATION ====================
export function recommendArenaGamesForBook(book: Book): ArenaGameDef[] {
  const haystack = `${book.judul} ${book.kategori} ${book.zona} ${book.subtema ?? ''} ${book.deskripsi}`.toLowerCase();
  const preferredCategories: ArenaCategoryId[] = [];

  if (/hewan|kancil|kelinci|burung|kucing|ikan|hutan|satwa|fabel/.test(haystack)) {
    preferredCategories.push('hewan', 'kognitif');
  }
  if (/buah|sayur|kebun|tanam|bumi|alam|pohon|sampah|lingkungan/.test(haystack)) {
    preferredCategories.push('buah-sayur', 'hewan');
  }
  if (/budaya|nusantara|desa|tarian|adat|batik|wayang|indonesia/.test(haystack)) {
    preferredCategories.push('budaya', 'profesi');
  }
  if (/angka|hitung|matematika|uang|pasar|belanja|toko/.test(haystack)) {
    preferredCategories.push('numerasi', 'rupiah');
  }
  if (/warna|lukis|gambar|kreatif|seni|musik/.test(haystack)) {
    preferredCategories.push('warna', 'bentuk-ukuran');
  }
  if (/profesi|dokter|petani|guru|polisi|nelayan|cita/.test(haystack)) {
    preferredCategories.push('profesi', 'benda');
  }
  if (/inggris|english/.test(haystack)) {
    preferredCategories.push('inggris');
  }

  // Always include literacy & cognitive fallbacks
  preferredCategories.push('literasi', 'kognitif', 'menulis');

  const uniqueCats = Array.from(new Set(preferredCategories));
  const picked: ArenaGameDef[] = [];
  for (const catId of uniqueCats) {
    const match = ARENA_GAMES.find((g) => g.categoryId === catId && !picked.some((p) => p.id === g.id));
    if (match) picked.push(match);
    if (picked.length >= 3) break;
  }
  return picked;
}

export interface BookCharacterQuizItem {
  question: string;
  options: Array<{ label: string; emoji: string }>;
  correctIndex: number;
  explanation: string;
}

export interface BookStoryOrderStep {
  id: string;
  orderIndex: number;
  label: string;
  emoji: string;
  snippet: string;
}

export interface BookPictureMatchPair {
  id: string;
  emoji: string;
  sceneTitle: string;
  storyText: string;
}

export interface BookPostReadingActivities {
  characterQuiz: BookCharacterQuizItem;
  storyOrderSteps: BookStoryOrderStep[];
  pictureMatchPairs: BookPictureMatchPair[];
}

export function buildBookPostReadingActivities(book: Book): BookPostReadingActivities {
  const pages = book.isiBacaan && book.isiBacaan.length > 0 ? book.isiBacaan : [];
  const firstPage = pages[0];
  const midPage = pages[Math.floor(pages.length / 2)] ?? firstPage;
  const lastPage = pages[pages.length - 1] ?? firstPage;

  // 1. Tebak Tokoh & Tema Cerita
  const cleanTitleWords = book.judul
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);
  const heroHint = cleanTitleWords[0] || 'Sahabat Almahyra';

  const characterQuiz: BookCharacterQuizItem = {
    question: `Dalam buku "${book.judul}", apa inti petualangan atau pesan baik yang dipelajari tokoh cerita?`,
    options: [
      {
        label: lastPage?.pesanMoral || `Belajar hal baik di zona ${book.zona}`,
        emoji: '🌟',
      },
      {
        label: 'Melupakan teman dan tidak mau berbagi cerita',
        emoji: '☁️',
      },
      {
        label: 'Membiarkan buku berantakan di lantai',
        emoji: '📦',
      },
    ],
    correctIndex: 0,
    explanation: `Benar! Cerita "${book.judul}" mengajarkan pesan baik: ${lastPage?.pesanMoral || book.deskripsi}`,
  };

  // 2. Susun Urutan Cerita (3 langkah dari isi halaman buku)
  const stepEmojis = ['🌅', '🧭', '🎉'];
  const firstText = firstPage?.isi ?? '';
  const midText = midPage?.isi ?? '';
  const lastText = lastPage?.pesanMoral || lastPage?.isi || '';

  const rawSteps: BookStoryOrderStep[] = [
    {
      id: `${book.id}-ord-0`,
      orderIndex: 0,
      label: 'Awal Cerita',
      emoji: stepEmojis[0],
      snippet: firstPage
        ? `${firstPage.judulBab}: ${firstText.slice(0, 88)}${firstText.length > 88 ? '...' : ''}`
        : `Petualangan ${heroHint} dimulai di ${book.zona}.`,
    },
    {
      id: `${book.id}-ord-1`,
      orderIndex: 1,
      label: 'Tengah Cerita',
      emoji: stepEmojis[1],
      snippet:
        midPage && midPage !== firstPage
          ? `${midPage.judulBab}: ${midText.slice(0, 88)}${midText.length > 88 ? '...' : ''}`
          : `Tokoh cerita menghadapi tantangan seru seputar ${book.kategori}.`,
    },
    {
      id: `${book.id}-ord-2`,
      orderIndex: 2,
      label: 'Akhir & Pesan Moral',
      emoji: stepEmojis[2],
      snippet: lastPage
        ? `${lastPage.judulBab}: ${lastText.slice(0, 88)}${lastText.length > 88 ? '...' : ''}`
        : `Cerita berakhir gembira dengan pelajaran berharga untuk keluarga.`,
    },
  ];

  // 3. Cocokkan Gambar & Isi Cerita (3 pasang)
  const pictureMatchPairs: BookPictureMatchPair[] = [
    {
      id: `${book.id}-pair-1`,
      emoji: '📖',
      sceneTitle: 'Judul & Dunia Buku',
      storyText: book.judul,
    },
    {
      id: `${book.id}-pair-2`,
      emoji: '🗺️',
      sceneTitle: 'Zona Petualangan',
      storyText: book.zona || book.kategori,
    },
    {
      id: `${book.id}-pair-3`,
      emoji: '💛',
      sceneTitle: 'Pesan Baik Cerita',
      storyText: (lastPage?.pesanMoral || `Semangat belajar ${book.kategori}`).slice(0, 72),
    },
  ];

  return {
    characterQuiz,
    storyOrderSteps: rawSteps,
    pictureMatchPairs,
  };
}
