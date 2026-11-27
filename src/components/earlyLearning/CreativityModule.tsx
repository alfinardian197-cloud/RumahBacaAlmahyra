import { useRef, useState } from 'react';
import {
  Brush,
  CheckCircle2,
  Eraser,
  Palette,
  RotateCcw,
  Save,
  Shapes,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { COLOR_ITEMS, SHAPE_ITEMS } from '../../data/earlyLearningData';
import type { EarlyLearningEvent } from '../../utils/earlyLearning';
import { ShapeSvgGlyph } from './MiniGamesModule';

interface CreativityModuleProps {
  masteredColors: string[];
  masteredShapes: string[];
  onSpeak: (text: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onRecordEvent: (event: EarlyLearningEvent) => void;
}

type CreativitySubTab = 'mewarnai' | 'gambar-bebas' | 'warna' | 'bentuk';
type ColoringTemplateId = 'rumah' | 'kupu' | 'ikan' | 'roket';

const CRAYON_PALETTE = [
  { name: 'Merah', hex: '#EF4444' },
  { name: 'Oranye', hex: '#F58220' },
  { name: 'Kuning', hex: '#FFC51B' },
  { name: 'Hijau', hex: '#22C55E' },
  { name: 'Biru Langit', hex: '#08A9EF' },
  { name: 'Biru Tua', hex: '#2563EB' },
  { name: 'Ungu', hex: '#8B5CF6' },
  { name: 'Merah Muda', hex: '#EC4899' },
  { name: 'Cokelat', hex: '#A16207' },
  { name: 'Putih', hex: '#FFFFFF' },
];

const TEMPLATES: Array<{ id: ColoringTemplateId; title: string; emoji: string }> = [
  { id: 'rumah', title: 'Rumah Baca Ceria', emoji: '🏡' },
  { id: 'kupu', title: 'Kupu-Kupu Taman', emoji: '🦋' },
  { id: 'ikan', title: 'Ikan Pelangi', emoji: '🐟' },
  { id: 'roket', title: 'Roket Bintang', emoji: '🚀' },
];

export function CreativityModule({
  masteredColors,
  masteredShapes,
  onSpeak,
  onRecordEvent,
}: CreativityModuleProps) {
  const [subTab, setSubTab] = useState<CreativitySubTab>('mewarnai');
  const [selectedColor, setSelectedColor] = useState(CRAYON_PALETTE[0].hex);
  const [templateId, setTemplateId] = useState<ColoringTemplateId>('rumah');
  const [fills, setFills] = useState<Record<string, string>>({});
  const [savedBanner, setSavedBanner] = useState('');

  // Freehand canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [brushSize, setBrushSize] = useState(12);
  const [isEraser, setIsEraser] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const getRegionFill = (regionKey: string, defaultFill = '#FFFFFF') =>
    fills[`${templateId}:${regionKey}`] ?? defaultFill;

  const paintRegion = (regionKey: string, label: string) => {
    setFills((prev) => ({
      ...prev,
      [`${templateId}:${regionKey}`]: selectedColor,
    }));
    const colorName =
      CRAYON_PALETTE.find((c) => c.hex === selectedColor)?.name ?? 'cerah';
    onSpeak(`Bagian ${label} diwarnai ${colorName}!`, 'semangat');
  };

  const handleResetColoring = () => {
    setFills((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${templateId}:`)) delete next[k];
      });
      return next;
    });
    setSavedBanner('');
  };

  const handleSaveColoring = () => {
    const svg = svgRef.current;
    const currentTemplate = TEMPLATES.find((t) => t.id === templateId)!;
    let dataUrl = '';
    if (svg) {
      const serialized = new XMLSerializer().serializeToString(svg);
      dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
    }
    setSavedBanner(`Karya mewarnai "${currentTemplate.title}" tersimpan!`);
    onSpeak(`Wah, indahnya! Karya mewarnai ${currentTemplate.title} berhasil disimpan!`, 'pujian');
    onRecordEvent({
      topic: 'kreativitas',
      label: `Mewarnai ${currentTemplate.title}`,
      success: true,
      stars: 2,
      savedArtwork: {
        id: `art-color-${templateId}-${Date.now()}`,
        title: `Mewarnai ${currentTemplate.title}`,
        kind: 'mewarnai',
        dataUrl,
        createdAt: new Date().toISOString(),
      },
    });
  };

  // Freehand drawing handlers
  const getCanvasPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPt(e);
    lastPtRef.current = pt;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = isEraser ? '#FFFFFF' : selectedColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    setHasDrawn(true);
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasPt(e);
    const prev = lastPtRef.current;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && prev) {
      ctx.strokeStyle = isEraser ? '#FFFFFF' : selectedColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPtRef.current = pt;
  };

  const handleCanvasUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
    setSavedBanner('');
  };

  const handleSaveFreeDrawing = () => {
    if (!hasDrawn) {
      onSpeak('Yuk coret atau gambar sesuatu di kertas putih dulu ya!', 'petunjuk');
      return;
    }
    const canvas = canvasRef.current;
    const dataUrl = canvas ? canvas.toDataURL('image/png') : '';
    setSavedBanner('Gambar bebasmu berhasil disimpan ke Galeri Penghargaan!');
    onSpeak('Keren sekali gambarmu! Karya senimu sudah disimpan dan bintangmu bertambah!', 'pujian');
    onRecordEvent({
      topic: 'kreativitas',
      label: 'Menyimpan Karya Gambar Bebas',
      success: true,
      stars: 2,
      savedArtwork: {
        id: `art-draw-${Date.now()}`,
        title: 'Gambar Bebas Ceria',
        kind: 'gambar-bebas',
        dataUrl,
        createdAt: new Date().toISOString(),
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Creativity Sub-Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih aktivitas kreativitas">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'mewarnai'}
          onClick={() => {
            setSubTab('mewarnai');
            setSavedBanner('');
            onSpeak('Pilih warna kesukaanmu lalu ketuk bagian gambar untuk mewarnai!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
            subTab === 'mewarnai'
              ? 'bg-[#EC4899] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Palette className="h-4 w-4" aria-hidden="true" />
          <span>Mewarnai Gambar</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'gambar-bebas'}
          onClick={() => {
            setSubTab('gambar-bebas');
            setSavedBanner('');
            onSpeak('Ayo menggambar bebas sesuai imajinasimu di kertas putih!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
            subTab === 'gambar-bebas'
              ? 'bg-[#7C3AED] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Brush className="h-4 w-4" aria-hidden="true" />
          <span>Menggambar Bebas</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'warna'}
          onClick={() => {
            setSubTab('warna');
            onSpeak('Ketuk kartu warna untuk mendengar nama warna dan contohnya!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
            subTab === 'warna'
              ? 'bg-[#F58220] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Mengenal Warna</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'bentuk'}
          onClick={() => {
            setSubTab('bentuk');
            onSpeak('Ayo mengenal bentuk lingkaran, persegi, segitiga, bintang, dan hati!', 'sapa');
          }}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
            subTab === 'bentuk'
              ? 'bg-[#08A9EF] text-white shadow-sm'
              : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
          }`}
        >
          <Shapes className="h-4 w-4" aria-hidden="true" />
          <span>Mengenal Bentuk</span>
        </button>
      </div>

      {/* SUB-TAB 1: MEWARNAI GAMBAR (TAP-TO-FILL SVG) */}
      {subTab === 'mewarnai' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 shadow-sm space-y-5 dark:border-[#244536] dark:bg-[#10211A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setTemplateId(tpl.id);
                    setSavedBanner('');
                    onSpeak(`Ayo warnai gambar ${tpl.title}!`, 'semangat');
                  }}
                  className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                    templateId === tpl.id
                      ? 'bg-[#EC4899] text-white shadow-xs'
                      : 'border border-[#DCE4DF] bg-[#FFFDF6] text-[#10281B]'
                  }`}
                >
                  {tpl.emoji} {tpl.title}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetColoring}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] px-3.5 py-2 text-xs font-bold text-[#3B5246] hover:bg-[#FFF8E8]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Bersihkan
              </button>
              <button
                type="button"
                onClick={handleSaveColoring}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#087C3B] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#06612D]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Simpan Karya (+2 Bintang)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Interactive SVG Coloring Canvas */}
            <div className="lg:col-span-8 flex justify-center">
              <div className="w-full max-w-[460px] rounded-3xl border-2 border-[#E2E8E5] bg-[#FFFDF8] p-3 shadow-inner">
                <svg
                  ref={svgRef}
                  viewBox="0 0 320 240"
                  role="img"
                  aria-label="Kanvas mewarnai gambar interaktif"
                  className="w-full h-auto cursor-pointer select-none"
                >
                  {templateId === 'rumah' && (
                    <>
                      <rect x="0" y="0" width="320" height="175" fill={getRegionFill('langit', '#F8FAFC')} stroke="#1E293B" strokeWidth="2.5" onClick={() => paintRegion('langit', 'langit')} />
                      <rect x="0" y="175" width="320" height="65" fill={getRegionFill('rumput', '#FFFFFF')} stroke="#1E293B" strokeWidth="2.5" onClick={() => paintRegion('rumput', 'halaman rumput')} />
                      <circle cx="265" cy="46" r="26" fill={getRegionFill('matahari', '#FFFFFF')} stroke="#1E293B" strokeWidth="3" onClick={() => paintRegion('matahari', 'matahari')} />
                      <polygon points="65,112 160,38 255,112" fill={getRegionFill('atap', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('atap', 'atap rumah')} />
                      <rect x="82" y="112" width="156" height="90" rx="6" fill={getRegionFill('dinding', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('dinding', 'dinding rumah')} />
                      <rect x="138" y="142" width="44" height="60" rx="5" fill={getRegionFill('pintu', '#FFFFFF')} stroke="#1E293B" strokeWidth="3" onClick={() => paintRegion('pintu', 'pintu')} />
                      <circle cx="110" cy="146" r="16" fill={getRegionFill('jendela-kiri', '#FFFFFF')} stroke="#1E293B" strokeWidth="3" onClick={() => paintRegion('jendela-kiri', 'jendela kiri')} />
                      <circle cx="210" cy="146" r="16" fill={getRegionFill('jendela-kanan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3" onClick={() => paintRegion('jendela-kanan', 'jendela kanan')} />
                    </>
                  )}

                  {templateId === 'kupu' && (
                    <>
                      <rect x="0" y="0" width="320" height="240" fill={getRegionFill('latar', '#FFFDF8')} onClick={() => paintRegion('latar', 'latar taman')} />
                      <ellipse cx="102" cy="94" rx="62" ry="48" fill={getRegionFill('sayap-atas-kiri', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('sayap-atas-kiri', 'sayap kiri atas')} />
                      <ellipse cx="218" cy="94" rx="62" ry="48" fill={getRegionFill('sayap-atas-kanan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('sayap-atas-kanan', 'sayap kanan atas')} />
                      <ellipse cx="110" cy="166" rx="46" ry="38" fill={getRegionFill('sayap-bawah-kiri', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('sayap-bawah-kiri', 'sayap kiri bawah')} />
                      <ellipse cx="210" cy="166" rx="46" ry="38" fill={getRegionFill('sayap-bawah-kanan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('sayap-bawah-kanan', 'sayap kanan bawah')} />
                      <circle cx="96" cy="92" r="18" fill={getRegionFill('corak-kiri', '#FFFFFF')} stroke="#1E293B" strokeWidth="3" onClick={() => paintRegion('corak-kiri', 'corak sayap kiri')} />
                      <circle cx="224" cy="92" r="18" fill={getRegionFill('corak-kanan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3" onClick={() => paintRegion('corak-kanan', 'corak sayap kanan')} />
                      <rect x="148" y="64" width="24" height="122" rx="12" fill={getRegionFill('badan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('badan', 'badan kupu-kupu')} />
                      <path d="M154 64 Q134 32 118 38" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                      <path d="M166 64 Q186 32 202 38" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                    </>
                  )}

                  {templateId === 'ikan' && (
                    <>
                      <rect x="0" y="0" width="320" height="240" fill={getRegionFill('air', '#F0F9FF')} onClick={() => paintRegion('air', 'air laut')} />
                      <polygon points="222,120 286,74 286,166" fill={getRegionFill('ekor', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('ekor', 'ekor ikan')} />
                      <polygon points="130,66 174,34 190,72" fill={getRegionFill('sirip-atas', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('sirip-atas', 'sirip atas')} />
                      <ellipse cx="148" cy="120" rx="84" ry="54" fill={getRegionFill('badan-ikan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('badan-ikan', 'badan ikan')} />
                      <path d="M148 68 Q174 120 148 172" fill="none" stroke="#1E293B" strokeWidth="3" />
                      <circle cx="104" cy="106" r="10" fill="#1E293B" />
                      <circle cx="101" cy="103" r="3.5" fill="#FFFFFF" />
                      <circle cx="42" cy="70" r="12" fill={getRegionFill('gelembung-1', '#FFFFFF')} stroke="#1E293B" strokeWidth="2.5" onClick={() => paintRegion('gelembung-1', 'gelembung air')} />
                      <circle cx="62" cy="44" r="9" fill={getRegionFill('gelembung-2', '#FFFFFF')} stroke="#1E293B" strokeWidth="2.5" onClick={() => paintRegion('gelembung-2', 'gelembung kecil')} />
                    </>
                  )}

                  {templateId === 'roket' && (
                    <>
                      <rect x="0" y="0" width="320" height="240" fill={getRegionFill('angkasa', '#F8FAFC')} onClick={() => paintRegion('angkasa', 'langit angkasa')} />
                      <polygon points="160,22 204,84 116,84" fill={getRegionFill('ujung-roket', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('ujung-roket', 'ujung roket')} />
                      <rect x="116" y="84" width="88" height="92" fill={getRegionFill('badan-roket', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('badan-roket', 'badan roket')} />
                      <circle cx="160" cy="124" r="24" fill={getRegionFill('kaca-roket', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" onClick={() => paintRegion('kaca-roket', 'jendela roket')} />
                      <polygon points="116,138 78,184 116,176" fill={getRegionFill('sayap-kiri', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('sayap-kiri', 'sayap kiri roket')} />
                      <polygon points="204,138 242,184 204,176" fill={getRegionFill('sayap-kanan', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('sayap-kanan', 'sayap kanan roket')} />
                      <polygon points="134,176 160,222 186,176" fill={getRegionFill('api', '#FFFFFF')} stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" onClick={() => paintRegion('api', 'api roket')} />
                      <polygon points="56,42 63,58 80,60 67,71 71,88 56,79 41,88 45,71 32,60 49,58" fill={getRegionFill('bintang-kiri', '#FFFFFF')} stroke="#1E293B" strokeWidth="2.5" onClick={() => paintRegion('bintang-kiri', 'bintang')} />
                    </>
                  )}
                </svg>
              </div>
            </div>

            {/* Crayon Palette */}
            <div className="lg:col-span-4 space-y-3">
              <p className="font-display text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Pilih Krayon Warnamu:
              </p>
              <div className="grid grid-cols-5 lg:grid-cols-2 gap-2.5">
                {CRAYON_PALETTE.map((c) => {
                  const active = selectedColor === c.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSelectedColor(c.hex)}
                      aria-pressed={active}
                      className={`flex min-h-[48px] items-center gap-2 rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-transform ${
                        active
                          ? 'scale-105 border-[#10281B] ring-2 ring-[#FFC51B]'
                          : 'border-[#E2E8E5] bg-white text-[#10281B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-black/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="hidden lg:inline truncate">{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {savedBanner && (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#DCFCE7] px-4 py-2.5 text-sm font-extrabold text-[#087C3B]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>{savedBanner}</span>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: MENGGAMBAR BEBAS */}
      {subTab === 'gambar-bebas' && (
        <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 shadow-sm space-y-4 dark:border-[#244536] dark:bg-[#10211A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Kanvas Menggambar Bebas
              </h3>
              <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                Gambar apa saja dengan jari atau mouse, lalu simpan ke koleksi karyamu!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEraser((v) => !v)}
                aria-pressed={isEraser}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold ${
                  isEraser
                    ? 'border-[#08A9EF] bg-[#E0F2FE] text-[#0369A1]'
                    : 'border-[#DCE4DF] bg-white text-[#3B5246]'
                }`}
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                {isEraser ? 'Penghapus Aktif' : 'Penghapus'}
              </button>

              <button
                type="button"
                onClick={handleClearCanvas}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] px-3.5 py-2 text-xs font-bold text-[#3B5246] hover:bg-[#FFF8E8]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Kertas Baru
              </button>

              <button
                type="button"
                onClick={handleSaveFreeDrawing}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#087C3B] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#06612D]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Simpan Karya (+2 Bintang)
              </button>
            </div>
          </div>

          <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[#DCE8DF] bg-white shadow-inner touch-none">
            <canvas
              ref={canvasRef}
              width={640}
              height={340}
              aria-label="Kanvas menggambar bebas anak"
              onPointerDown={handleCanvasDown}
              onPointerMove={handleCanvasMove}
              onPointerUp={handleCanvasUp}
              onPointerLeave={handleCanvasUp}
              className="block w-full h-[260px] sm:h-[320px] cursor-crosshair bg-white touch-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {CRAYON_PALETTE.slice(0, 9).map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={`Warna ${c.name}`}
                  onClick={() => {
                    setSelectedColor(c.hex);
                    setIsEraser(false);
                  }}
                  className={`h-9 w-9 rounded-full border-2 transition-transform ${
                    !isEraser && selectedColor === c.hex
                      ? 'scale-115 border-[#10281B] ring-2 ring-[#FFC51B]'
                      : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
                Ukuran Kuas:
              </span>
              {[6, 12, 22].map((sz, i) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    brushSize === sz
                      ? 'bg-[#7C3AED] text-white'
                      : 'border border-[#DCE4DF] bg-white text-[#10281B]'
                  }`}
                >
                  {i === 0 ? 'Kecil' : i === 1 ? 'Sedang' : 'Besar'}
                </button>
              ))}
            </div>
          </div>

          {savedBanner && (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#DCFCE7] px-4 py-2.5 text-sm font-extrabold text-[#087C3B]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>{savedBanner}</span>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: MENGENAL WARNA */}
      {subTab === 'warna' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {COLOR_ITEMS.map((c) => {
            const isDone = masteredColors.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSpeak(`Warna ${c.name}, ${c.example}!`, 'sapa');
                  if (!isDone) {
                    onRecordEvent({
                      topic: 'kreativitas',
                      label: `Mengenal warna ${c.name}`,
                      success: true,
                      stars: 1,
                      masteredColor: c.id,
                    });
                  }
                }}
                className="group flex flex-col items-center justify-between gap-3 rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 text-center shadow-xs transition-transform hover:scale-[1.03] dark:border-[#244536] dark:bg-[#10211A]"
              >
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white text-3xl shadow-md"
                  style={{ backgroundColor: c.hex }}
                >
                  <span aria-hidden="true">{c.emoji}</span>
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {c.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                    {c.example}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isDone ? 'Sudah Dikenal' : 'Ketuk & Dengar'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 4: MENGENAL BENTUK */}
      {subTab === 'bentuk' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SHAPE_ITEMS.map((shape) => {
            const isDone = masteredShapes.includes(shape.id);
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => {
                  onSpeak(`Ini bentuk ${shape.name}, ${shape.sidesLabel}, ${shape.example}.`, 'sapa');
                  if (!isDone) {
                    onRecordEvent({
                      topic: 'kreativitas',
                      label: `Mengenal bentuk ${shape.name}`,
                      success: true,
                      stars: 1,
                      masteredShape: shape.id,
                    });
                  }
                }}
                className="flex flex-col items-center gap-3 rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 text-center shadow-xs transition-transform hover:scale-[1.02] dark:border-[#244536] dark:bg-[#10211A]"
              >
                <ShapeSvgGlyph shapeId={shape.id} color={shape.color} size={92} />
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {shape.name}
                  </h3>
                  <p className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
                    {shape.sidesLabel}
                  </p>
                  <p className="mt-1 text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                    {shape.example}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7]">
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isDone ? 'Sudah Dikenal' : 'Dengar Penjelasan'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
