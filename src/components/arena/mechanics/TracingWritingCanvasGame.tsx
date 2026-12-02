import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { CheckCircle2, ChevronRight, Eraser, Eye, RotateCcw, Volume2 } from 'lucide-react';
import {
  DIFFICULTY_META,
  POSITIVE_PRAISE_PHRASES,
  type ArenaDifficulty,
} from '../../../utils/arenaEngine';
import {
  playHintSound,
  playSuccessSound,
  playTapSound,
  speakIndonesian,
} from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';

interface TracingPrompt {
  id: string;
  displayText: string;
  speechText: string;
  hint: string;
  kind: 'text' | 'line-straight' | 'line-wave' | 'line-zigzag' | 'shape-circle' | 'shape-triangle' | 'shape-square';
}

interface TracingWritingCanvasGameProps {
  variant: string; // 'trace-uppercase' | 'trace-lowercase' | 'trace-numbers' | 'trace-words' | 'trace-lines-shapes'
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

const CRAYON_COLORS = [
  { name: 'Hijau Almahyra', hex: '#087C3B' },
  { name: 'Biru Langit', hex: '#0284C7' },
  { name: 'Merah Ceria', hex: '#EF4444' },
  { name: 'Oranye Hangat', hex: '#F58220' },
  { name: 'Ungu Manis', hex: '#9333EA' },
];

export function TracingWritingCanvasGame({
  variant,
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: TracingWritingCanvasGameProps) {
  const meta = DIFFICULTY_META[difficulty];
  const prompts = useMemo<TracingPrompt[]>(() => {
    const count = meta.roundsCount;
    if (variant === 'trace-lowercase') {
      const letters = ['a', 'b', 'c', 'd', 'e', 'm', 'n', 'o', 's', 'k'];
      return letters.slice(0, count).map((ch) => ({
        id: `low-${ch}`,
        displayText: ch,
        speechText: `Ayo tebalkan huruf kecil ${ch}!`,
        hint: `Ikuti garis putus-putus huruf kecil "${ch}" dengan rapi.`,
        kind: 'text',
      }));
    }
    if (variant === 'trace-numbers') {
      const nums = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
      return nums.slice(0, count).map((n) => ({
        id: `num-${n}`,
        displayText: n,
        speechText: `Ayo tebalkan angka ${n}!`,
        hint: `Tarik jari dari atas ke bawah mengikuti garis angka ${n}.`,
        kind: 'text',
      }));
    }
    if (variant === 'trace-words') {
      const words = [
        { w: 'IBU', s: 'ibu' },
        { w: 'BOLA', s: 'bola' },
        { w: 'APEL', s: 'apel' },
        { w: 'BUKU', s: 'buku' },
        { w: 'MATA', s: 'mata' },
        { w: 'KAKI', s: 'kaki' },
      ];
      return words.slice(0, count).map((item) => ({
        id: `word-${item.w}`,
        displayText: item.w,
        speechText: `Ayo tebalkan kata ${item.s}!`,
        hint: `Tebalkan setiap huruf kata "${item.w}" dari kiri ke kanan.`,
        kind: 'text',
      }));
    }
    if (variant === 'trace-lines-shapes') {
      const shapes: TracingPrompt[] = [
        { id: 'ls-1', displayText: 'Garis Lurus', speechText: 'Tarik garis lurus dari kiri ke kanan!', hint: 'Ikuti garis lurus putus-putus dari kiri ke kanan.', kind: 'line-straight' },
        { id: 'ls-2', displayText: 'Garis Gelombang', speechText: 'Ikuti garis gelombang naik turun seperti ombak laut!', hint: 'Tarik jari mengikuti ombak naik dan turun.', kind: 'line-wave' },
        { id: 'ls-3', displayText: 'Garis Zig-Zag', speechText: 'Ayo tebalkan garis zig-zag seperti gunung!', hint: 'Naik dan turun mengikuti puncak zig-zag.', kind: 'line-zigzag' },
        { id: 'ls-4', displayText: 'Lingkaran', speechText: 'Ayo gambar bentuk lingkaran bulat!', hint: 'Tarik jari memutar membentuk lingkaran penuh.', kind: 'shape-circle' },
        { id: 'ls-5', displayText: 'Segitiga', speechText: 'Ayo gambar bentuk segitiga dengan tiga sisi!', hint: 'Ikuti tiga sisi lurus membentuk segitiga.', kind: 'shape-triangle' },
        { id: 'ls-6', displayText: 'Persegi', speechText: 'Ayo gambar bentuk persegi empat sisi!', hint: 'Tarik empat garis membentuk kotak persegi.', kind: 'shape-square' },
      ];
      return shapes.slice(0, count);
    }
    const uppers = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    return uppers.slice(0, count).map((ch) => ({
      id: `up-${ch}`,
      displayText: ch,
      speechText: `Ayo tebalkan huruf besar ${ch}!`,
      hint: `Ikuti garis putus-putus huruf kapital "${ch}".`,
      kind: 'text',
    }));
  }, [meta.roundsCount, variant]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const [idx, setIdx] = useState(0);
  const [inkColor, setInkColor] = useState(CRAYON_COLORS[0].hex);
  const [strokePoints, setStrokePoints] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [showDemo, setShowDemo] = useState(false);

  const current = prompts[idx];

  const drawGuideLayer = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, item: TracingPrompt) => {
      ctx.clearRect(0, 0, width, height);

      // Notebook paper background lines
      ctx.save();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      [height * 0.25, height * 0.5, height * 0.75].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(width - 20, y);
        ctx.stroke();
      });
      ctx.restore();

      // Dotted guide
      ctx.save();
      ctx.strokeStyle = '#94A3B8';
      ctx.fillStyle = '#CBD5E1';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([12, 12]);

      if (item.kind === 'text') {
        const fontSize = item.displayText.length >= 4 ? 105 : item.displayText.length >= 2 ? 140 : 185;
        ctx.font = `800 ${fontSize}px "Fredoka", "Nunito", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 8]);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
        ctx.fillText(item.displayText, width / 2, height / 2 + 6);
        ctx.strokeStyle = '#64748B';
        ctx.strokeText(item.displayText, width / 2, height / 2 + 6);
      } else if (item.kind === 'line-straight') {
        ctx.beginPath();
        ctx.moveTo(60, height / 2);
        ctx.lineTo(width - 60, height / 2);
        ctx.stroke();
      } else if (item.kind === 'line-wave') {
        ctx.beginPath();
        ctx.moveTo(50, height / 2);
        for (let x = 50; x <= width - 50; x += 10) {
          const y = height / 2 + Math.sin((x - 50) * 0.03) * 58;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (item.kind === 'line-zigzag') {
        ctx.beginPath();
        const step = (width - 100) / 4;
        ctx.moveTo(50, height * 0.72);
        ctx.lineTo(50 + step, height * 0.28);
        ctx.lineTo(50 + step * 2, height * 0.72);
        ctx.lineTo(50 + step * 3, height * 0.28);
        ctx.lineTo(50 + step * 4, height * 0.72);
        ctx.stroke();
      } else if (item.kind === 'shape-circle') {
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.34, 0, Math.PI * 2);
        ctx.stroke();
      } else if (item.kind === 'shape-triangle') {
        ctx.beginPath();
        ctx.moveTo(width / 2, height * 0.16);
        ctx.lineTo(width * 0.76, height * 0.82);
        ctx.lineTo(width * 0.24, height * 0.82);
        ctx.closePath();
        ctx.stroke();
      } else if (item.kind === 'shape-square') {
        const size = Math.min(width, height) * 0.62;
        ctx.strokeRect((width - size) / 2, (height - size) / 2, size, size);
      }
      ctx.restore();
    },
    [],
  );

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGuideLayer(ctx, canvas.width, canvas.height, current);
    setStrokePoints(0);
  }, [current, drawGuideLayer]);

  useEffect(() => {
    resetCanvas();
    if (current) {
      speakIndonesian(current.speechText, { muted, mood: 'sapa' });
    }
  }, [idx, current, muted, resetCanvas]);

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pos = getCoords(e);
    lastPosRef.current = pos;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.fillStyle = inkColor;
      ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    setStrokePoints((p) => p + 1);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !lastPosRef.current) return;
    const pos = getCoords(e);
    ctx.save();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.restore();
    lastPosRef.current = pos;
    setStrokePoints((p) => p + 1);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  const handleShowExample = () => {
    playTapSound(muted);
    setShowDemo(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas && current) {
      ctx.save();
      ctx.strokeStyle = '#F58220';
      ctx.lineWidth = 6;
      ctx.setLineDash([]);
      if (current.kind === 'text') {
        const fontSize = current.displayText.length >= 4 ? 105 : current.displayText.length >= 2 ? 140 : 185;
        ctx.font = `800 ${fontSize}px "Fredoka", "Nunito", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(current.displayText, canvas.width / 2, canvas.height / 2 + 6);
      } else {
        drawGuideLayer(ctx, canvas.width, canvas.height, current);
      }
      ctx.restore();
    }
    onMascotSpeak(`Lihat contoh garis oranye ini ya! Sekarang giliranmu menebalkan ${current?.displayText}.`, 'petunjuk');
    window.setTimeout(() => {
      setShowDemo(false);
    }, 1100);
  };

  const handleCheckAndNext = () => {
    if (strokePoints < 8) {
      playHintSound(muted);
      onMascotSpeak('Yuk goreskan krayonmu di atas garis putus-putus dulu sebelum lanjut!', 'petunjuk');
      return;
    }

    playSuccessSound(muted);
    const nextCompleted = completedSteps + 1;
    setCompletedSteps(nextCompleted);
    const praise = POSITIVE_PRAISE_PHRASES[idx % POSITIVE_PRAISE_PHRASES.length];
    onMascotSpeak(`${praise} Tulisan ${current?.displayText} rapi sekali!`, 'pujian');

    if (idx + 1 >= prompts.length) {
      onFinish({
        score: nextCompleted,
        maxScore: prompts.length,
        summaryText: `Kamu berhasil menebalkan ${prompts.length} latihan menulis dengan rapi!`,
      });
    } else {
      setIdx((prev) => prev + 1);
    }
  };

  if (!current) return null;

  return (
    <div className="space-y-4">
      {/* Header Prompt & Crayon Palette */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
            Latihan {idx + 1} dari {prompts.length}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Tebalkan: {current.displayText}
          </h3>
          <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">{current.hint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CRAYON_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                playTapSound(muted);
                setInkColor(c.hex);
              }}
              aria-label={`Pilih krayon warna ${c.name}`}
              aria-pressed={inkColor === c.hex}
              className={`h-9 w-9 rounded-full border-2 transition-transform ${
                inkColor === c.hex ? 'scale-115 border-[#10281B] ring-2 ring-[#FFC51B]' : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      {/* Interactive Touch & Mouse Tracing Canvas */}
      <div className="overflow-hidden rounded-3xl border-2 border-[#BBF7D0] bg-[#FFFDF8] p-2 shadow-inner dark:border-[#245C3E]">
        <canvas
          ref={canvasRef}
          width={680}
          height={300}
          data-testid="arena-tracing-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-[230px] sm:h-[280px] w-full cursor-crosshair touch-none rounded-2xl bg-white"
        />
      </div>

      {/* Required Action Controls: Ulangi, Hapus, Contoh, Dengar, Berikutnya */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTapSound(muted);
              resetCanvas();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-3.5 py-2 text-xs font-extrabold text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#132920] dark:text-[#EDF5F0]"
          >
            <Eraser className="h-4 w-4 text-rose-500" aria-hidden="true" />
            Hapus
          </button>

          <button
            type="button"
            onClick={() => {
              playTapSound(muted);
              resetCanvas();
              speakIndonesian(current.speechText, { muted, mood: 'sapa' });
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-3.5 py-2 text-xs font-extrabold text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#132920] dark:text-[#EDF5F0]"
          >
            <RotateCcw className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            Ulangi
          </button>

          <button
            type="button"
            onClick={handleShowExample}
            disabled={showDemo}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#FFF2CC] px-3.5 py-2 text-xs font-extrabold text-[#7C4A03] hover:bg-[#FDE68A] disabled:opacity-60"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Contoh
          </button>

          <button
            type="button"
            onClick={() => speakIndonesian(current.speechText, { muted, mood: 'sapa' })}
            aria-label="Bacakan perintah menulis"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2 text-xs font-extrabold text-[#087C3B] dark:border-[#245C3E] dark:bg-[#132920] dark:text-[#6EE7B7]"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Suara
          </button>
        </div>

        <button
          type="button"
          onClick={handleCheckAndNext}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-[#06612D]"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{idx + 1 >= prompts.length ? 'Selesai Menulis' : 'Berikutnya'}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
