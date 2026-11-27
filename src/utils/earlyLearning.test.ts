import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALPHABET_ITEMS,
  COLOR_ITEMS,
  EARLY_BADGES,
  EARLY_STORIES,
  EARLY_TROPHIES,
  NUMBER_ITEMS,
  PUZZLE_THEMES,
  SHAPE_ITEMS,
  SIMPLE_SENTENCES,
  SYLLABLE_FAMILIES,
  SYLLABLE_WORDS,
} from '../data/earlyLearningData';
import {
  blendSyllablesToWord,
  computeParentDashboardSummary,
  createDefaultEarlyLearningProgress,
  createShuffledPuzzleOrder,
  generateSimpleMathProblem,
  isPuzzleSolved,
  recordEarlyLearningEvent,
  swapPuzzleTiles,
} from './earlyLearning';

test('Early learning dataset covers complete A-Z, 1-20, ba-bi-bu-be-bo syllables, colors, shapes, puzzles, and 3 story genres', () => {
  assert.equal(ALPHABET_ITEMS.length, 26);
  assert.equal(ALPHABET_ITEMS[0].letter, 'A');
  assert.equal(ALPHABET_ITEMS[0].lower, 'a');
  assert.equal(ALPHABET_ITEMS[25].letter, 'Z');

  assert.equal(NUMBER_ITEMS.length, 20);
  assert.equal(NUMBER_ITEMS[0].value, 1);
  assert.equal(NUMBER_ITEMS[19].value, 20);

  const baFamily = SYLLABLE_FAMILIES.find((f) => f.id === 'ba');
  assert.ok(baFamily);
  assert.deepEqual(baFamily.syllables, ['ba', 'bi', 'bu', 'be', 'bo']);
  assert.ok(SYLLABLE_FAMILIES.length >= 10);
  assert.ok(SYLLABLE_WORDS.length >= 10);
  assert.ok(SIMPLE_SENTENCES.length >= 6);

  assert.ok(COLOR_ITEMS.length >= 6);
  assert.ok(SHAPE_ITEMS.length >= 6);
  assert.ok(PUZZLE_THEMES.length >= 4);

  const genres = new Set(EARLY_STORIES.map((s) => s.genre));
  assert.equal(genres.has('Dongeng Bergambar'), true);
  assert.equal(genres.has('Cerita Fabel'), true);
  assert.equal(genres.has('Cerita Moral'), true);
  assert.ok(EARLY_STORIES.every((s) => s.pages.length >= 4 && s.moral.length > 10));

  assert.ok(EARLY_BADGES.length >= 6);
  assert.ok(EARLY_TROPHIES.length >= 4);
});

test('recordEarlyLearningEvent awards stars, tracks mastered items, unlocks badges/trophies, and updates parent summary', () => {
  let state = createDefaultEarlyLearningProgress('Nadia');

  for (const letter of ['A', 'B', 'C', 'D', 'E']) {
    const res = recordEarlyLearningEvent(state, {
      topic: 'huruf',
      label: `Menebalkan huruf ${letter}`,
      success: true,
      stars: 2,
      masteredLetter: letter,
      tracedLetter: letter,
    });
    state = res.nextState;
  }

  assert.equal(state.totalStars, 10);
  assert.equal(state.masteredLetters.length, 5);
  assert.equal(state.tracedLetters.length, 5);
  assert.equal(state.unlockedBadges.includes('badge-huruf-5'), true);
  assert.equal(state.unlockedTrophies.includes('trophy-tunas'), true);

  // Add mistakes in angka so parent dashboard flags it for review
  state = recordEarlyLearningEvent(state, {
    topic: 'angka',
    label: 'Latihan tambah kurang',
    success: false,
    completedActivity: false,
  }).nextState;
  state = recordEarlyLearningEvent(state, {
    topic: 'angka',
    label: 'Latihan tambah kurang',
    success: false,
    completedActivity: false,
  }).nextState;

  const summary = computeParentDashboardSummary(state);
  assert.equal(summary.totalStars, 10);
  assert.equal(summary.totalCompletedActivities, 5);
  assert.equal(summary.unlockedBadgeCount >= 1, true);
  assert.equal(summary.unlockedTrophyCount >= 1, true);
  assert.equal(summary.masteredAreas.some((a) => a.topic === 'huruf'), true);
  assert.equal(summary.reviewNeededAreas.some((a) => a.topic === 'angka' && a.status === 'perlu-diulang'), true);
});

test('Simple math generator, syllable blender, and 2x2 puzzle solver work deterministically', () => {
  const operators = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const problem = generateSimpleMathProblem(i);
    operators.add(problem.operator);
    assert.ok(problem.answer >= 0);
    assert.ok(problem.options.includes(problem.answer));
    if (problem.operator === '+') {
      assert.equal(problem.left + problem.right, problem.answer);
    } else {
      assert.equal(problem.left - problem.right, problem.answer);
    }
  }
  assert.equal(operators.has('+'), true);
  assert.equal(operators.has('-'), true);

  const baju = blendSyllablesToWord('ba', 'ju');
  assert.equal(baju.combined, 'baju');
  assert.equal(baju.matchedChallenge?.word, 'baju');

  const custom = blendSyllablesToWord('bi', 'ca');
  assert.equal(custom.combined, 'bica');
  assert.equal(custom.matchedChallenge, null);

  const shuffled = createShuffledPuzzleOrder(0);
  assert.equal(isPuzzleSolved(shuffled), false);
  const step1 = swapPuzzleTiles(shuffled, 0, 1);
  const solved = swapPuzzleTiles(step1, 2, 3);
  assert.equal(isPuzzleSolved(solved), true);
});
