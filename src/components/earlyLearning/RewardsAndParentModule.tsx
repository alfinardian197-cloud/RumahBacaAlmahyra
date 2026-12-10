import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Star,
  Trophy,
  User,
} from 'lucide-react';
import { EARLY_BADGES, EARLY_TROPHIES } from '../../data/earlyLearningData';
import {
  computeParentDashboardSummary,
  type EarlyLearningProgress,
  type EarlyLearningTopicId,
} from '../../utils/earlyLearning';
import { ResilientImage } from '../ResilientImage';

interface RewardsPanelProps {
  progress: EarlyLearningProgress;
  onJumpToTopic: (topic: EarlyLearningTopicId) => void;
}

export function RewardsPanel({ progress, onJumpToTopic }: RewardsPanelProps) {
  const nextTrophy =
    EARLY_TROPHIES.find((t) => progress.totalStars < t.minStars) ?? null;

  return (
    <div className="space-y-6">
      {/* Star Bank Summary Banner */}
      <div className="rounded-3xl border-2 border-[#FCD34D] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FFF7ED] p-5 sm:p-6 shadow-sm dark:border-[#785A14] dark:from-[#231D0F] dark:to-[#241810]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#B45309] dark:text-[#FDE68A]">
              Koleksi Prestasi · {progress.childNickname}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Kamu Sudah Mengumpulkan {progress.totalStars} Bintang!
            </h3>
            <p className="text-sm font-medium text-[#4A5D54] dark:text-[#CBE0D6]">
              {nextTrophy
                ? `Kumpulkan ${nextTrophy.minStars - progress.totalStars} bintang lagi untuk meraih ${nextTrophy.title}!`
                : 'Luar biasa! Semua piala bintang telah kamu raih!'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-xs dark:bg-[#12261E]">
              <p className="font-mono-tabular text-2xl font-extrabold text-[#F59E0B]">
                {progress.totalStars}
              </p>
              <p className="text-[11px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Bintang</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-xs dark:bg-[#12261E]">
              <p className="font-mono-tabular text-2xl font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                {progress.unlockedBadges.length}/{EARLY_BADGES.length}
              </p>
              <p className="text-[11px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Lencana</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-xs dark:bg-[#12261E]">
              <p className="font-mono-tabular text-2xl font-extrabold text-[#7C3AED] dark:text-[#C4B5FD]">
                {progress.unlockedTrophies.length}/{EARLY_TROPHIES.length}
              </p>
              <p className="text-[11px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Piala</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trophies Collection */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#D97706]" aria-hidden="true" />
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Koleksi Piala Bintang
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {EARLY_TROPHIES.map((trophy) => {
            const unlocked = progress.unlockedTrophies.includes(trophy.id);
            const pct = Math.min(100, Math.round((progress.totalStars / trophy.minStars) * 100));
            return (
              <div
                key={trophy.id}
                className={`rounded-3xl border-2 p-4 text-center space-y-2 transition-all ${
                  unlocked
                    ? 'border-[#FFC51B] shadow-sm'
                    : 'border-[#E2E8E5] bg-[#F8FAF9] opacity-75 dark:border-[#244536] dark:bg-[#10211A]'
                }`}
                style={unlocked ? { backgroundColor: trophy.colorBg } : undefined}
              >
                <div className={`text-5xl leading-none ${unlocked ? '' : 'grayscale opacity-50'}`}>
                  {trophy.emoji}
                </div>
                <p className="font-display text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  {trophy.title}
                </p>
                <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                  {trophy.description}
                </p>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/80 dark:bg-[#1A3328]">
                  <div
                    className="h-full rounded-full bg-[#F59E0B] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="font-mono-tabular text-[11px] font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                  {unlocked
                    ? 'Sudah Diraih!'
                    : `${progress.totalStars} / ${trophy.minStars} Bintang`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges Collection */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#087C3B]" aria-hidden="true" />
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Koleksi Lencana Belajar
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {EARLY_BADGES.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-3xl border-2 p-4 flex items-start gap-3 ${
                  unlocked
                    ? 'border-[#86EFAC] bg-white shadow-xs dark:border-[#245C3E] dark:bg-[#12261E]'
                    : 'border-[#E2E8E5] bg-[#F8FAF9] opacity-75 dark:border-[#244536] dark:bg-[#10211A]'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${
                    unlocked ? '' : 'grayscale opacity-50'
                  }`}
                  style={{ backgroundColor: badge.colorBg }}
                >
                  {badge.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {badge.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                    {badge.description}
                  </p>
                  <p className="mt-1.5 text-[11px] font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                    {unlocked ? 'Terbuka!' : `Target: ${badge.targetLabel}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Artworks Gallery */}
      <section className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 shadow-sm space-y-4 dark:border-[#244536] dark:bg-[#10211A]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Galeri Karya Anak (Tersimpan Lokal)
            </h3>
            <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
              Hasil mewarnai dan menggambar bebas tersimpan aman hanya di perangkat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToTopic('kreativitas')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-[#EC4899] px-4 py-2 text-xs font-extrabold text-white"
          >
            Buat Karya Baru
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {progress.savedArtworks.length === 0 ? (
          <p className="rounded-2xl bg-[#FFFDF6] p-4 text-center text-sm text-[#4A5D54] dark:bg-[#12261E] dark:text-[#A2BCB0]">
            Belum ada karya tersimpan. Yuk coba mewarnai atau menggambar bebas!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {progress.savedArtworks.map((art) => (
              <figure
                key={art.id}
                className="overflow-hidden rounded-2xl border border-[#DCE8DF] bg-[#FFFDF6] dark:border-[#244536] dark:bg-[#12261E]"
              >
                {art.dataUrl && (
                  <div className="aspect-4/3 w-full overflow-hidden bg-white p-2">
                    <ResilientImage
                      src={art.dataUrl}
                      alt={art.title}
                      fallbackTone="amber"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <figcaption className="p-3">
                  <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {art.title}
                  </p>
                  <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
                    {art.kind === 'mewarnai' ? 'Mewarnai Gambar' : 'Menggambar Bebas'}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface ParentDashboardPanelProps {
  progress: EarlyLearningProgress;
  onUpdateNickname: (nickname: string) => void;
  onResetProgress: () => void;
  onJumpToTopic: (topic: EarlyLearningTopicId) => void;
}

export function ParentDashboardPanel({
  progress,
  onUpdateNickname,
  onResetProgress,
  onJumpToTopic,
}: ParentDashboardPanelProps) {
  const [nicknameInput, setNicknameInput] = useState(progress.childNickname);
  const [savedNickNotice, setSavedNickNotice] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [parentGateAnswer, setParentGateAnswer] = useState('');
  const [resetError, setResetError] = useState('');

  const summary = useMemo(() => computeParentDashboardSummary(progress), [progress]);

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nicknameInput.trim().slice(0, 32);
    if (!cleaned) return;
    onUpdateNickname(cleaned);
    setSavedNickNotice(true);
    window.setTimeout(() => setSavedNickNotice(false), 2500);
  };

  const handleConfirmReset = () => {
    if (parentGateAnswer.trim() !== '7') {
      setResetError('Jawab dulu 4 + 3 = 7 untuk konfirmasi orang tua.');
      return;
    }
    onResetProgress();
    setConfirmResetOpen(false);
    setParentGateAnswer('');
    setResetError('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Local Child Nickname Profile */}
      <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 shadow-sm space-y-5 dark:border-[#244536] dark:bg-[#10211A]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Dashboard Orang Tua & Pendamping PAUD</span>
            </div>
            <h3 className="font-display text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Laporan Perkembangan Belajar · {progress.childNickname}
            </h3>
            <p className="text-sm text-[#4A5D54] dark:text-[#A2BCB0]">
              Pantau materi yang sudah dikuasai, materi yang perlu diulang, dan jumlah aktivitas yang diselesaikan anak.
            </p>
          </div>

          {/* Local Child Nickname Editor (No PII) */}
          <form onSubmit={handleSaveNickname} className="flex flex-wrap items-center gap-2">
            <label htmlFor="paud-child-nickname" className="sr-only">
              Nama panggilan anak
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5D54]" />
              <input
                id="paud-child-nickname"
                type="text"
                maxLength={32}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder="Nama panggilan anak"
                className="min-h-[44px] rounded-2xl border-2 border-[#DCE8DF] bg-[#FFFDF6] pl-9 pr-3 text-sm font-bold text-[#10281B] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-2xl bg-[#087C3B] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#06612D]"
            >
              Simpan Nama
            </button>
            {savedNickNotice && (
              <span className="text-xs font-bold text-[#087C3B]">Tersimpan!</span>
            )}
          </form>
        </div>

        {/* 4 Key Parent KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-[#DCE8DF] bg-[#F8FAF9] p-4 dark:border-[#244536] dark:bg-[#12261E]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
              Aktivitas Selesai
            </p>
            <p className="mt-1 font-display font-mono-tabular text-3xl font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
              {summary.totalCompletedActivities}
            </p>
            <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
              Total latihan tuntas
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE8DF] bg-[#F8FAF9] p-4 dark:border-[#244536] dark:bg-[#12261E]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
              Progres Penguasaan
            </p>
            <p className="mt-1 font-display font-mono-tabular text-3xl font-extrabold text-[#0284C7] dark:text-[#7DD3FC]">
              {summary.overallMasteryPercent}%
            </p>
            <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
              Rata-rata 6 bidang belajar
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE8DF] bg-[#F8FAF9] p-4 dark:border-[#244536] dark:bg-[#12261E]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
              Total Bintang
            </p>
            <p className="mt-1 font-display font-mono-tabular text-3xl font-extrabold text-[#D97706] dark:text-[#FDE68A] inline-flex items-center gap-1.5">
              <Star className="h-6 w-6 fill-current" aria-hidden="true" />
              {summary.totalStars}
            </p>
            <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
              {summary.unlockedBadgeCount} lencana · {summary.unlockedTrophyCount} piala
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE8DF] bg-[#F8FAF9] p-4 dark:border-[#244536] dark:bg-[#12261E]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
              Materi Dikuasai
            </p>
            <p className="mt-1 font-display font-mono-tabular text-3xl font-extrabold text-[#7C3AED] dark:text-[#C4B5FD]">
              {summary.masteredAreas.length} / 6
            </p>
            <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
              Bidang perkembangan
            </p>
          </div>
        </div>
      </div>

      {/* Mastered vs Needs Review Two-Column Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Materi yang Sudah Dikuasai */}
        <section className="rounded-3xl border-2 border-[#BBF7D0] bg-white p-5 sm:p-6 shadow-sm space-y-4 dark:border-[#245C3E] dark:bg-[#10211A]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#087C3B]" aria-hidden="true" />
            <h4 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Materi yang Sudah Dikuasai
            </h4>
          </div>

          {summary.masteredAreas.length === 0 ? (
            <p className="text-sm text-[#4A5D54] dark:text-[#A2BCB0]">
              Anak sedang dalam tahap awal eksplorasi. Selesaikan minimal 3 aktivitas di satu bidang agar masuk daftar materi yang dikuasai.
            </p>
          ) : (
            <div className="space-y-3">
              {summary.masteredAreas.map((area) => (
                <div
                  key={area.topic}
                  className="rounded-2xl border border-[#DCFCE7] bg-[#F0FDF4] p-4 space-y-1.5 dark:border-[#245C3E] dark:bg-[#132C20]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                      {area.title}
                    </p>
                    <span className="font-mono-tabular text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
                      {area.completedActivities} aktivitas · Akurasi {area.accuracyPercent}%
                    </span>
                  </div>
                  <p className="text-xs text-[#3B5246] dark:text-[#A2BCB0]">
                    {area.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Specific mastered items preview */}
          <div className="border-t border-[#EEF3F0] pt-3 space-y-1.5 text-xs text-[#4A5D54] dark:border-[#203D30] dark:text-[#A2BCB0]">
            <p>
              <strong className="text-[#10281B] dark:text-[#EDF5F0]">Huruf dikenal:</strong>{' '}
              {progress.masteredLetters.length > 0
                ? progress.masteredLetters.join(', ')
                : 'Belum ada'}
            </p>
            <p>
              <strong className="text-[#10281B] dark:text-[#EDF5F0]">Angka dikuasai:</strong>{' '}
              {progress.masteredNumbers.length > 0
                ? [...progress.masteredNumbers].sort((a, b) => a - b).join(', ')
                : 'Belum ada'}
            </p>
            <p>
              <strong className="text-[#10281B] dark:text-[#EDF5F0]">Kata dirakit/dibaca:</strong>{' '}
              {progress.masteredWords.length > 0
                ? progress.masteredWords.join(', ')
                : 'Belum ada'}
            </p>
          </div>
        </section>

        {/* Materi yang Perlu Diulang */}
        <section className="rounded-3xl border-2 border-[#FED7AA] bg-white p-5 sm:p-6 shadow-sm space-y-4 dark:border-[#7C4319] dark:bg-[#10211A]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
            <h4 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Materi yang Perlu Diulang / Dilatih
            </h4>
          </div>

          {summary.reviewNeededAreas.length === 0 ? (
            <p className="text-sm font-bold text-[#087C3B]">
              Semua bidang belajar berjalan sangat lancar! Terus beri apresiasi pada anak.
            </p>
          ) : (
            <div className="space-y-3">
              {summary.reviewNeededAreas.map((area) => (
                <div
                  key={area.topic}
                  className="rounded-2xl border border-[#FFEDD5] bg-[#FFF7ED] p-4 space-y-2 dark:border-[#5C3D18] dark:bg-[#22170F]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                      {area.title}
                    </p>
                    <span className="text-xs font-extrabold text-[#C2410C] dark:text-[#FDBA74]">
                      {area.status === 'perlu-diulang'
                        ? `Perlu Diulang (${area.wrong} keliru)`
                        : 'Belum Dicoba'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5D54] dark:text-[#CBE0D6]">
                    {area.recommendation}
                  </p>
                  <button
                    type="button"
                    onClick={() => onJumpToTopic(area.topic)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F58220] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#D96D12]"
                  >
                    <span>Latih Sekarang</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Per-Topic Completed Activities Breakdown */}
      <section className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 shadow-sm space-y-4 dark:border-[#244536] dark:bg-[#10211A]">
        <h4 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          Jumlah Aktivitas Diselesaikan per Bidang
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {summary.topicReports.map((item) => (
            <div key={item.topic} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#10281B] dark:text-[#EDF5F0]">{item.title}</span>
                <span className="font-mono-tabular text-[#087C3B] dark:text-[#6EE7B7]">
                  {item.completedActivities} selesai · {item.masteryPercent}%
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#EEF3F0] dark:bg-[#1A3328]">
                <div
                  className="h-full rounded-full bg-[#087C3B] transition-all"
                  style={{ width: `${Math.max(item.completedActivities > 0 ? 8 : 0, item.masteryPercent)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activities Log */}
        {progress.recentActivities.length > 0 && (
          <div className="border-t border-[#EEF3F0] pt-4 space-y-2 dark:border-[#203D30]">
            <p className="text-xs font-extrabold text-[#4A5D54] dark:text-[#A2BCB0]">
              Aktivitas Terakhir:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {progress.recentActivities.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFDF6] px-3 py-2 text-xs dark:bg-[#12261E]"
                >
                  <span className="font-bold text-[#10281B] dark:text-[#EDF5F0] truncate">
                    {act.label}
                  </span>
                  <span className="font-mono-tabular font-extrabold text-[#D97706] shrink-0">
                    {act.success ? `+${act.starsEarned} ⭐` : 'Latihan'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Child Privacy Notice & Parent-Gated Reset */}
      <div className="rounded-3xl border border-[#DCE8DF] bg-[#F8FAF9] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 dark:border-[#244536] dark:bg-[#0D1C15]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-6 w-6 text-[#087C3B] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Privasi & Keamanan Data Anak Terjaga
            </p>
            <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
              Seluruh hasil belajar, bintang, dan karya gambar anak disimpan lokal hanya di perangkat ini tanpa iklan, tanpa pelacakan, dan tanpa mengunggah data pribadi anak.
            </p>
          </div>
        </div>

        {!confirmResetOpen ? (
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-4 py-2 text-xs font-extrabold text-[#4A5D54] hover:text-red-600 shrink-0 dark:border-[#244536] dark:bg-[#12261E]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Progres
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Lock className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
            <label htmlFor="parent-gate-reset" className="text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Konfirmasi Orang Tua: 4 + 3 =
            </label>
            <input
              id="parent-gate-reset"
              type="text"
              inputMode="numeric"
              value={parentGateAnswer}
              onChange={(e) => {
                setParentGateAnswer(e.target.value);
                setResetError('');
              }}
              className="w-16 rounded-xl border-2 border-[#F58220] bg-white px-2.5 py-1.5 text-center text-sm font-extrabold text-[#10281B]"
            />
            <button
              type="button"
              onClick={handleConfirmReset}
              className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-extrabold text-white"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmResetOpen(false);
                setParentGateAnswer('');
                setResetError('');
              }}
              className="rounded-xl border border-[#DCE4DF] px-3 py-1.5 text-xs font-bold text-[#4A5D54]"
            >
              Batal
            </button>
            {resetError && <p className="w-full text-xs font-bold text-red-600">{resetError}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
