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
import {
  buildWordSpellingSteps,
  formatIndonesianLetterForSpeech,
  formatIndonesianSyllableForSpeech,
  formatIndonesianWordForSpeech,
  normalizeTextForIndonesianSpeech,
  selectBestIndonesianVoice,
} from './indonesianPronunciation';
import {
  ALMA_CHILD_VOCAL_PITCH_SCALE,
  ALMA_TTS_LANGUAGE_CODE,
  ALMA_TTS_MODEL,
  buildAlmaTtsStylePrompt,
  getTtsCacheKey,
  patchStreamingWavHeader,
  prepareAlmaTtsInput,
  sanitizeAlmaTtsKind,
  sanitizeAlmaTtsMood,
} from '../server/almaVoiceTts';
import {
  ALMA_BUILTIN_CLIPS,
  buildAlmaVoiceStudioCatalog,
  clampAlmaVoiceTempo,
  DEFAULT_ALMA_VOICE_SETTINGS,
  extractAlmaVoiceSlotCandidates,
  resolveBuiltInAlmaClipUrl,
} from './almaVoiceBank';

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

test('Indonesian EYD pronunciation formats letters A-Z, all syllables, and reading prompts without English letter spelling', () => {
  // Official EYD letter names
  assert.equal(formatIndonesianLetterForSpeech('A', 'id'), 'aa');
  assert.equal(formatIndonesianLetterForSpeech('B', 'id'), 'bé');
  assert.equal(formatIndonesianLetterForSpeech('C', 'id'), 'cé');
  assert.equal(formatIndonesianLetterForSpeech('Q', 'id'), 'ki');
  assert.equal(formatIndonesianLetterForSpeech('W', 'id'), 'wé');
  assert.equal(formatIndonesianLetterForSpeech('Y', 'id'), 'yé');
  assert.equal(formatIndonesianLetterForSpeech('Z', 'id'), 'zét');

  // Syllables in Indonesian voice mode avoid 2-letter acronyms and English loanwords (be/me/do/to/go/co)
  assert.equal(formatIndonesianSyllableForSpeech('ba', 'id'), 'baa');
  assert.equal(formatIndonesianSyllableForSpeech('bi', 'id'), 'bii');
  assert.equal(formatIndonesianSyllableForSpeech('bu', 'id'), 'buu');
  assert.equal(formatIndonesianSyllableForSpeech('be', 'id'), 'bé');
  assert.equal(formatIndonesianSyllableForSpeech('bo', 'id'), 'bó');
  assert.equal(formatIndonesianSyllableForSpeech('ca', 'id'), 'caa');
  assert.equal(formatIndonesianSyllableForSpeech('co', 'id'), 'có');
  assert.equal(formatIndonesianSyllableForSpeech('do', 'id'), 'dó');
  assert.equal(formatIndonesianSyllableForSpeech('me', 'id'), 'mé');

  // Fallback phonetic mode for English-only browser voices still sounds Indonesian (c -> ch, i -> ee, u -> oo)
  assert.equal(formatIndonesianSyllableForSpeech('ca', 'fallback'), 'chah');
  assert.equal(formatIndonesianSyllableForSpeech('ci', 'fallback'), 'chee');
  assert.equal(formatIndonesianSyllableForSpeech('be', 'fallback'), 'beh');
  assert.equal(formatIndonesianSyllableForSpeech('gi', 'fallback'), 'ghee');
  assert.equal(formatIndonesianWordForSpeech('baca', 'ba-ca', 'fallback'), 'bah-chah');
  assert.equal(formatIndonesianWordForSpeech('bola', 'bo-la', 'id'), 'bola');

  // Instructional reading texts & alphabet cues normalize cleanly without breaking Indonesian prepositions
  assert.equal(
    normalizeTextForIndonesianSpeech('Ayo belajar membaca suku kata ba, bi, bu, be, bo lalu merakitnya!', 'id'),
    'Ayo belajar membaca suku kata baa, bii, buu, bé, bó lalu merakitnya!',
  );
  assert.equal(
    normalizeTextForIndonesianSpeech('C, untuk Ceri mungil berpasangan', 'id'),
    'cé, untuk Ceri mungil berpasangan',
  );
  assert.equal(
    normalizeTextForIndonesianSpeech('Hebat! ba ditambah ju menjadi baju!', 'id'),
    'Hebat! baa ditambah juu menjadi baju!',
  );
  assert.equal(
    normalizeTextForIndonesianSpeech('Budi main bola di taman.', 'id'),
    'Budi main bola di taman.',
  );

  // Word spelling steps for PAUD syllable-by-syllable reading
  assert.deepEqual(buildWordSpellingSteps('bola', 'bo-la'), ['bo', 'la', 'bola']);
  assert.deepEqual(buildWordSpellingSteps('Ini', 'I-ni'), ['I', 'ni', 'Ini']);
  assert.deepEqual(buildWordSpellingSteps('berenang', 'be-re-nang'), ['be', 're', 'nang', 'berenang']);

  // Voice selector prioritizes Indonesian (id-ID) over English and falls back to Malay only if no id voice exists
  const bestId = selectBestIndonesianVoice([
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft Yasmin', lang: 'ms-MY' },
    { name: 'Google Bahasa Indonesia', lang: 'id-ID' },
  ]);
  assert.equal(bestId?.lang, 'id-ID');

  const fallbackMs = selectBestIndonesianVoice([
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft Yasmin', lang: 'ms-MY' },
  ]);
  assert.equal(fallbackMs?.lang, 'ms-MY');

  const noId = selectBestIndonesianVoice([{ name: 'Google US English', lang: 'en-US' }]);
  assert.equal(noId, null);
});

test('Alma AI child voice TTS prepares natural Indonesian EYD syllables, uses id-ID + child vocal-tract scale, repairs streaming WAV headers, validates input length, and hashes cache keys', () => {
  assert.equal(ALMA_TTS_MODEL, 'gemini-3.8-flash-lite-tts');
  assert.equal(ALMA_TTS_LANGUAGE_CODE, 'id-ID');
  assert.equal(ALMA_CHILD_VOCAL_PITCH_SCALE, 1.18);

  // Streaming ffmpeg WAV headers (0xFFFFFFFF sizes) are repaired cleanly for all browsers
  const mockWav = Buffer.alloc(64);
  mockWav.write('RIFF', 0, 'ascii');
  mockWav.writeUInt32LE(0xffffffff, 4);
  mockWav.write('WAVE', 8, 'ascii');
  mockWav.write('fmt ', 12, 'ascii');
  mockWav.writeUInt32LE(16, 16);
  mockWav.write('data', 36, 'ascii');
  mockWav.writeUInt32LE(0xffffffff, 40);
  const patched = patchStreamingWavHeader(mockWav);
  assert.equal(patched.readUInt32LE(4), 56);
  assert.equal(patched.readUInt32LE(40), 20);
  assert.equal(sanitizeAlmaTtsKind('syllable'), 'syllable');
  assert.equal(sanitizeAlmaTtsKind('invalid'), 'sentence');
  assert.equal(sanitizeAlmaTtsMood('pujian'), 'pujian');
  assert.equal(sanitizeAlmaTtsMood('unknown'), 'sapa');

  const style = buildAlmaTtsStylePrompt('pujian', 'syllable');
  assert.ok(style.includes('4-year-old Indonesian preschool little girl'));
  assert.ok(style.includes('Alma'));
  assert.ok(style.includes('Bahasa Indonesia'));
  assert.ok(style.includes('open syllable'));

  const sylBe = prepareAlmaTtsInput('be', 'syllable');
  assert.equal(sylBe.ok, true);
  if (sylBe.ok) {
    assert.equal(sylBe.text, 'bé');
  }

  const sylBa = prepareAlmaTtsInput('ba', 'syllable');
  assert.equal(sylBa.ok, true);
  if (sylBa.ok) {
    assert.equal(sylBa.text, 'ba');
  }

  const sentRes = prepareAlmaTtsInput('Ayo belajar suku kata ba, bi, bu, be, bo!', 'sentence');
  assert.equal(sentRes.ok, true);
  if (sentRes.ok) {
    assert.equal(sentRes.text, 'Ayo belajar suku kata ba, bi, bu, bé, bo!');
  }

  const emptyRes = prepareAlmaTtsInput('   ', 'sentence');
  assert.equal(emptyRes.ok, false);

  const tooLongRes = prepareAlmaTtsInput('a'.repeat(905), 'sentence');
  assert.equal(tooLongRes.ok, false);

  const k1 = getTtsCacheKey('ba', 'sapa', 'syllable');
  const k2 = getTtsCacheKey('ba', 'sapa', 'syllable');
  const k3 = getTtsCacheKey('ba', 'pujian', 'syllable');
  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
});

test('Real Alma voice bank exposes 5 pre-mastered solo clips, defaults to active Alma-adapted AI voice with clarity & 1.0x tempo, and avoids hijacking full sentences', () => {
  assert.equal(DEFAULT_ALMA_VOICE_SETTINGS.useAdaptedAiVoice, true);
  assert.equal(DEFAULT_ALMA_VOICE_SETTINGS.clarityBoost, true);
  assert.equal(DEFAULT_ALMA_VOICE_SETTINGS.tempo, 1.0);

  assert.equal(ALMA_BUILTIN_CLIPS.length, 5);
  assert.equal(resolveBuiltInAlmaClipUrl('sapa'), '/assets/alma-voice/alma_sapa.wav');
  assert.equal(resolveBuiltInAlmaClipUrl('angka:4'), '/assets/alma-voice/alma_angka_4.wav');
  assert.equal(resolveBuiltInAlmaClipUrl('pamit'), '/assets/alma-voice/alma_pamit.wav');

  assert.deepEqual(extractAlmaVoiceSlotCandidates('be', { kind: 'syllable' }), ['suku:be']);
  assert.deepEqual(extractAlmaVoiceSlotCandidates('4', { kind: 'word' }), ['angka:4']);
  assert.deepEqual(extractAlmaVoiceSlotCandidates('Empat'), ['angka:4', 'kata:empat']);
  assert.ok(extractAlmaVoiceSlotCandidates('Angka 4, empat').includes('angka:4'));
  assert.ok(extractAlmaVoiceSlotCandidates('Halo, namaku Alma!').includes('sapa'));
  assert.ok(extractAlmaVoiceSlotCandidates('Bye bye!').includes('pamit'));
  assert.deepEqual(extractAlmaVoiceSlotCandidates('C', { kind: 'word' }), ['huruf:c']);

  // Full instructional or storybook sentences must NOT match short built-in clips so adapted AI reads them completely
  assert.deepEqual(
    extractAlmaVoiceSlotCandidates('Halo! Ayo belajar mengenal huruf A sampai Z bersama Kak Alma!'),
    [],
  );
  assert.deepEqual(
    extractAlmaVoiceSlotCandidates('Budi punya empat bola merah di taman.'),
    [],
  );

  assert.equal(clampAlmaVoiceTempo(0.5), 0.85);
  assert.equal(clampAlmaVoiceTempo(1.9), 1.15);
  assert.equal(clampAlmaVoiceTempo(0.95), 0.95);

  const catalog = buildAlmaVoiceStudioCatalog();
  assert.equal(catalog.length, 6);
  const angkaCat = catalog.find((c) => c.id === 'angka');
  assert.equal(angkaCat?.slots.length, 20);
  assert.equal(angkaCat?.slots[3].builtInUrl, '/assets/alma-voice/alma_angka_4.wav');
  const hurufCat = catalog.find((c) => c.id === 'huruf');
  assert.equal(hurufCat?.slots.length, 26);
});

