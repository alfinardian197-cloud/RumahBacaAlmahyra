import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Eraser, Sparkles, Volume2 } from 'lucide-react';
import { ALPHABET_ITEMS, type AlphabetItem } from '../../data/earlyLearningData';
import type { EarlyLearningEvent } from '../../utils/earlyLearning';

interface AlphabetModuleProps {
  masteredLetters: string[];
  tracedLetters: string[];
  onSpeak: (text: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onRecordEvent: (event: EarlyLearningEvent) => void;
}

const TRACE_COLORS = ['#087C3B', '#08A9EF', '#F58220', '#EC4899', '#7C3AED'];

export function AlphabetModule({
  masteredLetters,
  tracedLetters,
  onSpeak,
  onRecordEvent,
}: AlphabetModuleProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [traceMode, setTraceMode] = useState<'upper' | 'lower'>('upper');
  const [strokeColor, setStrokeColor] = useState(TRACE_COLORS[0]);
  const [strokePoints, setStrokePoints] = useState(0);
  const [traceCelebrated, setTraceCelebrated] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const current: AlphabetItem = ALPHABET_ITEMS[selectedIndex];
  const displayTraceChar = traceMode === 'upper' ? current.letter : current.lower;

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokePoints(0);
    setTraceCelebrated(false);
  };

  useEffect(() => {
    clearCanvas();
  }, [selectedIndex, traceMode]);

  const handleSelectLetter = (index: number) => {
    setSelectedIndex(index);
    const item = ALPHABET_ITEMS[index];
    onSpeak(item.pronunciationCue, 'sapa');
    if (!masteredLetters.includes(item.letter)) {
      onRecordEvent({
        topic: 'huruf',
        label: `Mengenal huruf ${item.letter} (${item.word})`,
        success: true,
        stars: 1,
        masteredLetter: item.letter,
      });
    }
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPointRef.current = pt;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    setStrokePoints((p) => p + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasPoint(e);
    const prev = lastPointRef.current;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && prev) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPointRef.current = pt;
    setStrokePoints((p) => p + 1);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleFinishTracing = () => {
    if (strokePoints < 4) {
      onSpeak(
        `Yuk tebalkan dulu garis huruf ${displayTraceChar} di kotak putih dengan jari atau mouse ya!`,
        'petunjuk',
      );
      return;
    }
    setTraceCelebrated(true);
    onSpeak(
      `Hebat sekali! Kamu berhasil menebalkan huruf ${current.letter}, untuk ${current.word}! Bintangmu bertambah!`,
      'pujian',
    );
    onRecordEvent({
      topic: 'huruf',
      label: `Menebalkan huruf ${current.letter}${current.lower} (${current.word})`,
      success: true,
      stars: 2,
      masteredLetter: current.letter,
      tracedLetter: current.letter,
    });
  };

  return (
    <div className="space-y-6">
      {/* Main Interactive Letter Stage & Tracing Canvas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        {/* Left: Letter Card + Illustration + Voice */}
        <div
          className="lg:col-span-6 rounded-3xl border-2 border-[#DCE8DF] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-5 dark:border-[#244536]"
          style={{ backgroundColor: current.colorBg }}
        >
          <div className="flex items-center justify-between gap-3">
            <span
              className="font-display text-sm font-extrabold"
              style={{ color: current.colorAccent }}
            >
              Huruf {selectedIndex + 1} dari 26
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Huruf sebelumnya"
                onClick={() =>
                  handleSelectLetter(
                    (selectedIndex - 1 + ALPHABET_ITEMS.length) % ALPHABET_ITEMS.length,
                  )
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#10281B] shadow-xs hover:scale-105"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Huruf berikutnya"
                onClick={() => handleSelectLetter((selectedIndex + 1) % ALPHABET_ITEMS.length)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#10281B] shadow-xs hover:scale-105"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* Uppercase + Lowercase Big Display */}
            <div className="rounded-3xl bg-white/95 p-5 text-center shadow-xs space-y-2">
              <div className="flex items-baseline justify-center gap-2">
                <span
                  className="font-display text-7xl sm:text-8xl font-extrabold leading-none"
                  style={{ color: current.colorAccent }}
                >
                  {current.letter}
                </span>
                <span className="font-display text-6xl sm:text-7xl font-extrabold leading-none text-[#10281B]">
                  {current.lower}
                </span>
              </div>
              <p className="text-xs font-bold text-[#4A5D54]">
                Kapital ({current.letter}) · Kecil ({current.lower})
              </p>
            </div>

            {/* Matching Picture Card */}
            <div className="rounded-3xl bg-white/95 p-5 text-center shadow-xs space-y-2">
              <div className="text-7xl leading-none select-none" role="img" aria-label={current.word}>
                {current.emoji}
              </div>
              <p className="font-display text-2xl font-extrabold text-[#10281B]">
                {current.word}
              </p>
              <p className="text-xs font-bold text-[#4A5D54]">{current.syllableDisplay}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSpeak(current.pronunciationCue, 'sapa')}
              className="flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#087C3B] px-5 py-3 text-base font-extrabold text-white shadow-sm transition-transform hover:scale-[1.02] hover:bg-[#06612D]"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              <span>Ucapkan Huruf {current.letter}</span>
            </button>
            {tracedLetters.includes(current.letter) && (
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#087C3B]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Sudah Ditebalkan
              </span>
            )}
          </div>
        </div>

        {/* Right: Interactive Letter Tracing Pad */}
        <div className="lg:col-span-6 rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 dark:border-[#244536] dark:bg-[#10211A]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Latihan Menebalkan Huruf
              </h3>
              <p className="text-xs font-medium text-[#4A5D54] dark:text-[#A2BCB0]">
                Tarik jari atau mouse mengikuti garis putus-putus huruf {displayTraceChar}
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-[#FFF8E8] p-1 dark:bg-[#152B22]">
              <button
                type="button"
                onClick={() => setTraceMode('upper')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  traceMode === 'upper'
                    ? 'bg-[#087C3B] text-white'
                    : 'text-[#4A5D54] dark:text-[#A2BCB0]'
                }`}
              >
                Besar ({current.letter})
              </button>
              <button
                type="button"
                onClick={() => setTraceMode('lower')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  traceMode === 'lower'
                    ? 'bg-[#087C3B] text-white'
                    : 'text-[#4A5D54] dark:text-[#A2BCB0]'
                }`}
              >
                Kecil ({current.lower})
              </button>
            </div>
          </div>

          {/* Interactive Canvas with Dotted Guide Letter */}
          <div className="relative mx-auto w-full max-w-[360px] h-[230px] rounded-3xl border-2 border-dashed border-[#A7D7B9] bg-[#FFFDF8] overflow-hidden select-none touch-none">
            {/* Guide Letter SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 230"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <line x1="20" y1="60" x2="340" y2="60" stroke="#E2E8F0" strokeDasharray="6 6" />
              <line x1="20" y1="175" x2="340" y2="175" stroke="#CBD5E1" strokeWidth="2" />
              <text
                x="180"
                y="170"
                textAnchor="middle"
                fontFamily="Fredoka, Nunito, sans-serif"
                fontSize="165"
                fontWeight="700"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="4"
                strokeDasharray="9 8"
              >
                {displayTraceChar}
              </text>
            </svg>

            <canvas
              ref={canvasRef}
              width={360}
              height={230}
              data-testid="letter-trace-canvas"
              aria-label={`Kanvas menebalkan huruf ${displayTraceChar}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative z-10 h-full w-full cursor-crosshair touch-none"
            />
          </div>

          {/* Color swatches & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2" role="group" aria-label="Pilih warna kuas">
              {TRACE_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Warna kuas ${hex}`}
                  onClick={() => setStrokeColor(hex)}
                  className={`h-9 w-9 rounded-full border-2 transition-transform ${
                    strokeColor === hex
                      ? 'scale-110 border-[#10281B] ring-2 ring-[#FFC51B]'
                      : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#DCE4DF] bg-white px-3.5 py-2 text-xs font-extrabold text-[#3B5246] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#DCECE4]"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                <span>Hapus</span>
              </button>

              <button
                type="button"
                onClick={handleFinishTracing}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#F58220] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm transition-transform hover:scale-[1.02] hover:bg-[#D96D12]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{traceCelebrated ? 'Hebat! +2 Bintang' : 'Selesai Menebalkan'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Big Friendly A-Z Selector Grid */}
      <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-4 sm:p-5 shadow-sm space-y-3 dark:border-[#244536] dark:bg-[#10211A]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Pilih Huruf A sampai Z
          </h3>
          <span className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
            {new Set([...masteredLetters, ...tracedLetters]).size} / 26 huruf sudah dipelajari
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-13 gap-2">
          {ALPHABET_ITEMS.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            const isDone =
              masteredLetters.includes(item.letter) || tracedLetters.includes(item.letter);
            return (
              <button
                key={item.letter}
                type="button"
                onClick={() => handleSelectLetter(idx)}
                aria-pressed={isSelected}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 px-1 transition-transform hover:scale-105 ${
                  isSelected
                    ? 'border-[#087C3B] bg-[#087C3B] text-white shadow-md scale-105'
                    : isDone
                      ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#10281B] dark:border-[#245C3E] dark:bg-[#153024] dark:text-[#EDF5F0]'
                      : 'border-[#E2E8E5] bg-[#FFFDF6] text-[#10281B] hover:border-[#FFC51B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
                }`}
              >
                <span className="font-display text-xl font-extrabold leading-none">
                  {item.letter}
                  <span className="text-sm opacity-80">{item.lower}</span>
                </span>
                <span className="mt-1 text-base leading-none" aria-hidden="true">
                  {item.emoji}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
