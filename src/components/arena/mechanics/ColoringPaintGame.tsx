import { useRef, useState, type PointerEvent } from 'react';
import { CheckCircle2, Eraser, Palette, Paintbrush } from 'lucide-react';
import { ARENA_COLORS } from '../../../data/arenaCatalogData';
import { playSuccessSound, playTapSound, speakIndonesian } from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';

interface ColoringPaintGameProps {
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

export function ColoringPaintGame({
  muted,
  onMascotSpeak,
  onFinish,
}: ColoringPaintGameProps) {
  const [mode, setMode] = useState<'mewarnai' | 'lukis'>('mewarnai');
  const [selectedColor, setSelectedColor] = useState(ARENA_COLORS[0]);
  const [fills, setFills] = useState<Record<string, string>>({
    atap: '#F8FAFC',
    dinding: '#F8FAFC',
    pintu: '#F8FAFC',
    jendela: '#F8FAFC',
    matahari: '#F8FAFC',
    awan: '#F8FAFC',
    pohon: '#F8FAFC',
  });
  const [coloredCount, setColoredCount] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [paintStrokes, setPaintStrokes] = useState(0);

  const handleFillPart = (partKey: string, partName: string) => {
    playTapSound(muted);
    setFills((prev) => {
      const wasBlank = prev[partKey] === '#F8FAFC';
      if (wasBlank) setColoredCount((c) => c + 1);
      return { ...prev, [partKey]: selectedColor.hex };
    });
    speakIndonesian(`${partName} berwarna ${selectedColor.name}!`, { muted, mood: 'pujian' });
  };

  const getPos = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastRef.current = getPos(e);
    setPaintStrokes((s) => s + 1);
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.strokeStyle = selectedColor.hex;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lastRef.current.x, lastRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastRef.current = pos;
    setPaintStrokes((s) => s + 1);
  };

  const onUp = () => {
    drawingRef.current = false;
    lastRef.current = null;
  };

  const handleReset = () => {
    playTapSound(muted);
    if (mode === 'mewarnai') {
      setFills({
        atap: '#F8FAFC',
        dinding: '#F8FAFC',
        pintu: '#F8FAFC',
        jendela: '#F8FAFC',
        matahari: '#F8FAFC',
        awan: '#F8FAFC',
        pohon: '#F8FAFC',
      });
      setColoredCount(0);
    } else {
      const c = canvasRef.current;
      const ctx = c?.getContext('2d');
      if (c && ctx) ctx.clearRect(0, 0, c.width, c.height);
      setPaintStrokes(0);
    }
  };

  const handleFinishArtwork = () => {
    if (mode === 'mewarnai' && coloredCount < 3) {
      onMascotSpeak('Yuk warnai minimal 3 bagian rumah bacanya dulu ya!', 'petunjuk');
      return;
    }
    if (mode === 'lukis' && paintStrokes < 5) {
      onMascotSpeak('Yuk goreskan lukisan indahmu di kanvas dulu ya!', 'petunjuk');
      return;
    }
    playSuccessSound(muted);
    onFinish({
      score: 10,
      maxScore: 10,
      summaryText: 'Wah, karya warna-warni buatanmu indah sekali! Kamu seniman cilik berbakat!',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-2xl border border-[#DCE8DF] bg-[#F8FAF9] p-1 dark:border-[#244536] dark:bg-[#132920]">
          <button
            type="button"
            onClick={() => {
              playTapSound(muted);
              setMode('mewarnai');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold ${
              mode === 'mewarnai' ? 'bg-[#087C3B] text-white' : 'text-[#4A5D54] dark:text-[#A2BCB0]'
            }`}
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
            Mewarnai Gambar
          </button>
          <button
            type="button"
            onClick={() => {
              playTapSound(muted);
              setMode('lukis');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold ${
              mode === 'lukis' ? 'bg-[#087C3B] text-white' : 'text-[#4A5D54] dark:text-[#A2BCB0]'
            }`}
          >
            <Paintbrush className="h-4 w-4" aria-hidden="true" />
            Melukis Bebas
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#10281B] dark:border-[#244536] dark:bg-[#132920] dark:text-[#EDF5F0]"
        >
          <Eraser className="h-4 w-4 text-rose-500" aria-hidden="true" />
          Bersihkan
        </button>
      </div>

      {/* Color Swatches */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[#FFFDF6] p-3 border border-[#DCE8DF] dark:bg-[#132920] dark:border-[#244536]">
        {ARENA_COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              playTapSound(muted);
              setSelectedColor(c);
              speakIndonesian(`Warna ${c.name}`, { muted, mood: 'sapa' });
            }}
            aria-pressed={selectedColor.id === c.id}
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-transform ${
              selectedColor.id === c.id
                ? 'border-[#10281B] scale-105 shadow-sm bg-white text-[#10281B]'
                : 'border-transparent bg-white/80 text-[#3B5246] dark:bg-[#10211A] dark:text-[#DCECE4]'
            }`}
          >
            <span
              className="h-5 w-5 rounded-full border border-black/15"
              style={{ backgroundColor: c.hex }}
              aria-hidden="true"
            />
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      {mode === 'mewarnai' ? (
        <div className="mx-auto max-w-lg rounded-3xl border-2 border-[#FDE68A] bg-[#F0F9FF] p-4">
          <svg
            viewBox="0 0 420 260"
            className="w-full h-auto rounded-2xl bg-white"
            role="img"
            aria-label="Kanvas mewarnai Rumah Baca Almahyra"
          >
            {/* Sun */}
            <circle
              cx="62"
              cy="52"
              r="28"
              fill={fills.matahari}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('matahari', 'Matahari')}
            />
            {/* Cloud */}
            <ellipse
              cx="330"
              cy="50"
              rx="42"
              ry="20"
              fill={fills.awan}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('awan', 'Awan')}
            />
            {/* Roof */}
            <polygon
              points="95,120 210,48 325,120"
              fill={fills.atap}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('atap', 'Atap rumah')}
            />
            {/* Wall */}
            <rect
              x="118"
              y="120"
              width="184"
              height="112"
              rx="8"
              fill={fills.dinding}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('dinding', 'Dinding rumah')}
            />
            {/* Door */}
            <rect
              x="148"
              y="158"
              width="48"
              height="74"
              rx="6"
              fill={fills.pintu}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('pintu', 'Pintu')}
            />
            {/* Window */}
            <rect
              x="222"
              y="150"
              width="54"
              height="46"
              rx="6"
              fill={fills.jendela}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('jendela', 'Jendela')}
            />
            {/* Tree crown */}
            <circle
              cx="365"
              cy="155"
              r="34"
              fill={fills.pohon}
              stroke="#10281B"
              strokeWidth="4"
              className="cursor-pointer"
              onClick={() => handleFillPart('pohon', 'Pohon')}
            />
            <rect x="357" y="188" width="16" height="44" fill="#92400E" stroke="#10281B" strokeWidth="3" />
          </svg>
          <p className="mt-2 text-center text-xs font-bold text-[#4A5D54]">
            Ketuk matahari, awan, atap, dinding, pintu, jendela, atau pohon untuk mewarnainya!
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border-2 border-[#FDE68A] bg-white p-2">
          <canvas
            ref={canvasRef}
            width={680}
            height={300}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="h-[240px] sm:h-[290px] w-full cursor-crosshair touch-none rounded-2xl bg-[#FFFDF8]"
          />
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleFinishArtwork}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#087C3B] px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-[#06612D]"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Selesai &amp; Simpan Karya
        </button>
      </div>
    </div>
  );
}
