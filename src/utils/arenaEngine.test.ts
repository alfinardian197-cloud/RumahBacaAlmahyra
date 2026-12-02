import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARENA_ANIMALS,
  ARENA_COLORS,
  ARENA_CULTURE_ITEMS,
  ARENA_ENGLISH_ITEMS,
  ARENA_EVERYDAY_OBJECTS,
  ARENA_FRUITS,
  ARENA_PROFESSIONS,
  ARENA_RUPIAH_NOTES,
  ARENA_SHAPES,
  ARENA_TOY_SHOP_ITEMS,
  ARENA_VEGETABLES,
} from '../data/arenaCatalogData';
import { ARENA_CATEGORIES, ARENA_GAMES } from '../data/arenaGamesRegistry';
import { DEFAULT_DB } from '../data/defaultDb';
import {
  ageGroupToDefaultDifficulty,
  buildBookPostReadingActivities,
  computeArenaScoreOutcome,
  createInitialArenaProgress,
  DIFFICULTY_META,
  generateParentGateChallenge,
  getArenaCategoryStats,
  getArenaParentInsights,
  recommendArenaGamesForBook,
  recordArenaGameResult,
  verifyParentGateAnswer,
} from './arenaEngine';

test('all 13 educational game categories (A–M) exist and have playable games', () => {
  assert.equal(ARENA_CATEGORIES.length, 13);
  const codes = ARENA_CATEGORIES.map((c) => c.code);
  assert.deepEqual(codes, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M']);

  for (const cat of ARENA_CATEGORIES) {
    const games = ARENA_GAMES.filter((g) => g.categoryId === cat.id);
    assert.ok(games.length >= 3, `Category ${cat.id} should have at least 3 playable games`);
  }
});

test('buah & sayur dataset meets minimum 20 fruits and 20 vegetables requirement', () => {
  assert.ok(ARENA_FRUITS.length >= 20, `Expected >=20 fruits, got ${ARENA_FRUITS.length}`);
  assert.ok(ARENA_VEGETABLES.length >= 20, `Expected >=20 vegetables, got ${ARENA_VEGETABLES.length}`);
  const uniqueFruitNames = new Set(ARENA_FRUITS.map((f) => f.name));
  const uniqueVegNames = new Set(ARENA_VEGETABLES.map((v) => v.name));
  assert.equal(uniqueFruitNames.size, ARENA_FRUITS.length);
  assert.equal(uniqueVegNames.size, ARENA_VEGETABLES.length);
});

test('all 13 requested professions and rich domain datasets are complete', () => {
  assert.equal(ARENA_PROFESSIONS.length, 13);
  const requiredNames = [
    'Guru',
    'Dokter',
    'Polisi',
    'Pemadam Kebakaran',
    'Petani',
    'Nelayan',
    'Pilot',
    'Koki',
    'Pedagang',
    'Penjahit',
    'Tentara',
    'Masinis',
    'Dokter Hewan',
  ];
  const profNames = new Set(ARENA_PROFESSIONS.map((p) => p.name));
  for (const req of requiredNames) {
    assert.ok(profNames.has(req), `Missing profession: ${req}`);
  }
  assert.ok(ARENA_ANIMALS.length >= 15);
  assert.ok(ARENA_EVERYDAY_OBJECTS.length >= 18);
  assert.ok(ARENA_CULTURE_ITEMS.length >= 15);
  assert.ok(ARENA_ENGLISH_ITEMS.length >= 30);
  assert.ok(ARENA_COLORS.length >= 8);
  assert.equal(ARENA_SHAPES.length, 6);
  assert.ok(ARENA_RUPIAH_NOTES.length >= 6);
  assert.ok(ARENA_TOY_SHOP_ITEMS.length >= 8);
});

test('3-level difficulty scaling aligns with PAUD (1-5), TK A (1-10), and TK B (1-20)', () => {
  assert.equal(DIFFICULTY_META.mudah.numberMax, 5);
  assert.equal(DIFFICULTY_META.sedang.numberMax, 10);
  assert.equal(DIFFICULTY_META.sulit.numberMax, 20);
  assert.equal(ageGroupToDefaultDifficulty('PAUD'), 'mudah');
  assert.equal(ageGroupToDefaultDifficulty('TK A'), 'sedang');
  assert.equal(ageGroupToDefaultDifficulty('TK B'), 'sulit');
});

test('scoring always returns encouraging feedback, stars, medals, badges, and category trophies', () => {
  const gold = computeArenaScoreOutcome(5, 5);
  assert.equal(gold.medal, 'emas');
  assert.equal(gold.starsEarned, 3);

  const silver = computeArenaScoreOutcome(3, 5);
  assert.equal(silver.medal, 'perak');
  assert.equal(silver.starsEarned, 2);

  const bronze = computeArenaScoreOutcome(1, 5);
  assert.equal(bronze.medal, 'perunggu');
  assert.equal(bronze.starsEarned, 1);
  assert.ok(!bronze.feedbackText.toLowerCase().includes('gagal'));

  const initial = createInitialArenaProgress();
  const r1 = recordArenaGameResult(initial, {
    gameId: 'bs-kelompokkan',
    categoryId: 'buah-sayur',
    gameTitle: 'Pilah Keranjang Buah & Sayur',
    difficulty: 'mudah',
    score: 5,
    maxScore: 5,
  });
  assert.equal(r1.nextState.totalStars, 3);
  assert.ok(r1.nextState.unlockedBadges.includes('langkah-pertama'));
  assert.ok(r1.nextState.unlockedBadges.includes('juara-emas'));
  assert.ok(r1.nextState.unlockedBadges.includes('sahabat-sehat'));
  assert.equal(r1.newlyUnlockedTrophy, null);

  const r2 = recordArenaGameResult(r1.nextState, {
    gameId: 'bs-kenal-tebak',
    categoryId: 'buah-sayur',
    gameTitle: 'Ensiklopedia & Tebak 44 Buah Sayur',
    difficulty: 'sedang',
    score: 4,
    maxScore: 5,
  });
  assert.equal(r2.newlyUnlockedTrophy, 'buah-sayur');
  assert.ok(r2.nextState.unlockedTrophies.includes('buah-sayur'));

  const insights = getArenaParentInsights(r2.nextState);
  assert.equal(insights.totalGamesPlayed, 2);
  assert.equal(insights.uniqueGamesPlayed, 2);
  assert.ok(insights.masteredCategories.some((c) => c.categoryId === 'buah-sayur'));
  assert.equal(getArenaCategoryStats(r2.nextState).length, 13);
});

test('parent gate math challenge validates answers strictly', () => {
  const challenge = generateParentGateChallenge(12345);
  assert.ok(challenge.question.includes('+'));
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.answer)), true);
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.answer + 1)), false);
  assert.equal(verifyParentGateAnswer(challenge, ''), false);
  assert.equal(verifyParentGateAnswer(challenge, 'abc'), false);
});

test('digital library book integration produces relevant games and 3 post-reading activities', () => {
  const sampleBook = DEFAULT_DB.books[0];
  assert.ok(sampleBook, 'Expected at least 1 default book');

  const recommended = recommendArenaGamesForBook(sampleBook);
  assert.equal(recommended.length, 3);
  assert.equal(new Set(recommended.map((g) => g.id)).size, 3);

  const activities = buildBookPostReadingActivities(sampleBook);
  assert.equal(activities.characterQuiz.options.length, 3);
  assert.equal(activities.storyOrderSteps.length, 3);
  assert.equal(activities.pictureMatchPairs.length, 3);
});
