import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  Music,
  RotateCcw,
  ShieldCheck,
  Star,
  Trophy,
  Unlock,
  UserCheck,
  Volume2,
} from 'lucide-react';
import {
  generateParentGateChallenge,
  getArenaParentInsights,
  verifyParentGateAnswer,
  type ArenaProgressState,
  type ChildAgeGroup,
} from '../../utils/arenaEngine';
import {
  isArenaBgmEnabled,
  setArenaBgmEnabled,
  setMasterAudioVolume,
} from '../../utils/earlyLearningAudio';

interface ArenaParentDashboardProps {
  progress: ArenaProgressState;
  onUpdateProfile: (next: Partial<ArenaProgressState['profile']>) => void;
  onUpdateSettings: (next: Partial<ArenaProgressState['settings']>) => void;
  onResetProgress: () => void;
}

const AVATAR_CHOICES = ['🦁', '🐰', '🐼', '🦋', '🦊', '🐯', '🐢', '🦉'];

export function ArenaParentDashboard({
  progress,
  onUpdateProfile,
  onUpdateSettings,
  onResetProgress,
}: ArenaParentDashboardProps) {
  const insights = useMemo(() => getArenaParentInsights(progress), [progress]);

  // Parent Gate (Gerbang Orang Tua)
  const [gateSeed, setGateSeed] = useState(42);
  const challenge = useMemo(() => generateParentGateChallenge(gateSeed), [gateSeed]);
  const [gateInput, setGateInput] = useState('');
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [gateError, setGateError] = useState('');

  // Editable form fields once unlocked
  const [childName, setChildName] = useState(progress.profile.name);
  const [ageGroup, setAgeGroup] = useState<ChildAgeGroup>(progress.profile.ageGroup);
  const [avatarEmoji, setAvatarEmoji] = useState(progress.profile.avatarEmoji);
  const [playLimit, setPlayLimit] = useState(progress.settings.dailyPlayLimitMinutes);
  const [volume, setVolume] = useState(progress.settings.volume);
  const [bgm, setBgm] = useState(() => isArenaBgmEnabled() || progress.settings.bgmEnabled);
  const [savedNotice, setSavedNotice] = useState('');

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (verifyParentGateAnswer(challenge, gateInput)) {
      setGateUnlocked(true);
      setGateError('');
      setGateInput('');
    } else {
      setGateError('Jawaban belum tepat. Silakan hitung sekali lagi untuk membuka pengaturan.');
      setGateSeed((s) => s + 17);
      setGateInput('');
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: childName.trim() || 'Adik Hebat',
      ageGroup,
      avatarEmoji,
    });
    const clampedVol = setMasterAudioVolume(volume);
    const nextBgm = setArenaBgmEnabled(bgm);
    onUpdateSettings({
      dailyPlayLimitMinutes: playLimit,
      volume: clampedVol,
      bgmEnabled: nextBgm,
    });
    setSavedNotice('Pengaturan profil anak, volume, dan batas waktu bermain berhasil disimpan.');
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <section className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-6 space-y-5 dark:border-[#203D30] dark:bg-[#10211A]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
              Dashboard Orang Tua &amp; Guru PAUD / TK
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              Laporan Perkembangan {progress.profile.avatarEmoji} {progress.profile.name} ({progress.profile.ageGroup})
            </h2>
            <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
              Seluruh data tersimpan aman di perangkat ini tanpa iklan, tanpa chat publik, dan ramah privasi anak.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[#ECFDF5] px-4 py-2 text-xs font-extrabold text-[#087C3B] border border-[#A7F3D0] dark:bg-[#132920] dark:border-[#245C3E] dark:text-[#6EE7B7]">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>
              Durasi Hari Ini: {progress.todayPlayMinutes} / {progress.settings.dailyPlayLimitMinutes} menit
            </span>
          </div>
        </div>

        {/* 4 Key Metrics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#DCE8DF] bg-[#FFFDF6] p-4 dark:border-[#244536] dark:bg-[#132920]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Total Bintang</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#D97706] flex items-center gap-1.5">
              <Star className="h-5 w-5 fill-[#FFC51B] text-[#D97706]" aria-hidden="true" />
              {insights.totalStars}
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCE8DF] bg-[#FFFDF6] p-4 dark:border-[#244536] dark:bg-[#132920]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Sesi Dimainkan</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
              {insights.totalGamesPlayed} kali
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCE8DF] bg-[#FFFDF6] p-4 dark:border-[#244536] dark:bg-[#132920]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Medali Terkumpul</p>
            <p className="mt-1 font-display text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              🥇 {insights.goldMedals} · 🥈 {insights.silverMedals} · 🥉 {insights.bronzeMedals}
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCE8DF] bg-[#FFFDF6] p-4 dark:border-[#244536] dark:bg-[#132920]">
            <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">Trofi Kategori</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#7C3AED] dark:text-[#C4B5FD] flex items-center gap-1.5">
              <Trophy className="h-5 w-5" aria-hidden="true" />
              {progress.unlockedTrophies.length} / 13
            </p>
          </div>
        </div>
      </section>

      {/* Mastered vs Needs Practice */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#A7F3D0] bg-[#F0FDF4] p-5 space-y-3 dark:border-[#245C3E] dark:bg-[#0F241A]">
          <h3 className="font-display text-base font-extrabold text-[#087C3B] dark:text-[#6EE7B7] flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            Materi yang Sudah Dikuasai ({insights.masteredCategories.length})
          </h3>
          {insights.masteredCategories.length === 0 ? (
            <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
              Belum ada kategori yang mencapai penguasaan &ge;75%. Ajak anak mencoba permainan favoritnya!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {insights.masteredCategories.map((c) => (
                <span
                  key={c.categoryId}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#10281B] border border-[#BBF7D0] dark:bg-[#132920] dark:text-[#EDF5F0]"
                >
                  <span>{c.emoji}</span>
                  <span>{c.title}</span>
                  <span className="font-mono-tabular text-[#087C3B] dark:text-[#6EE7B7]">
                    ({c.averageBestScore}%)
                  </span>
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-[#FDE68A] bg-[#FFFBEB] p-5 space-y-3 dark:border-[#5C4418] dark:bg-[#241C0F]">
          <h3 className="font-display text-base font-extrabold text-[#B45309] dark:text-[#FCD34D] flex items-center gap-2">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
            Rekomendasi Latihan Selanjutnya ({insights.needsPracticeCategories.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {insights.needsPracticeCategories.slice(0, 7).map((c) => (
              <span
                key={c.categoryId}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#3B5246] border border-[#FDE68A] dark:bg-[#10211A] dark:text-[#DCECE4]"
              >
                <span>{c.emoji}</span>
                <span>{c.title}</span>
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Progress per 13 Categories */}
      <section className="rounded-3xl border border-[#DCE8DF] bg-white p-5 sm:p-6 space-y-4 dark:border-[#203D30] dark:bg-[#10211A]">
        <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          Progres 13 Kategori Pembelajaran
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {insights.categoryStats.map((cat) => (
            <div
              key={cat.categoryId}
              className="rounded-2xl border border-[#E2E8E5] bg-[#FFFDF6] p-3.5 space-y-2 dark:border-[#244536] dark:bg-[#132920]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0] truncate">
                  {cat.emoji} {cat.title}
                </span>
                <span className="font-mono-tabular text-[11px] font-bold text-[#087C3B] dark:text-[#6EE7B7] shrink-0">
                  {cat.playedGames}/{cat.totalGames} game
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8E5] dark:bg-[#1E3A2D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#087C3B] to-[#7ED321] transition-all"
                  style={{ width: `${cat.completionPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#4A5D54] dark:text-[#A2BCB0]">
                <span>Rata-rata: {cat.averageBestScore}%</span>
                <span>{cat.hasTrophy ? '🏆 Trofi Diraih' : `⭐ ${cat.totalStarsInCategory}`}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Play History */}
      <section className="rounded-3xl border border-[#DCE8DF] bg-white p-5 sm:p-6 space-y-3 dark:border-[#203D30] dark:bg-[#10211A]">
        <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          Riwayat Permainan Terbaru
        </h3>
        {progress.history.length === 0 ? (
          <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
            Belum ada riwayat permainan. Setelah anak menyelesaikan permainan di Arena Bermain, catatan skor dan bintang akan tampil otomatis di sini.
          </p>
        ) : (
          <div className="divide-y divide-[#EEF3F0] dark:divide-[#203D30]">
            {progress.history.slice(0, 10).map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#10281B] dark:text-[#EDF5F0]">{entry.gameTitle}</p>
                  <p className="text-[11px] text-[#4A5D54] dark:text-[#A2BCB0]">
                    Level {entry.difficulty} · {new Date(entry.playedAt).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono-tabular font-extrabold">
                  <span className="text-[#D97706]">+{entry.starsEarned} ⭐</span>
                  <span className="text-[#087C3B] dark:text-[#6EE7B7]">
                    {entry.medal === 'emas' ? '🥇 Emas' : entry.medal === 'perak' ? '🥈 Perak' : '🥉 Perunggu'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PARENT GATE (GERBANG ORANG TUA) PROTECTED SETTINGS */}
      <section className="rounded-3xl border-2 border-[#BFDBFE] bg-[#EFF6FF] p-5 sm:p-6 space-y-4 dark:border-[#1D446B] dark:bg-[#101E2E]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {gateUnlocked ? (
              <Unlock className="h-5 w-5 text-[#087C3B]" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
            )}
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Pengaturan Orang Tua &amp; Guru (Gerbang Orang Tua)
              </h3>
              <p className="text-xs text-[#4A5D54] dark:text-[#A2BCB0]">
                Dilindungi verifikasi sederhana agar pengaturan profil, volume, dan batas waktu aman dari sentuhan tak sengaja anak.
              </p>
            </div>
          </div>
          {gateUnlocked && (
            <button
              type="button"
              onClick={() => setGateUnlocked(false)}
              className="rounded-xl border border-[#BFDBFE] bg-white px-3 py-1.5 text-xs font-extrabold text-[#1D4ED8]"
            >
              Kunci Kembali
            </button>
          )}
        </div>

        {!gateUnlocked ? (
          <form onSubmit={handleUnlock} className="rounded-2xl bg-white p-4 sm:p-5 space-y-3 border border-[#BFDBFE] dark:bg-[#10211A] dark:border-[#244536]">
            <p className="font-display text-sm font-extrabold text-[#10281B] dark:text-[#EDF5F0] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#087C3B]" aria-hidden="true" />
              Verifikasi Orang Tua: {challenge.question}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="parent-gate-answer" className="sr-only">
                Jawaban verifikasi orang tua
              </label>
              <input
                id="parent-gate-answer"
                type="text"
                inputMode="numeric"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="Ketik angka jawaban..."
                className="w-44 rounded-xl border border-[#CBD5E1] bg-[#FFFDF6] px-3.5 py-2.5 text-sm font-bold text-[#10281B] focus:border-[#087C3B] focus:outline-none dark:border-[#244536] dark:bg-[#132920] dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087C3B] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#06612D]"
              >
                Buka Pengaturan
              </button>
            </div>
            {gateError && <p className="text-xs font-bold text-rose-600">{gateError}</p>}
          </form>
        ) : (
          <form onSubmit={handleSaveSettings} className="rounded-2xl bg-white p-5 space-y-4 border border-[#BFDBFE] dark:bg-[#10211A] dark:border-[#244536]">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="arena-child-name" className="block text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  Nama Panggilan Anak (tanpa data pribadi sensitif)
                </label>
                <input
                  id="arena-child-name"
                  type="text"
                  maxLength={28}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#FFFDF6] px-3.5 py-2 text-sm font-bold text-[#10281B] dark:border-[#244536] dark:bg-[#132920] dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="arena-age-group" className="block text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  Kelompok Usia Belajar
                </label>
                <select
                  id="arena-age-group"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as ChildAgeGroup)}
                  className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#FFFDF6] px-3.5 py-2 text-sm font-bold text-[#10281B] dark:border-[#244536] dark:bg-[#132920] dark:text-white"
                >
                  <option value="PAUD">PAUD (Level Mudah · Angka 1–5)</option>
                  <option value="TK A">TK Kelompok A (Level Sedang · Angka 1–10)</option>
                  <option value="TK B">TK Kelompok B (Level Sulit · Angka 1–20)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                Pilih Avatar Hewan Lucu Anak:
              </span>
              <div className="flex flex-wrap gap-2">
                {AVATAR_CHOICES.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatarEmoji(av)}
                    aria-label={`Pilih avatar ${av}`}
                    aria-pressed={avatarEmoji === av}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-2xl ${
                      avatarEmoji === av
                        ? 'border-[#087C3B] bg-[#ECFDF5] scale-105'
                        : 'border-[#DCE4DF] bg-white dark:bg-[#132920]'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2 border-t border-[#EEF3F0] dark:border-[#203D30]">
              <div>
                <label htmlFor="arena-volume-slider" className="flex items-center gap-1.5 text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  <Volume2 className="h-4 w-4 text-[#087C3B]" aria-hidden="true" />
                  Volume Suara: {Math.round(volume * 100)}%
                </label>
                <input
                  id="arena-volume-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="mt-2 w-full accent-[#087C3B]"
                />
              </div>

              <div>
                <label htmlFor="arena-play-limit" className="flex items-center gap-1.5 text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  <Clock className="h-4 w-4 text-[#F58220]" aria-hidden="true" />
                  Batas Waktu Harian
                </label>
                <select
                  id="arena-play-limit"
                  value={playLimit}
                  onChange={(e) => setPlayLimit(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#FFFDF6] px-3 py-2 text-xs font-bold text-[#10281B] dark:border-[#244536] dark:bg-[#132920] dark:text-white"
                >
                  <option value={15}>15 menit / hari</option>
                  <option value={30}>30 menit / hari (Disarankan)</option>
                  <option value={45}>45 menit / hari</option>
                  <option value={60}>60 menit / hari</option>
                </select>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#DCE4DF] bg-[#FFFDF6] px-3.5 py-2.5 dark:border-[#244536] dark:bg-[#132920]">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                  <Music className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
                  Musik Latar Ceria
                </span>
                <input
                  type="checkbox"
                  checked={bgm}
                  onChange={(e) => setBgm(e.target.checked)}
                  aria-label="Aktifkan musik latar ceria"
                  className="h-5 w-5 accent-[#087C3B]"
                />
              </div>
            </div>

            {savedNotice && (
              <p role="status" className="rounded-xl bg-[#ECFDF5] px-3.5 py-2 text-xs font-bold text-[#087C3B]">
                {savedNotice}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setSavedNotice('Progres permainan di perangkat ini telah diatur ulang.');
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Progres Permainan
              </button>

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087C3B] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#06612D]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Simpan Pengaturan Orang Tua
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
