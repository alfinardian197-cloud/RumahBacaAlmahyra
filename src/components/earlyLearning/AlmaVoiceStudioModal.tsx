import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  Play,
  SlidersHorizontal,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  ALMA_TEMPO_PRESETS,
  buildAlmaVoiceStudioCatalog,
  deleteRecordedAlmaClip,
  loadAlmaVoiceSettings,
  saveAlmaVoiceSettings,
  saveRecordedAlmaClip,
  warmAlmaVoiceBankCache,
  type AlmaVoiceCategoryId,
  type AlmaVoiceSettings,
} from '../../utils/almaVoiceBank';
import { playAlmaSlotAudio, stopIndonesianSpeech } from '../../utils/earlyLearningAudio';

interface AlmaVoiceStudioModalProps {
  open: boolean;
  onClose: () => void;
  onSettingsChange?: (settings: AlmaVoiceSettings) => void;
}

export function AlmaVoiceStudioModal({
  open,
  onClose,
  onSettingsChange,
}: AlmaVoiceStudioModalProps) {
  const catalog = useMemo(() => buildAlmaVoiceStudioCatalog(), []);
  const [activeTab, setActiveTab] = useState<AlmaVoiceCategoryId>('bawaan');
  const [settings, setSettings] = useState<AlmaVoiceSettings>(() => loadAlmaVoiceSettings());
  const [customSlots, setCustomSlots] = useState<string[]>([]);
  const [recordingSlot, setRecordingSlot] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playingSlot, setPlayingSlot] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const stopRecordingHardware = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopRecordingHardware();
      setRecordingSlot(null);
      return;
    }
    void warmAlmaVoiceBankCache().then((keys) => {
      setCustomSlots(keys);
    });
    setSettings(loadAlmaVoiceSettings());
    return () => {
      stopRecordingHardware();
    };
  }, [open]);

  if (!open) return null;

  const updateSettings = (patch: Partial<AlmaVoiceSettings>) => {
    const saved = saveAlmaVoiceSettings({ ...settings, ...patch });
    setSettings(saved);
    onSettingsChange?.(saved);
  };

  const handlePlaySlot = (slotKey: string) => {
    setPlayingSlot(slotKey);
    playAlmaSlotAudio(slotKey, {
      onEnd: () => setPlayingSlot((curr) => (curr === slotKey ? null : curr)),
    });
  };

  const handleStartRecording = async (slotKey: string, label: string) => {
    stopIndonesianSpeech();
    stopRecordingHardware();
    setStatusMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setStatusMessage(
        'Rekam mikrofon langsung belum didukung di peramban ini. Gunakan tombol Unggah Audio (.ogg / .wav / .mp3).',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
          ? 'audio/ogg;codecs=opus'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        chunksRef.current = [];
        for (const track of stream.getTracks()) {
          track.stop();
        }
        mediaStreamRef.current = null;
        if (blob.size > 200) {
          void saveRecordedAlmaClip(slotKey, blob).then(() => {
            setCustomSlots((prev) => (prev.includes(slotKey) ? prev : [...prev, slotKey]));
            setStatusMessage(`Rekaman suara asli Alma untuk “${label}” berhasil disimpan!`);
            handlePlaySlot(slotKey);
          });
        }
        setRecordingSlot(null);
        setRecordingSeconds(0);
      };

      recorder.start();
      setRecordingSlot(slotKey);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((sec) => {
          if (sec >= 12) {
            stopRecordingHardware();
            return 0;
          }
          return sec + 1;
        });
      }, 1000);
    } catch {
      setStatusMessage(
        'Izin mikrofon belum aktif. Izinkan mikrofon di browser atau gunakan tombol Unggah Audio.',
      );
    }
  };

  const handleStopRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleUploadAudio = (slotKey: string, label: string, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(ogg|wav|mp3|m4a|webm)$/i.test(file.name)) {
      setStatusMessage('Pilih berkas audio (.ogg, .wav, .mp3, .m4a, atau .webm).');
      return;
    }
    void saveRecordedAlmaClip(slotKey, file).then(() => {
      setCustomSlots((prev) => (prev.includes(slotKey) ? prev : [...prev, slotKey]));
      setStatusMessage(`Audio asli Alma untuk “${label}” berhasil dipasang!`);
      handlePlaySlot(slotKey);
    });
  };

  const handleDeleteCustom = (slotKey: string, label: string) => {
    void deleteRecordedAlmaClip(slotKey).then(() => {
      setCustomSlots((prev) => prev.filter((k) => k !== slotKey));
      setStatusMessage(`Rekaman tambahan untuk “${label}” dihapus.`);
    });
  };

  const currentCategory = catalog.find((c) => c.id === activeTab) ?? catalog[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Suara Asli Alma"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1D14]/60 p-3 sm:p-5 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#86EFAC] bg-white shadow-2xl dark:border-[#245C3E] dark:bg-[#0F231A]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#DCE8DF] bg-[#F2FFF6] px-5 py-4 dark:border-[#1E3B2E] dark:bg-[#10261D]">
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
              Suara Asli Alma &amp; Adaptasi AI Natural
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Studio Suara Alma
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#4A5D54] dark:text-[#A2BCB0]">
              Semua suara belajar tetap aktif dengan adaptasi natural karakter suara Alma &amp; artikulasi jelas. Atur tempo atau tambahkan rekaman langsung Alma di sini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopRecordingHardware();
              stopIndonesianSpeech();
              onClose();
            }}
            aria-label="Tutup Studio Suara Alma"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#DCE8DF] bg-white text-[#3B5246] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#DCECE4]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Clarity & Tempo Controls */}
          <div className="rounded-3xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-4 dark:border-[#785A14] dark:bg-[#231D0F]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-display text-sm sm:text-base font-extrabold text-[#92400E] dark:text-[#FDE68A]">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Pengaturan Artikulasi &amp; Tempo Suara Alma</span>
              </div>

              <button
                type="button"
                onClick={() => handlePlaySlot('sapa')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#087C3B] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#06612D]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Uji Suara Alma</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* Tempo selector */}
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold text-[#78350F] dark:text-[#FDE68A]">
                  Tempo Bicara ({settings.tempo.toFixed(2)}×)
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {ALMA_TEMPO_PRESETS.map((preset) => {
                    const active = Math.abs(settings.tempo - preset.value) < 0.015;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateSettings({ tempo: preset.value })}
                        className={`rounded-xl border-2 px-2 py-2 text-center transition-colors ${
                          active
                            ? 'border-[#087C3B] bg-[#087C3B] text-white'
                            : 'border-[#FCD34D] bg-white text-[#78350F] hover:bg-[#FEF3C7] dark:border-[#785A14] dark:bg-[#1B160C] dark:text-[#FDE68A]'
                        }`}
                      >
                        <div className="text-xs font-extrabold">{preset.label}</div>
                        <div className="text-[10px] opacity-85">{preset.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clarity & Strict Real Voice toggles */}
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#FCD34D] bg-white px-3.5 py-2.5 text-xs font-bold text-[#10281B] dark:border-[#785A14] dark:bg-[#1B160C] dark:text-[#EDF5F0]">
                  <span>Artikulasi Jernih (perjelas vokal anak)</span>
                  <input
                    type="checkbox"
                    checked={settings.clarityBoost}
                    onChange={(e) => updateSettings({ clarityBoost: e.target.checked })}
                    className="h-4 w-4 accent-[#087C3B]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#FCD34D] bg-white px-3.5 py-2.5 text-xs font-bold text-[#10281B] dark:border-[#785A14] dark:bg-[#1B160C] dark:text-[#EDF5F0]">
                  <span>Suara AI adaptasi Alma aktif untuk semua materi belum direkam</span>
                  <input
                    type="checkbox"
                    checked={settings.useAdaptedAiVoice}
                    onChange={(e) => updateSettings({ useAdaptedAiVoice: e.target.checked })}
                    className="h-4 w-4 accent-[#087C3B]"
                  />
                </label>
              </div>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="rounded-2xl border border-[#86EFAC] bg-[#F2FFF6] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#087C3B] dark:border-[#245C3E] dark:bg-[#10261D] dark:text-[#6EE7B7]"
            >
              {statusMessage}
            </div>
          )}

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Kategori rekaman suara asli Alma"
            className="flex flex-wrap gap-2"
          >
            {catalog.map((cat) => {
              const active = cat.id === activeTab;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={`rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-colors ${
                    active
                      ? 'border-[#087C3B] bg-[#087C3B] text-white'
                      : 'border-[#DCE8DF] bg-white text-[#10281B] hover:border-[#087C3B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm font-medium text-[#4A5D54] dark:text-[#A2BCB0]">
            {currentCategory.description}
          </p>

          {/* Slot Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentCategory.slots.map((slot) => {
              const hasCustom = customSlots.includes(slot.slotKey);
              const hasAudio = hasCustom || Boolean(slot.builtInUrl);
              const isRecording = recordingSlot === slot.slotKey;
              const isPlaying = playingSlot === slot.slotKey;

              return (
                <div
                  key={slot.slotKey}
                  className={`rounded-2xl border-2 p-3.5 space-y-2.5 transition-colors ${
                    hasAudio
                      ? 'border-[#86EFAC] bg-[#F8FFF9] dark:border-[#245C3E] dark:bg-[#11271D]'
                      : 'border-[#DCE8DF] bg-white dark:border-[#244536] dark:bg-[#12261E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                        {slot.label}
                      </h3>
                      <p className="text-xs font-medium text-[#4A5D54] dark:text-[#A2BCB0]">
                        {slot.promptHint}
                      </p>
                    </div>
                    {hasAudio && (
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-[#087C3B] dark:text-[#6EE7B7]"
                        aria-label="Suara asli Alma tersedia"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {hasAudio && (
                      <button
                        type="button"
                        onClick={() => handlePlaySlot(slot.slotKey)}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold text-white ${
                          isPlaying
                            ? 'bg-[#F58220]'
                            : 'bg-[#087C3B] hover:bg-[#06612D]'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>{isPlaying ? 'Memutar...' : 'Putar'}</span>
                      </button>
                    )}

                    {isRecording ? (
                      <button
                        type="button"
                        onClick={handleStopRecording}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#DC2626] px-3 py-1.5 text-xs font-extrabold text-white animate-pulse"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Simpan ({recordingSeconds}d)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleStartRecording(slot.slotKey, slot.label)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border-2 border-[#F58220] bg-[#FFF7ED] px-2.5 py-1.5 text-xs font-extrabold text-[#C2410C] hover:bg-[#FFEDD5] dark:border-[#9A3412] dark:bg-[#241810] dark:text-[#FDBA74]"
                      >
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{hasCustom ? 'Rekam Ulang' : 'Rekam'}</span>
                      </button>
                    )}

                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border-2 border-[#DCE8DF] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#3B5246] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#0F231A] dark:text-[#DCECE4]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unggah</span>
                      <input
                        type="file"
                        accept="audio/*,.ogg,.wav,.mp3,.m4a,.webm"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          handleUploadAudio(slot.slotKey, slot.label, file);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    {hasCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(slot.slotKey, slot.label)}
                        aria-label={`Hapus rekaman ${slot.label}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
