import { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Hash, RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import { NUMBER_ITEMS } from '../../data/earlyLearningData';
import {
  generateSimpleMathProblem,
  type EarlyLearningEvent,
} from '../../utils/earlyLearning';
import { pickRandomHint, pickRandomPraise } from '../../utils/earlyLearningAudio';

interface NumbersModuleProps {
  masteredNumbers: number[];
  onSpeak: (text: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onRecordEvent: (event: EarlyLearningEvent) => void;
}

type NumberSubTab = 'kenal' | 'cocokkan' | 'hitung';

export function NumbersModule({
  masteredNumbers,
  onSpeak,
  onRecordEvent,
}: NumbersModuleProps) {
  const [subTab, setSubTab] = useState<NumberSubTab>('kenal');
  const [selectedValue, setSelectedValue] = useState(1);
  const [countedIndices, setCountedIndices] = useState<number[]>([]);

  // Matching count state
  const [matchIndex, setMatchIndex] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Simple addition & subtraction state
  const [mathSeed, setMathSeed] = useState(0);
  const [mathFeedback, setMathFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const currentNumber = NUMBER_ITEMS.find((n) => n.value === selectedValue) ?? NUMBER_ITEMS[0];

  const matchTarget = useMemo(() => {
    const pool = NUMBER_ITEMS.slice(0, 10);
    return pool[matchIndex % pool.length];
  }, [matchIndex]);

  const matchOptions = useMemo(() => {
    const vals = new Set<number>([matchTarget.value]);
    const offsets = [1, -1, 2, -2, 3];
    for (const off of offsets) {
      if (vals.size >= 4) break;
      const cand = matchTarget.value + off;
      if (cand >= 1 && cand <= 12) vals.add(cand);
    }
    return Array.from(vals).sort((a, b) => a - b);
  }, [matchTarget.value]);

  const mathProblem = useMemo(() => generateSimpleMathProblem(mathSeed), [mathSeed]);

  const handleSelectNumber = (value: number) => {
    setSelectedValue(value);
    setCountedIndices([]);
    const item = NUMBER_ITEMS.find((n) => n.value === value);
    if (!item) return;
    onSpeak(`Angka ${item.value}, dibaca ${item.word}. Ayo hitung ${item.value} ${item.objectName}!`, 'sapa');
    if (!masteredNumbers.includes(item.value)) {
      onRecordEvent({
        topic: 'angka',
        label: `Mengenal angka ${item.value} (${item.word})`,
        success: true,
        stars: 1,
        masteredNumber: item.value,
      });
    }
  };

  const handleTapObjectToCount = (idx: number) => {
    const next = countedIndices.includes(idx)
      ? countedIndices
      : [...countedIndices, idx];
    setCountedIndices(next);
    const countWord = NUMBER_ITEMS[next.length - 1]?.word ?? String(next.length);
    if (next.length === currentNumber.value) {
      onSpeak(
        `${countWord}! Hebat, semuanya ada ${currentNumber.value} ${currentNumber.objectName}!`,
        'pujian',
      );
      onRecordEvent({
        topic: 'angka',
        label: `Menghitung ${currentNumber.value} ${currentNumber.objectName}`,
        success: true,
        stars: 1,
        masteredNumber: currentNumber.value,
      });
    } else {
      onSpeak(countWord, 'semangat');
    }
  };

  const handleAnswerMatch = (chosen: number) => {
    if (chosen === matchTarget.value) {
      setMatchFeedback('correct');
      onSpeak(
        `${pickRandomPraise(chosen + matchIndex)} Jumlahnya benar, ada ${matchTarget.value} ${matchTarget.objectName}!`,
        'pujian',
      );
      onRecordEvent({
        topic: 'angka',
        label: `Mencocokkan angka ${matchTarget.value} dengan ${matchTarget.objectName}`,
        success: true,
        stars: 2,
        masteredNumber: matchTarget.value,
      });
    } else {
      setMatchFeedback('wrong');
      onSpeak(
        `${pickRandomHint(chosen)} Yuk hitung pelan-pelan gambar ${matchTarget.objectName} satu per satu ya!`,
        'petunjuk',
      );
      onRecordEvent({
        topic: 'angka',
        label: `Mencocokkan angka ${matchTarget.value}`,
        success: false,
        completedActivity: false,
      });
    }
  };

  const handleAnswerMath = (chosen: number) => {
    if (chosen === mathProblem.answer) {
      setMathFeedback('correct');
      onSpeak(
        `${pickRandomPraise(mathSeed + chosen)} Benar sekali, jawabannya ${mathProblem.answer}!`,
        'pujian',
      );
      onRecordEvent({
        topic: 'angka',
        label: `Menghitung ${mathProblem.left} ${mathProblem.operator} ${mathProblem.right} = ${mathProblem.answer}`,
        success: true,
        stars: 2,
        masteredNumber: mathProblem.answer > 0 ? mathProblem.answer : undefined,
      });
    } else {
      setMathFeedback('wrong');
      onSpeak(
        `Yuk coba lagi! Hitung jumlah ${mathProblem.objectName} yang tersisa atau digabungkan di layar ya.`,
        'petunjuk',
      );
      onRecordEvent({
        topic: 'angka',
        label: `Latihan ${mathProblem.left} ${mathProblem.operator} ${mathProblem.right}`,
        success: false,
        completedActivity: false,
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-mode Switcher */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih latihan angka">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'kenal'}
          onClick={() => {
            setSubTab('kenal');
            onSpeak('Ayo mengenal angka 1 sampai 20 dan menghitung gambarnya!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'kenal'
              ? 'bg-[#087C3B] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Hash className="h-4 w-4" aria-hidden="true" />
          <span>Kenal Angka 1–20</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'cocokkan'}
          onClick={() => {
            setSubTab('cocokkan');
            setMatchFeedback('idle');
            onSpeak(`Ayo hitung ada berapa ${matchTarget.objectName}, lalu pilih angkanya!`, 'semangat');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'cocokkan'
              ? 'bg-[#08A9EF] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Cocokkan Angka & Benda</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'hitung'}
          onClick={() => {
            setSubTab('hitung');
            setMathFeedback('idle');
            onSpeak(mathProblem.promptText, 'semangat');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'hitung'
              ? 'bg-[#F58220] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>Tambah & Kurang</span>
        </button>
      </div>

      {/* SUB-TAB 1: KENAL 1–20 + TAP TO COUNT */}
      {subTab === 'kenal' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
            <div
              className="lg:col-span-5 rounded-3xl border-2 border-[#DCE8DF] p-6 text-center shadow-sm flex flex-col items-center justify-center gap-3 dark:border-[#244536]"
              style={{ backgroundColor: currentNumber.colorBg }}
            >
              <span
                className="font-display text-8xl sm:text-9xl font-extrabold leading-none font-mono-tabular"
                style={{ color: currentNumber.colorAccent }}
              >
                {currentNumber.value}
              </span>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B]">
                {currentNumber.word}
              </p>
              <p className="text-sm font-bold text-[#3B5246]">
                {currentNumber.value} {currentNumber.objectName}
              </p>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    `Angka ${currentNumber.value}, dibaca ${currentNumber.word}. Ada ${currentNumber.value} ${currentNumber.objectName}.`,
                    'sapa',
                  )
                }
                className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#087C3B] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#06612D]"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                <span>Dengarkan Angka {currentNumber.value}</span>
              </button>
            </div>

            <div className="lg:col-span-7 rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 dark:border-[#244536] dark:bg-[#10211A]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    Ketuk Gambar untuk Menghitung!
                  </h3>
                  <p className="text-xs font-medium text-[#4A5D54] dark:text-[#A2BCB0]">
                    Sentuh setiap {currentNumber.objectName} satu per satu ({countedIndices.length} / {currentNumber.value})
                  </p>
                </div>
                {countedIndices.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCountedIndices([])}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#DCE4DF] px-3 py-1.5 text-xs font-bold text-[#4A5D54] hover:bg-[#FFF8E8]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Ulangi
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 py-3">
                {Array.from({ length: currentNumber.value }).map((_, idx) => {
                  const countedOrder = countedIndices.indexOf(idx);
                  const isCounted = countedOrder !== -1;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTapObjectToCount(idx)}
                      aria-label={`Hitung ${currentNumber.objectName} ke ${idx + 1}`}
                      className={`relative flex h-16 w-16 sm:h-18 sm:w-18 items-center justify-center rounded-2xl border-2 text-3xl sm:text-4xl transition-transform ${
                        isCounted
                          ? 'scale-105 border-[#087C3B] bg-[#DCFCE7] shadow-sm'
                          : 'border-[#E2E8E5] bg-[#FFFDF6] hover:scale-105 hover:border-[#FFC51B] dark:border-[#244536] dark:bg-[#12261E]'
                      }`}
                    >
                      <span aria-hidden="true">{currentNumber.emoji}</span>
                      {isCounted && (
                        <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#087C3B] font-mono-tabular text-xs font-extrabold text-white shadow-xs">
                          {countedOrder + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {countedIndices.length === currentNumber.value && (
                <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#DCFCE7] px-4 py-2.5 text-sm font-extrabold text-[#087C3B]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Hore! Semuanya ada {currentNumber.value} {currentNumber.objectName}!</span>
                </div>
              )}
            </div>
          </div>

          {/* 1–20 Big Number Grid */}
          <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-4 sm:p-5 shadow-sm space-y-3 dark:border-[#244536] dark:bg-[#10211A]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Pilih Angka 1 sampai 20
              </h3>
              <span className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
                {masteredNumbers.length} / 20 angka dikuasai
              </span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {NUMBER_ITEMS.map((item) => {
                const isSelected = item.value === selectedValue;
                const isDone = masteredNumbers.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSelectNumber(item.value)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl border-2 font-mono-tabular text-xl font-extrabold transition-transform hover:scale-105 ${
                      isSelected
                        ? 'border-[#087C3B] bg-[#087C3B] text-white shadow-md scale-105'
                        : isDone
                          ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#10281B] dark:border-[#245C3E] dark:bg-[#153024] dark:text-[#EDF5F0]'
                          : 'border-[#E2E8E5] bg-[#FFFDF6] text-[#10281B] hover:border-[#FFC51B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
                    }`}
                  >
                    {item.value}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: MATCHING COUNT */}
      {subTab === 'cocokkan' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-8 shadow-sm space-y-6 dark:border-[#244536] dark:bg-[#10211A]">
          <div className="text-center space-y-1">
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Ada Berapa {matchTarget.objectName} di Kotak Ini?
            </h3>
            <p className="text-sm text-[#4A5D54] dark:text-[#A2BCB0]">
              Hitung gambar di bawah lalu ketuk angka yang tepat!
            </p>
          </div>

          <div
            className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-4 rounded-3xl border-2 border-[#BAE6FD] p-6 sm:p-8"
            style={{ backgroundColor: matchTarget.colorBg }}
          >
            {Array.from({ length: matchTarget.value }).map((_, idx) => (
              <span
                key={idx}
                className="text-5xl sm:text-6xl leading-none drop-shadow-xs select-none"
                role="img"
                aria-label={matchTarget.objectName}
              >
                {matchTarget.emoji}
              </span>
            ))}
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4 gap-3">
            {matchOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswerMatch(opt)}
                className="min-h-[72px] rounded-3xl border-2 border-[#DCE8DF] bg-[#FFFDF6] font-display font-mono-tabular text-4xl font-extrabold text-[#10281B] shadow-xs transition-transform hover:scale-105 hover:border-[#08A9EF] hover:bg-[#E0F2FE] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              >
                {opt}
              </button>
            ))}
          </div>

          {matchFeedback !== 'idle' && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <p
                className={`font-display text-base font-extrabold ${
                  matchFeedback === 'correct' ? 'text-[#087C3B]' : 'text-[#C2410C]'
                }`}
              >
                {matchFeedback === 'correct'
                  ? `Hore! Benar sekali, ada ${matchTarget.value} ${matchTarget.objectName}! (+2 Bintang)`
                  : 'Yuk hitung pelan-pelan lagi ya!'}
              </p>
              {matchFeedback === 'correct' && (
                <button
                  type="button"
                  onClick={() => {
                    setMatchIndex((i) => i + 1);
                    setMatchFeedback('idle');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#087C3B] px-5 py-2 text-sm font-extrabold text-white shadow-sm hover:bg-[#06612D]"
                >
                  Soal Berikutnya
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: SIMPLE ADDITION & SUBTRACTION */}
      {subTab === 'hitung' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-8 shadow-sm space-y-6 dark:border-[#244536] dark:bg-[#10211A]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                {mathProblem.operator === '+' ? 'Penjumlahan Sederhana' : 'Pengurangan Sederhana'}
              </h3>
              <p className="text-sm text-[#4A5D54] dark:text-[#A2BCB0]">
                {mathProblem.promptText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(mathProblem.promptText, 'semangat')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#08A9EF] px-4 py-2 text-xs font-extrabold text-white"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              Bacakan Soal
            </button>
          </div>

          {/* Visual Object Equation Stage */}
          <div className="rounded-3xl border-2 border-[#FED7AA] bg-[#FFFBEB] p-5 sm:p-6 dark:border-[#5C3D18] dark:bg-[#1F1810]">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              {/* Left Group */}
              <div className="rounded-2xl bg-white p-4 text-center shadow-xs min-w-[140px] dark:bg-[#12261E]">
                <div className="flex flex-wrap justify-center gap-1.5 max-w-[180px] mx-auto">
                  {Array.from({ length: mathProblem.left }).map((_, idx) => {
                    const isRemoved =
                      mathProblem.operator === '-' &&
                      idx >= mathProblem.left - mathProblem.right;
                    return (
                      <span
                        key={idx}
                        className={`text-3xl sm:text-4xl transition-opacity ${
                          isRemoved ? 'opacity-25 line-through grayscale' : ''
                        }`}
                      >
                        {mathProblem.emoji}
                      </span>
                    );
                  })}
                </div>
                <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  {mathProblem.left}
                </p>
              </div>

              {/* Operator */}
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F58220] font-display text-3xl font-extrabold text-white shadow-xs">
                {mathProblem.operator}
              </span>

              {/* Right Group */}
              <div className="rounded-2xl bg-white p-4 text-center shadow-xs min-w-[140px] dark:bg-[#12261E]">
                <div className="flex flex-wrap justify-center gap-1.5 max-w-[180px] mx-auto">
                  {Array.from({ length: mathProblem.right }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`text-3xl sm:text-4xl ${
                        mathProblem.operator === '-' ? 'opacity-50' : ''
                      }`}
                    >
                      {mathProblem.emoji}
                    </span>
                  ))}
                </div>
                <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  {mathProblem.right}
                </p>
              </div>

              <span className="font-display text-3xl font-extrabold text-[#4A5D54]">=</span>

              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-dashed border-[#087C3B] bg-white font-display font-mono-tabular text-4xl font-extrabold text-[#087C3B] dark:bg-[#12261E]">
                {mathFeedback === 'correct' ? mathProblem.answer : '?'}
              </div>
            </div>
          </div>

          {/* Answer Options */}
          <div className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4 gap-3">
            {mathProblem.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswerMath(opt)}
                className="min-h-[68px] rounded-3xl border-2 border-[#DCE8DF] bg-[#FFFDF6] font-display font-mono-tabular text-4xl font-extrabold text-[#10281B] shadow-xs transition-transform hover:scale-105 hover:border-[#F58220] hover:bg-[#FFF7ED] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              >
                {opt}
              </button>
            ))}
          </div>

          {mathFeedback !== 'idle' && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <p
                className={`font-display text-base font-extrabold ${
                  mathFeedback === 'correct' ? 'text-[#087C3B]' : 'text-[#C2410C]'
                }`}
              >
                {mathFeedback === 'correct'
                  ? `Benar sekali! ${mathProblem.left} ${mathProblem.operator} ${mathProblem.right} = ${mathProblem.answer} (+2 Bintang)`
                  : 'Hampir benar! Yuk hitung lagi gambarnya bersama Kak Alma.'}
              </p>
              {mathFeedback === 'correct' && (
                <button
                  type="button"
                  onClick={() => {
                    setMathSeed((s) => s + 1);
                    setMathFeedback('idle');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#087C3B] px-5 py-2 text-sm font-extrabold text-white shadow-sm hover:bg-[#06612D]"
                >
                  Soal Berikutnya
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
