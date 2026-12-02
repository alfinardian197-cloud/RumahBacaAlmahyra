import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Layers, Puzzle, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  SIMPLE_SENTENCES,
  SYLLABLE_FAMILIES,
  SYLLABLE_WORDS,
} from '../../data/earlyLearningData';
import {
  blendSyllablesToWord,
  type EarlyLearningEvent,
} from '../../utils/earlyLearning';
import {
  pickRandomHint,
  pickRandomPraise,
  speakIndonesianSequence,
  speakIndonesianSyllable,
  speakIndonesianWord,
  stopIndonesianSpeech,
  type SpeechSequenceStep,
} from '../../utils/earlyLearningAudio';
import { buildWordSpellingSteps } from '../../utils/indonesianPronunciation';

interface ReadingModuleProps {
  masteredSyllables: string[];
  masteredWords: string[];
  muted?: boolean;
  onSpeak: (
    text: string,
    mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat',
    options?: { skipSpeech?: boolean },
  ) => void;
  onRecordEvent: (event: EarlyLearningEvent) => void;
}

type ReadingSubTab = 'sukukata' | 'gabung' | 'kalimat';

export function ReadingModule({
  masteredSyllables,
  masteredWords,
  muted = false,
  onSpeak,
  onRecordEvent,
}: ReadingModuleProps) {
  const [subTab, setSubTab] = useState<ReadingSubTab>('sukukata');
  const [familyIndex, setFamilyIndex] = useState(0);
  const [activeSyllable, setActiveSyllable] = useState<string>('ba');

  // Word builder challenge state
  const [wordIdx, setWordIdx] = useState(0);
  const [pickedFirst, setPickedFirst] = useState<string>('');
  const [pickedSecond, setPickedSecond] = useState<string>('');
  const [wordSolved, setWordSolved] = useState(false);

  // Simple sentence reader state
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [tappedWords, setTappedWords] = useState<number[]>([]);
  const [spellMode, setSpellMode] = useState<'eja' | 'kata'>('eja');
  const [speakingWordIdx, setSpeakingWordIdx] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      stopIndonesianSpeech();
    };
  }, []);

  const currentFamily = SYLLABLE_FAMILIES[familyIndex];
  const currentChallenge = SYLLABLE_WORDS[wordIdx % SYLLABLE_WORDS.length];
  const currentSentence = SIMPLE_SENTENCES[sentenceIdx % SIMPLE_SENTENCES.length];

  // Candidate syllable pool for the current word challenge (2 correct + 4 friendly distractors)
  const challengeChoices = (() => {
    const set = new Set<string>([currentChallenge.parts[0], currentChallenge.parts[1]]);
    const pool = ['ba', 'bi', 'bu', 'bo', 'ku', 'la', 'sa', 'pi', 'ma', 'ta', 'ro', 'ti', 'me', 'ja', 'ju', 'da'];
    for (const item of pool) {
      if (set.size >= 6) break;
      set.add(item);
    }
    return Array.from(set);
  })();

  const speakFamilySyllables = (syllables: string[]) => {
    onSpeak(syllables.join(', '), 'sapa', { skipSpeech: true });
    speakIndonesianSequence(
      syllables.map((s) => ({ text: s, kind: 'syllable' as const })),
      {
        muted,
        pauseMs: 210,
        onStepStart: (idx) => {
          const target = syllables[idx];
          if (target) setActiveSyllable(target);
        },
      },
    );
  };

  const handleTapSyllable = (syl: string) => {
    setActiveSyllable(syl);
    onSpeak(`Suku kata "${syl}"`, 'sapa', { skipSpeech: true });
    speakIndonesianSyllable(syl, { muted });
    if (!masteredSyllables.includes(syl)) {
      onRecordEvent({
        topic: 'membaca',
        label: `Mengenal suku kata "${syl}"`,
        success: true,
        stars: 1,
        masteredSyllable: syl,
      });
    }
  };

  const handlePickBuilderSyllable = (syl: string) => {
    if (!pickedFirst) {
      setPickedFirst(syl);
      setWordSolved(false);
      onSpeak(`Suku kata pertama: "${syl}"`, 'semangat', { skipSpeech: true });
      speakIndonesianSyllable(syl, { muted });
      return;
    }
    if (!pickedSecond) {
      setPickedSecond(syl);
      const { combined, matchedChallenge } = blendSyllablesToWord(pickedFirst, syl);
      if (combined === currentChallenge.word) {
        setWordSolved(true);
        const praiseText = `${pickRandomPraise(wordIdx)} ${pickedFirst} ditambah ${syl} menjadi ${currentChallenge.word}! ${currentChallenge.sentence}`;
        onSpeak(praiseText, 'pujian', { skipSpeech: true });
        speakIndonesianSequence(
          [
            { text: pickedFirst, kind: 'syllable' },
            { text: syl, kind: 'syllable' },
            {
              text: currentChallenge.word,
              kind: 'word',
              hyphenatedSyllables: `${pickedFirst}-${syl}`,
            },
            { text: `${pickRandomPraise(wordIdx)} ${currentChallenge.sentence}`, kind: 'sentence' },
          ],
          { muted, pauseMs: 180 },
        );
        onRecordEvent({
          topic: 'membaca',
          label: `Merakit kata "${currentChallenge.word}"`,
          success: true,
          stars: 2,
          masteredSyllable: currentChallenge.parts[0],
          masteredWord: currentChallenge.word,
        });
      } else if (matchedChallenge) {
        onSpeak(
          `Wah, ${pickedFirst} dan ${syl} jadi kata "${matchedChallenge.word}"! Tapi sekarang ayo buat kata "${currentChallenge.word}" ya.`,
          'petunjuk',
        );
      } else {
        onSpeak(
          `${pickRandomHint(wordIdx)} ${currentChallenge.hint}`,
          'petunjuk',
        );
        onRecordEvent({
          topic: 'membaca',
          label: `Latihan merakit kata "${currentChallenge.word}"`,
          success: false,
          completedActivity: false,
        });
      }
    }
  };

  const handleResetBuilder = () => {
    stopIndonesianSpeech();
    setPickedFirst('');
    setPickedSecond('');
    setWordSolved(false);
  };

  const handleNextWord = () => {
    stopIndonesianSpeech();
    setWordIdx((i) => (i + 1) % SYLLABLE_WORDS.length);
    setPickedFirst('');
    setPickedSecond('');
    setWordSolved(false);
  };

  const handleSpeakSentenceWords = (item = currentSentence) => {
    onSpeak(item.sentence, 'sapa', { skipSpeech: true });
    speakIndonesianSequence(
      item.words.map((word, idx) => ({
        text: word,
        kind: 'word' as const,
        hyphenatedSyllables: item.syllables[idx],
      })),
      {
        muted,
        pauseMs: 220,
        onStepStart: (idx) => setSpeakingWordIdx(idx),
        onEnd: () => setSpeakingWordIdx(null),
      },
    );
  };

  const handleTapSentenceWord = (idx: number, word: string, syllableBreakdown: string) => {
    const next = tappedWords.includes(idx) ? tappedWords : [...tappedWords, idx];
    setTappedWords(next);
    setSpeakingWordIdx(idx);

    const finishedSentence = next.length === currentSentence.words.length;
    if (finishedSentence) {
      onRecordEvent({
        topic: 'membaca',
        label: `Membaca kalimat "${currentSentence.sentence}"`,
        success: true,
        stars: 2,
        masteredWord: currentSentence.words[1]?.toLowerCase(),
      });
    }

    if (spellMode === 'eja') {
      const steps = buildWordSpellingSteps(word, syllableBreakdown);
      const sequenceSteps: SpeechSequenceStep[] = steps.map((part, stepIdx) =>
        stepIdx < steps.length - 1
          ? { text: part, kind: 'syllable' }
          : { text: part, kind: 'word', hyphenatedSyllables: syllableBreakdown },
      );
      if (finishedSentence) {
        sequenceSteps.push({
          text: `Pintar sekali! Kalimatnya berbunyi: ${currentSentence.sentence}`,
          kind: 'sentence',
        });
      }
      onSpeak(
        finishedSentence
          ? `Pintar sekali! Kalimatnya berbunyi: ${currentSentence.sentence}`
          : `Ejaan suku kata: ${syllableBreakdown} → ${word}`,
        finishedSentence ? 'pujian' : 'sapa',
        { skipSpeech: true },
      );
      speakIndonesianSequence(sequenceSteps, {
        muted,
        pauseMs: 200,
        onEnd: () => setSpeakingWordIdx(null),
      });
    } else {
      onSpeak(
        finishedSentence
          ? `Pintar sekali! Kalimatnya berbunyi: ${currentSentence.sentence}`
          : `${word} (${syllableBreakdown})`,
        finishedSentence ? 'pujian' : 'sapa',
        { skipSpeech: true },
      );
      if (finishedSentence) {
        speakIndonesianSequence(
          [
            { text: word, kind: 'word', hyphenatedSyllables: syllableBreakdown },
            {
              text: `Pintar sekali! Kalimatnya berbunyi: ${currentSentence.sentence}`,
              kind: 'sentence',
            },
          ],
          { muted, pauseMs: 200, onEnd: () => setSpeakingWordIdx(null) },
        );
      } else {
        speakIndonesianWord(word, syllableBreakdown, {
          muted,
          onEnd: () => setSpeakingWordIdx(null),
        });
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Reading Sub-Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih latihan membaca">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'sukukata'}
          onClick={() => {
            setSubTab('sukukata');
            onSpeak('Ayo belajar suku kata ba, bi, bu, be, bo dan suku kata lainnya!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'sukukata'
              ? 'bg-[#087C3B] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Suku Kata (ba-bi-bu-be-bo)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'gabung'}
          onClick={() => {
            setSubTab('gabung');
            handleResetBuilder();
            onSpeak(`Ayo gabungkan dua suku kata untuk membentuk kata ${currentChallenge.word}!`, 'semangat');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'gabung'
              ? 'bg-[#F58220] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Puzzle className="h-4 w-4" aria-hidden="true" />
          <span>Gabungkan Suku Kata</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'kalimat'}
          onClick={() => {
            setSubTab('kalimat');
            setTappedWords([]);
            onSpeak('Ketuk setiap kata untuk berlatih membaca kalimat sederhana!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'kalimat'
              ? 'bg-[#08A9EF] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Kata & Kalimat Sederhana</span>
        </button>
      </div>

      {/* SUB-TAB 1: SUKU KATA */}
      {subTab === 'sukukata' && (
        <div className="space-y-5">
          {/* Active Family Showcase */}
          <div
            className="rounded-3xl border-2 border-[#DCE8DF] p-5 sm:p-6 shadow-sm space-y-5 dark:border-[#244536]"
            style={{ backgroundColor: currentFamily.colorBg }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p
                  className="text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: currentFamily.colorAccent }}
                >
                  Keluarga Huruf {currentFamily.consonant}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B]">
                  {currentFamily.label}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => speakFamilySyllables(currentFamily.syllables)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#087C3B] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#06612D]"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                <span>Bacakan Semua</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5 sm:gap-4">
              {currentFamily.syllables.map((syl) => {
                const isActive = activeSyllable === syl;
                const isDone = masteredSyllables.includes(syl);
                return (
                  <button
                    key={syl}
                    type="button"
                    onClick={() => handleTapSyllable(syl)}
                    className={`flex min-h-[88px] sm:min-h-[112px] flex-col items-center justify-center rounded-3xl border-2 bg-white font-display text-3xl sm:text-5xl font-extrabold shadow-xs transition-transform hover:scale-105 ${
                      isActive
                        ? 'scale-105 border-[#087C3B] ring-4 ring-[#86EFAC]'
                        : isDone
                          ? 'border-[#86EFAC]'
                          : 'border-white'
                    }`}
                    style={{ color: currentFamily.colorAccent }}
                  >
                    <span>{syl}</span>
                    <span className="mt-1 text-[11px] font-bold text-[#4A5D54]">
                      Ketuk
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* All Syllable Families Selector */}
          <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-4 sm:p-5 shadow-sm space-y-3 dark:border-[#244536] dark:bg-[#10211A]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Pilih Keluarga Suku Kata Lainnya
              </h3>
              <span className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
                {masteredSyllables.length} suku kata sudah dikenal
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {SYLLABLE_FAMILIES.map((fam, idx) => (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => {
                    setFamilyIndex(idx);
                    setActiveSyllable(fam.syllables[0]);
                    speakFamilySyllables(fam.syllables);
                  }}
                  aria-pressed={idx === familyIndex}
                  className={`min-h-[54px] rounded-2xl border-2 px-3 py-2 text-center font-display text-sm font-extrabold transition-transform hover:scale-[1.03] ${
                    idx === familyIndex
                      ? 'border-[#087C3B] bg-[#087C3B] text-white shadow-sm'
                      : 'border-[#E2E8E5] bg-[#FFFDF6] text-[#10281B] hover:border-[#FFC51B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
                  }`}
                >
                  {fam.syllables[0]} · {fam.syllables[1]} · {fam.syllables[2]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: GABUNGKAN SUKU KATA MENJADI KATA */}
      {subTab === 'gabung' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-7 shadow-sm space-y-6 dark:border-[#244536] dark:bg-[#10211A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#F58220]">
                Tantangan Kata {(wordIdx % SYLLABLE_WORDS.length) + 1} dari {SYLLABLE_WORDS.length}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Ayo Rakit Kata dari Gambar Ini!
              </h3>
            </div>
            <span className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
              {masteredWords.length} kata dikuasai
            </span>
          </div>

          {/* Picture Clue + Two Syllable Slots */}
          <div className="mx-auto max-w-2xl rounded-3xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-5 sm:p-6 text-center space-y-5 dark:border-[#5C4918] dark:bg-[#1F1A0F]">
            <div className="flex flex-col items-center gap-2">
              <span className="text-7xl leading-none select-none" role="img" aria-label={currentChallenge.word}>
                {currentChallenge.emoji}
              </span>
              <button
                type="button"
                onClick={() => {
                  onSpeak(
                    `Kata ${currentChallenge.word}: ${currentChallenge.parts[0]} - ${currentChallenge.parts[1]}.`,
                    'semangat',
                    { skipSpeech: true },
                  );
                  speakIndonesianSequence(
                    [
                      { text: currentChallenge.parts[0], kind: 'syllable' },
                      { text: currentChallenge.parts[1], kind: 'syllable' },
                      {
                        text: currentChallenge.word,
                        kind: 'word',
                        hyphenatedSyllables: `${currentChallenge.parts[0]}-${currentChallenge.parts[1]}`,
                      },
                    ],
                    { muted, pauseMs: 210 },
                  );
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-[#087C3B] shadow-xs hover:bg-[#DCFCE7]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Dengar Ejaan ({currentChallenge.parts[0]} - {currentChallenge.parts[1]} = {currentChallenge.word})</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <div className="flex h-20 w-24 sm:h-24 sm:w-28 items-center justify-center rounded-3xl border-2 border-dashed border-[#087C3B] bg-white font-display text-3xl sm:text-4xl font-extrabold text-[#087C3B]">
                {pickedFirst || '?'}
              </div>
              <span className="font-display text-3xl font-extrabold text-[#F58220]">+</span>
              <div className="flex h-20 w-24 sm:h-24 sm:w-28 items-center justify-center rounded-3xl border-2 border-dashed border-[#08A9EF] bg-white font-display text-3xl sm:text-4xl font-extrabold text-[#08A9EF]">
                {pickedSecond || '?'}
              </div>
              <span className="font-display text-3xl font-extrabold text-[#4A5D54]">=</span>
              <div
                className={`flex h-20 min-w-[104px] sm:h-24 sm:min-w-[132px] items-center justify-center rounded-3xl border-2 px-3 font-display text-3xl sm:text-4xl font-extrabold ${
                  wordSolved
                    ? 'border-[#087C3B] bg-[#DCFCE7] text-[#087C3B]'
                    : 'border-[#E2E8E5] bg-white text-[#10281B]'
                }`}
              >
                {pickedFirst || pickedSecond ? `${pickedFirst}${pickedSecond}` : '...'}
              </div>
            </div>
          </div>

          {/* Syllable Tile Buttons */}
          <div className="mx-auto max-w-xl grid grid-cols-3 sm:grid-cols-6 gap-3">
            {challengeChoices.map((syl) => (
              <button
                key={syl}
                type="button"
                disabled={wordSolved}
                onClick={() => handlePickBuilderSyllable(syl)}
                className="min-h-[64px] rounded-2xl border-2 border-[#DCE8DF] bg-[#FFFDF6] font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] shadow-xs transition-transform hover:scale-105 hover:border-[#F58220] hover:bg-[#FFF7ED] disabled:opacity-50 dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              >
                {syl}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetBuilder}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border-2 border-[#DCE4DF] bg-white px-4 py-2 text-sm font-extrabold text-[#3B5246] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#DCECE4]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Ulangi Pilihan</span>
            </button>

            <button
              type="button"
              onClick={handleNextWord}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-[#087C3B] px-5 py-2 text-sm font-extrabold text-white shadow-sm hover:bg-[#06612D]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{wordSolved ? 'Kata Berikutnya (+2 Bintang!)' : 'Ganti Kata Lain'}</span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: BACA KATA & KALIMAT SEDERHANA */}
      {subTab === 'kalimat' && (
        <div className="space-y-5">
          <div className="rounded-3xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-5 sm:p-7 shadow-sm space-y-5 dark:border-[#1E5673] dark:bg-[#10222E]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#0284C7] dark:text-[#7DD3FC]">
                  Latihan Kalimat {(sentenceIdx % SIMPLE_SENTENCES.length) + 1} dari {SIMPLE_SENTENCES.length} · Topik {currentSentence.topic}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  Ketuk Setiap Kata untuk Membaca!
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex rounded-2xl border border-[#BAE6FD] bg-white p-1 dark:border-[#1E5673] dark:bg-[#12261E]"
                  role="group"
                  aria-label="Pilih mode baca kalimat"
                >
                  <button
                    type="button"
                    onClick={() => setSpellMode('eja')}
                    aria-pressed={spellMode === 'eja'}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      spellMode === 'eja'
                        ? 'bg-[#087C3B] text-white'
                        : 'text-[#3B5246] hover:bg-[#F0FDF4] dark:text-[#A2BCB0]'
                    }`}
                  >
                    Eja Suku Kata
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpellMode('kata')}
                    aria-pressed={spellMode === 'kata'}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      spellMode === 'kata'
                        ? 'bg-[#087C3B] text-white'
                        : 'text-[#3B5246] hover:bg-[#F0FDF4] dark:text-[#A2BCB0]'
                    }`}
                  >
                    Baca Kata
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleSpeakSentenceWords(currentSentence)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#08A9EF] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#0284C7]"
                >
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                  <span>Bacakan Kalimat</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-5 rounded-3xl bg-white p-6 text-center shadow-xs dark:bg-[#12261E]">
              <span className="text-6xl leading-none" role="img" aria-label={currentSentence.topic}>
                {currentSentence.emoji}
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {currentSentence.words.map((word, idx) => {
                  const isRead = tappedWords.includes(idx);
                  const isSpeakingNow = speakingWordIdx === idx;
                  return (
                    <button
                      key={`${currentSentence.id}-${idx}`}
                      type="button"
                      onClick={() =>
                        handleTapSentenceWord(idx, word, currentSentence.syllables[idx])
                      }
                      className={`flex flex-col items-center rounded-2xl border-2 px-5 py-3 transition-transform hover:scale-105 ${
                        isSpeakingNow
                          ? 'scale-105 border-[#F58220] bg-[#FFF7ED] text-[#C2410C] ring-4 ring-[#FED7AA]'
                          : isRead
                            ? 'border-[#087C3B] bg-[#DCFCE7] text-[#087C3B]'
                            : 'border-[#DCE8DF] bg-[#FFFDF6] text-[#10281B] hover:border-[#08A9EF] dark:border-[#244536] dark:bg-[#152B22] dark:text-[#EDF5F0]'
                      }`}
                    >
                      <span className="font-display text-3xl sm:text-4xl font-extrabold">
                        {word}
                      </span>
                      <span className="mt-1 text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
                        {currentSentence.syllables[idx]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {tappedWords.length === currentSentence.words.length && (
                <div className="inline-flex items-center gap-2 rounded-2xl bg-[#DCFCE7] px-4 py-2 text-sm font-extrabold text-[#087C3B]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Hebat! Kamu berhasil membaca kalimat ini! (+2 Bintang)</span>
                </div>
              )}
            </div>

            {/* Sentence Selector Pills */}
            <div className="flex flex-wrap justify-center gap-2">
              {SIMPLE_SENTENCES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSentenceIdx(idx);
                    setTappedWords([]);
                    handleSpeakSentenceWords(item);
                  }}
                  className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors ${
                    idx === sentenceIdx
                      ? 'bg-[#087C3B] text-white'
                      : 'bg-white text-[#10281B] hover:bg-[#DCFCE7] dark:bg-[#152B22] dark:text-[#EDF5F0]'
                  }`}
                >
                  {item.emoji} {item.sentence}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
