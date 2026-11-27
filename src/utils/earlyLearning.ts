import {
  ALPHABET_ITEMS,
  COLOR_ITEMS,
  EARLY_BADGES,
  EARLY_STORIES,
  EARLY_TROPHIES,
  NUMBER_ITEMS,
  SHAPE_ITEMS,
  SYLLABLE_WORDS,
} from '../data/earlyLearningData';

export type EarlyLearningTopicId =
  | 'huruf'
  | 'angka'
  | 'membaca'
  | 'game'
  | 'kreativitas'
  | 'cerita';

export interface TopicStat {
  attempts: number;
  correct: number;
  wrong: number;
  completedActivities: number;
  lastPracticedAt?: string;
}

export interface EarlyActivityLog {
  id: string;
  topic: EarlyLearningTopicId;
  label: string;
  starsEarned: number;
  success: boolean;
  timestamp: string;
}

export interface SavedArtworkItem {
  id: string;
  title: string;
  kind: 'mewarnai' | 'gambar-bebas';
  dataUrl: string;
  createdAt: string;
}

export interface EarlyLearningProgress {
  childNickname: string;
  totalStars: number;
  masteredLetters: string[];
  tracedLetters: string[];
  masteredNumbers: number[];
  masteredSyllables: string[];
  masteredWords: string[];
  masteredColors: string[];
  masteredShapes: string[];
  completedStories: string[];
  savedArtworks: SavedArtworkItem[];
  topicStats: Record<EarlyLearningTopicId, TopicStat>;
  recentActivities: EarlyActivityLog[];
  unlockedBadges: string[];
  unlockedTrophies: string[];
  updatedAt: string;
}

export interface EarlyLearningEvent {
  topic: EarlyLearningTopicId;
  label: string;
  success: boolean;
  stars?: number;
  completedActivity?: boolean;
  masteredLetter?: string;
  tracedLetter?: string;
  masteredNumber?: number;
  masteredSyllable?: string;
  masteredWord?: string;
  masteredColor?: string;
  masteredShape?: string;
  completedStoryId?: string;
  savedArtwork?: SavedArtworkItem;
  timestamp?: string;
}

export interface SimpleMathProblem {
  id: string;
  operator: '+' | '-';
  left: number;
  right: number;
  answer: number;
  emoji: string;
  objectName: string;
  options: number[];
  promptText: string;
}

export interface ParentTopicReport {
  topic: EarlyLearningTopicId;
  title: string;
  completedActivities: number;
  attempts: number;
  correct: number;
  wrong: number;
  accuracyPercent: number;
  masteryPercent: number;
  status: 'dikuasai' | 'berkembang' | 'perlu-diulang' | 'belum-dicoba';
  recommendation: string;
}

export interface ParentDashboardSummary {
  totalStars: number;
  totalCompletedActivities: number;
  overallMasteryPercent: number;
  unlockedBadgeCount: number;
  unlockedTrophyCount: number;
  topicReports: ParentTopicReport[];
  masteredAreas: ParentTopicReport[];
  reviewNeededAreas: ParentTopicReport[];
}

export const EARLY_LEARNING_STORAGE_KEY = 'almahyra_early_learning_paud_v1';

export const TOPIC_LABELS: Record<EarlyLearningTopicId, string> = {
  huruf: 'Belajar Huruf (A–Z)',
  angka: 'Belajar Angka (1–20)',
  membaca: 'Belajar Membaca & Suku Kata',
  game: 'Game Edukasi',
  kreativitas: 'Mewarnai & Kreativitas',
  cerita: 'Cerita Anak Bergambar',
};

function createEmptyTopicStat(): TopicStat {
  return {
    attempts: 0,
    correct: 0,
    wrong: 0,
    completedActivities: 0,
  };
}

export function createDefaultEarlyLearningProgress(
  childNickname = 'Sahabat Cilik',
): EarlyLearningProgress {
  return {
    childNickname,
    totalStars: 0,
    masteredLetters: [],
    tracedLetters: [],
    masteredNumbers: [],
    masteredSyllables: [],
    masteredWords: [],
    masteredColors: [],
    masteredShapes: [],
    completedStories: [],
    savedArtworks: [],
    topicStats: {
      huruf: createEmptyTopicStat(),
      angka: createEmptyTopicStat(),
      membaca: createEmptyTopicStat(),
      game: createEmptyTopicStat(),
      kreativitas: createEmptyTopicStat(),
      cerita: createEmptyTopicStat(),
    },
    recentActivities: [],
    unlockedBadges: [],
    unlockedTrophies: [],
    updatedAt: new Date().toISOString(),
  };
}

function addUnique<T>(list: T[], item?: T): T[] {
  if (item === undefined || item === null) return list;
  return list.includes(item) ? list : [...list, item];
}

export function evaluateRewards(state: EarlyLearningProgress): {
  unlockedBadges: string[];
  unlockedTrophies: string[];
} {
  const badges = new Set<string>(state.unlockedBadges);

  const uniqueLetters = new Set([...state.masteredLetters, ...state.tracedLetters]);
  if (uniqueLetters.size >= 5) badges.add('badge-huruf-5');
  if (uniqueLetters.size >= 15) badges.add('badge-huruf-15');
  if (state.masteredNumbers.length >= 5) badges.add('badge-angka-5');
  if (state.masteredWords.length >= 3) badges.add('badge-baca-3');
  if (state.topicStats.game.completedActivities >= 3) badges.add('badge-game-3');
  if (state.savedArtworks.length >= 1) badges.add('badge-kreasi-1');
  if (state.masteredColors.length >= 4 && state.masteredShapes.length >= 3) {
    badges.add('badge-warna-bentuk');
  }
  if (state.completedStories.length >= 1) badges.add('badge-cerita-1');

  const trophies = new Set<string>(state.unlockedTrophies);
  for (const trophy of EARLY_TROPHIES) {
    if (state.totalStars >= trophy.minStars) {
      trophies.add(trophy.id);
    }
  }

  return {
    unlockedBadges: Array.from(badges).filter((id) =>
      EARLY_BADGES.some((b) => b.id === id),
    ),
    unlockedTrophies: Array.from(trophies),
  };
}

export function recordEarlyLearningEvent(
  state: EarlyLearningProgress,
  event: EarlyLearningEvent,
): {
  nextState: EarlyLearningProgress;
  newlyUnlockedBadges: string[];
  newlyUnlockedTrophies: string[];
} {
  const now = event.timestamp || new Date().toISOString();
  const prevTopic = state.topicStats[event.topic] ?? createEmptyTopicStat();
  const starsEarned = event.success ? Math.max(0, Math.min(10, event.stars ?? 1)) : 0;

  const nextTopicStat: TopicStat = {
    attempts: prevTopic.attempts + 1,
    correct: prevTopic.correct + (event.success ? 1 : 0),
    wrong: prevTopic.wrong + (event.success ? 0 : 1),
    completedActivities:
      prevTopic.completedActivities +
      (event.completedActivity ?? event.success ? 1 : 0),
    lastPracticedAt: now,
  };

  const nextArtworks = event.savedArtwork
    ? [
        event.savedArtwork,
        ...state.savedArtworks.filter((a) => a.id !== event.savedArtwork!.id),
      ].slice(0, 6)
    : state.savedArtworks;

  const logEntry: EarlyActivityLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    topic: event.topic,
    label: event.label,
    starsEarned,
    success: event.success,
    timestamp: now,
  };

  const draft: EarlyLearningProgress = {
    ...state,
    totalStars: state.totalStars + starsEarned,
    masteredLetters: addUnique(state.masteredLetters, event.masteredLetter),
    tracedLetters: addUnique(state.tracedLetters, event.tracedLetter),
    masteredNumbers: addUnique(state.masteredNumbers, event.masteredNumber),
    masteredSyllables: addUnique(state.masteredSyllables, event.masteredSyllable),
    masteredWords: addUnique(state.masteredWords, event.masteredWord),
    masteredColors: addUnique(state.masteredColors, event.masteredColor),
    masteredShapes: addUnique(state.masteredShapes, event.masteredShape),
    completedStories: addUnique(state.completedStories, event.completedStoryId),
    savedArtworks: nextArtworks,
    topicStats: {
      ...state.topicStats,
      [event.topic]: nextTopicStat,
    },
    recentActivities: [logEntry, ...state.recentActivities].slice(0, 24),
    updatedAt: now,
  };

  const rewards = evaluateRewards(draft);
  const newlyUnlockedBadges = rewards.unlockedBadges.filter(
    (id) => !state.unlockedBadges.includes(id),
  );
  const newlyUnlockedTrophies = rewards.unlockedTrophies.filter(
    (id) => !state.unlockedTrophies.includes(id),
  );

  return {
    nextState: {
      ...draft,
      unlockedBadges: rewards.unlockedBadges,
      unlockedTrophies: rewards.unlockedTrophies,
    },
    newlyUnlockedBadges,
    newlyUnlockedTrophies,
  };
}

export function computeParentDashboardSummary(
  state: EarlyLearningProgress,
): ParentDashboardSummary {
  const topics: EarlyLearningTopicId[] = [
    'huruf',
    'angka',
    'membaca',
    'game',
    'kreativitas',
    'cerita',
  ];

  const getMasteryPercent = (topic: EarlyLearningTopicId): number => {
    switch (topic) {
      case 'huruf': {
        const unique = new Set([...state.masteredLetters, ...state.tracedLetters]).size;
        return Math.min(100, Math.round((unique / ALPHABET_ITEMS.length) * 100));
      }
      case 'angka':
        return Math.min(100, Math.round((state.masteredNumbers.length / NUMBER_ITEMS.length) * 100));
      case 'membaca': {
        const wordRatio = state.masteredWords.length / Math.max(1, SYLLABLE_WORDS.length);
        const sylRatio = Math.min(1, state.masteredSyllables.length / 15);
        return Math.min(100, Math.round(((wordRatio + sylRatio) / 2) * 100));
      }
      case 'game':
        return Math.min(100, Math.round((state.topicStats.game.completedActivities / 10) * 100));
      case 'kreativitas': {
        const cRatio = state.masteredColors.length / COLOR_ITEMS.length;
        const sRatio = state.masteredShapes.length / SHAPE_ITEMS.length;
        const artBonus = Math.min(1, state.savedArtworks.length / 2);
        return Math.min(100, Math.round(((cRatio + sRatio + artBonus) / 3) * 100));
      }
      case 'cerita':
        return Math.min(
          100,
          Math.round((state.completedStories.length / EARLY_STORIES.length) * 100),
        );
    }
  };

  const topicReports: ParentTopicReport[] = topics.map((topic) => {
    const stat = state.topicStats[topic] ?? createEmptyTopicStat();
    const accuracyPercent =
      stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
    const masteryPercent = getMasteryPercent(topic);

    let status: ParentTopicReport['status'] = 'belum-dicoba';
    let recommendation = `Yuk mulai eksplorasi ${TOPIC_LABELS[topic]} bersama anak selama 5 menit.`;

    if (stat.attempts === 0 && masteryPercent === 0) {
      status = 'belum-dicoba';
    } else if (stat.wrong >= 2 && accuracyPercent < 70) {
      status = 'perlu-diulang';
      recommendation = `Anak beberapa kali keliru di ${TOPIC_LABELS[topic]}. Dampingi dengan latihan ulang pelan-pelan dan gunakan fitur suara Guru Virtual.`;
    } else if (masteryPercent >= 40 || (stat.completedActivities >= 3 && accuracyPercent >= 75)) {
      status = 'dikuasai';
      recommendation = `Perkembangan sangat baik! Lanjutkan ke materi lanjutan atau beri pujian atas bintang yang diraih.`;
    } else {
      status = 'berkembang';
      recommendation = `Sudah mulai mengenal materi ini. Ulangi rutin 2–3 kali seminggu agar semakin lancar.`;
    }

    return {
      topic,
      title: TOPIC_LABELS[topic],
      completedActivities: stat.completedActivities,
      attempts: stat.attempts,
      correct: stat.correct,
      wrong: stat.wrong,
      accuracyPercent,
      masteryPercent,
      status,
      recommendation,
    };
  });

  const totalCompletedActivities = topicReports.reduce(
    (sum, item) => sum + item.completedActivities,
    0,
  );
  const overallMasteryPercent = Math.round(
    topicReports.reduce((sum, item) => sum + item.masteryPercent, 0) / topicReports.length,
  );

  const masteredAreas = topicReports.filter((r) => r.status === 'dikuasai');
  const reviewNeededAreas = topicReports
    .filter((r) => r.status === 'perlu-diulang' || r.status === 'belum-dicoba')
    .sort((a, b) => (a.status === 'perlu-diulang' ? -1 : 1) - (b.status === 'perlu-diulang' ? -1 : 1));

  return {
    totalStars: state.totalStars,
    totalCompletedActivities,
    overallMasteryPercent,
    unlockedBadgeCount: state.unlockedBadges.length,
    unlockedTrophyCount: state.unlockedTrophies.length,
    topicReports,
    masteredAreas,
    reviewNeededAreas,
  };
}

export function generateSimpleMathProblem(seedIndex: number): SimpleMathProblem {
  const presets: Array<{
    operator: '+' | '-';
    left: number;
    right: number;
    emoji: string;
    objectName: string;
  }> = [
    { operator: '+', left: 1, right: 2, emoji: '🍎', objectName: 'apel' },
    { operator: '+', left: 2, right: 2, emoji: '⭐', objectName: 'bintang' },
    { operator: '-', left: 4, right: 1, emoji: '🎈', objectName: 'balon' },
    { operator: '+', left: 3, right: 2, emoji: '🐟', objectName: 'ikan' },
    { operator: '-', left: 5, right: 2, emoji: '🌻', objectName: 'bunga' },
    { operator: '+', left: 4, right: 3, emoji: '🍊', objectName: 'jeruk' },
    { operator: '-', left: 6, right: 2, emoji: '🦋', objectName: 'kupu-kupu' },
    { operator: '+', left: 5, right: 4, emoji: '🍓', objectName: 'stroberi' },
    { operator: '-', left: 7, right: 3, emoji: '⚽', objectName: 'bola' },
    { operator: '+', left: 3, right: 3, emoji: '🍌', objectName: 'pisang' },
  ];

  const picked = presets[Math.abs(seedIndex) % presets.length];
  const answer =
    picked.operator === '+' ? picked.left + picked.right : picked.left - picked.right;

  const optionSet = new Set<number>([answer]);
  const deltas = [1, -1, 2, -2, 3];
  for (const d of deltas) {
    if (optionSet.size >= 4) break;
    const candidate = answer + d;
    if (candidate >= 0 && candidate <= 15) {
      optionSet.add(candidate);
    }
  }
  const options = Array.from(optionSet).sort((a, b) => a - b);

  const verb = picked.operator === '+' ? 'ditambah' : 'dikurangi';
  const promptText = `Berapa hasil ${picked.left} ${picked.objectName} ${verb} ${picked.right} ${picked.objectName}?`;

  return {
    id: `math-${seedIndex}-${picked.left}-${picked.operator}-${picked.right}`,
    operator: picked.operator,
    left: picked.left,
    right: picked.right,
    answer,
    emoji: picked.emoji,
    objectName: picked.objectName,
    options,
    promptText,
  };
}

export function blendSyllablesToWord(
  firstSyllable: string,
  secondSyllable: string,
): {
  combined: string;
  matchedChallenge: (typeof SYLLABLE_WORDS)[number] | null;
} {
  const cleanFirst = firstSyllable.trim().toLowerCase();
  const cleanSecond = secondSyllable.trim().toLowerCase();
  const combined = `${cleanFirst}${cleanSecond}`;
  const matchedChallenge =
    SYLLABLE_WORDS.find(
      (w) =>
        w.word === combined ||
        (w.parts[0] === cleanFirst && w.parts[1] === cleanSecond),
    ) ?? null;

  return { combined, matchedChallenge };
}

export function createShuffledPuzzleOrder(seed = 1): number[] {
  const validShuffles: number[][] = [
    [1, 0, 3, 2],
    [2, 3, 0, 1],
    [1, 3, 0, 2],
    [3, 1, 2, 0],
    [2, 0, 3, 1],
  ];
  return [...validShuffles[Math.abs(seed) % validShuffles.length]];
}

export function swapPuzzleTiles(order: number[], idxA: number, idxB: number): number[] {
  if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= order.length || idxB >= order.length) {
    return order;
  }
  const next = [...order];
  const temp = next[idxA];
  next[idxA] = next[idxB];
  next[idxB] = temp;
  return next;
}

export function isPuzzleSolved(order: number[]): boolean {
  return order.length === 4 && order.every((tile, index) => tile === index);
}

export function loadEarlyLearningProgress(): EarlyLearningProgress {
  const fallback = createDefaultEarlyLearningProgress();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(EARLY_LEARNING_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<EarlyLearningProgress>;
    return {
      ...fallback,
      ...parsed,
      childNickname:
        typeof parsed.childNickname === 'string' && parsed.childNickname.trim()
          ? parsed.childNickname.trim().slice(0, 32)
          : fallback.childNickname,
      topicStats: {
        huruf: { ...fallback.topicStats.huruf, ...(parsed.topicStats?.huruf ?? {}) },
        angka: { ...fallback.topicStats.angka, ...(parsed.topicStats?.angka ?? {}) },
        membaca: { ...fallback.topicStats.membaca, ...(parsed.topicStats?.membaca ?? {}) },
        game: { ...fallback.topicStats.game, ...(parsed.topicStats?.game ?? {}) },
        kreativitas: {
          ...fallback.topicStats.kreativitas,
          ...(parsed.topicStats?.kreativitas ?? {}),
        },
        cerita: { ...fallback.topicStats.cerita, ...(parsed.topicStats?.cerita ?? {}) },
      },
      masteredLetters: Array.isArray(parsed.masteredLetters) ? parsed.masteredLetters : [],
      tracedLetters: Array.isArray(parsed.tracedLetters) ? parsed.tracedLetters : [],
      masteredNumbers: Array.isArray(parsed.masteredNumbers) ? parsed.masteredNumbers : [],
      masteredSyllables: Array.isArray(parsed.masteredSyllables) ? parsed.masteredSyllables : [],
      masteredWords: Array.isArray(parsed.masteredWords) ? parsed.masteredWords : [],
      masteredColors: Array.isArray(parsed.masteredColors) ? parsed.masteredColors : [],
      masteredShapes: Array.isArray(parsed.masteredShapes) ? parsed.masteredShapes : [],
      completedStories: Array.isArray(parsed.completedStories) ? parsed.completedStories : [],
      savedArtworks: Array.isArray(parsed.savedArtworks) ? parsed.savedArtworks.slice(0, 6) : [],
      recentActivities: Array.isArray(parsed.recentActivities)
        ? parsed.recentActivities.slice(0, 24)
        : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      unlockedTrophies: Array.isArray(parsed.unlockedTrophies) ? parsed.unlockedTrophies : [],
    };
  } catch {
    return fallback;
  }
}

export function saveEarlyLearningProgress(state: EarlyLearningProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(EARLY_LEARNING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function resetEarlyLearningProgress(childNickname = 'Sahabat Cilik'): EarlyLearningProgress {
  const fresh = createDefaultEarlyLearningProgress(childNickname);
  saveEarlyLearningProgress(fresh);
  return fresh;
}
