import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Gamepad2,
  Hash,
  Palette,
  Sparkles,
  Trophy,
  Type,
  type LucideIcon,
} from 'lucide-react';
import { EARLY_BADGES, EARLY_TROPHIES } from '../../data/earlyLearningData';
import {
  loadEarlyLearningProgress,
  recordEarlyLearningEvent,
  resetEarlyLearningProgress,
  saveEarlyLearningProgress,
  type EarlyLearningEvent,
  type EarlyLearningProgress,
  type EarlyLearningTopicId,
} from '../../utils/earlyLearning';
import {
  playAlmaRealGreeting,
  playHintSound,
  playStarFanfare,
  playSuccessSound,
  playTapSound,
  speakIndonesian,
  stopIndonesianSpeech,
} from '../../utils/earlyLearningAudio';
import { AlphabetModule } from './AlphabetModule';
import { AlmaVoiceStudioModal } from './AlmaVoiceStudioModal';
import { ChildrenStoriesModule } from './ChildrenStoriesModule';
import { CreativityModule } from './CreativityModule';
import { MiniGamesModule } from './MiniGamesModule';
import { NumbersModule } from './NumbersModule';
import { ReadingModule } from './ReadingModule';
import { ParentDashboardPanel, RewardsPanel } from './RewardsAndParentModule';
import { VirtualTeacherBar, type TeacherMood } from './VirtualTeacherBar';

export type EarlyLearningSectionId =
  | EarlyLearningTopicId
  | 'penghargaan'
  | 'orang-tua';

interface EarlyLearningHubProps {
  initialSection?: EarlyLearningSectionId;
  onBackHome?: () => void;
}

const MODULE_TABS: Array<{
  id: EarlyLearningSectionId;
  label: string;
  shortDesc: string;
  icon: LucideIcon;
  bgActive: string;
  iconColor: string;
  welcomeSpeech: string;
  hintSpeech: string;
}> = [
  {
    id: 'huruf',
    label: 'Huruf A–Z',
    shortDesc: 'Kenal & tebalkan huruf',
    icon: Type,
    bgActive: 'bg-[#DC2626] border-[#DC2626] text-white',
    iconColor: 'text-[#DC2626]',
    welcomeSpeech: 'Halo! Ayo belajar mengenal huruf A sampai Z dan menebalkannya bersama Kak Alma!',
    hintSpeech: 'Ketuk huruf di bawah untuk mendengar bunyinya, lalu tarik jari atau mouse mengikuti garis putus-putus!',
  },
  {
    id: 'angka',
    label: 'Angka 1–20',
    shortDesc: 'Hitung & tambah kurang',
    icon: Hash,
    bgActive: 'bg-[#0284C7] border-[#0284C7] text-white',
    iconColor: 'text-[#0284C7]',
    welcomeSpeech: 'Ayo belajar angka 1 sampai 20, menghitung gambar, dan latihan tambah kurang sederhana!',
    hintSpeech: 'Ketuk gambar satu per satu untuk menghitung jumlahnya, lalu pilih angka yang cocok!',
  },
  {
    id: 'membaca',
    label: 'Membaca',
    shortDesc: 'Suku kata & kalimat',
    icon: Sparkles,
    bgActive: 'bg-[#087C3B] border-[#087C3B] text-white',
    iconColor: 'text-[#087C3B]',
    welcomeSpeech: 'Ayo belajar membaca suku kata ba, bi, bu, be, bo lalu merakitnya menjadi kata!',
    hintSpeech: 'Ketuk tombol suku kata untuk mendengar bunyinya, lalu gabungkan dua suku kata menjadi satu kata!',
  },
  {
    id: 'game',
    label: 'Game Edukasi',
    shortDesc: '6 permainan seru',
    icon: Gamepad2,
    bgActive: 'bg-[#7C3AED] border-[#7C3AED] text-white',
    iconColor: 'text-[#7C3AED]',
    welcomeSpeech: 'Waktunya bermain sambil belajar! Pilih salah satu dari enam permainan seru di bawah!',
    hintSpeech: 'Perhatikan gambar dan dengarkan suara Kak Alma, lalu ketuk pilihan jawaban yang paling cocok!',
  },
  {
    id: 'kreativitas',
    label: 'Mewarnai',
    shortDesc: 'Warnai, gambar & bentuk',
    icon: Palette,
    bgActive: 'bg-[#EC4899] border-[#EC4899] text-white',
    iconColor: 'text-[#EC4899]',
    welcomeSpeech: 'Ayo berkreasi! Kamu bisa mewarnai gambar, menggambar bebas, serta mengenal warna dan bentuk!',
    hintSpeech: 'Pilih warna krayon favoritmu dulu, lalu ketuk bagian gambar putih untuk mewarnainya!',
  },
  {
    id: 'cerita',
    label: 'Cerita Anak',
    shortDesc: 'Dongeng, fabel & moral',
    icon: BookOpen,
    bgActive: 'bg-[#F58220] border-[#F58220] text-white',
    iconColor: 'text-[#F58220]',
    welcomeSpeech: 'Yuk pilih dongeng bergambar, cerita fabel, atau cerita moral lalu dengarkan suaranya!',
    hintSpeech: 'Ketuk salah satu cerita, lalu tekan tombol Bacakan Halaman atau Baca Otomatis!',
  },
  {
    id: 'penghargaan',
    label: 'Penghargaan',
    shortDesc: 'Bintang, lencana & piala',
    icon: Trophy,
    bgActive: 'bg-[#D97706] border-[#D97706] text-white',
    iconColor: 'text-[#D97706]',
    welcomeSpeech: 'Wah, lihat koleksi bintang, lencana, dan piala hebat yang sudah kamu kumpulkan!',
    hintSpeech: 'Selesaikan berbagai aktivitas di menu huruf, angka, membaca, game, mewarnai, dan cerita untuk membuka semua lencana!',
  },
  {
    id: 'orang-tua',
    label: 'Orang Tua',
    shortDesc: 'Laporan perkembangan',
    icon: BarChart3,
    bgActive: 'bg-[#1D4ED8] border-[#1D4ED8] text-white',
    iconColor: 'text-[#1D4ED8]',
    welcomeSpeech: 'Selamat datang Ayah dan Bunda! Di sini tersaji perkembangan belajar anak secara lengkap.',
    hintSpeech: 'Gunakan daftar materi yang perlu diulang untuk mendampingi latihan singkat 5 menit setiap hari.',
  },
];

export function EarlyLearningHub({
  initialSection = 'huruf',
  onBackHome,
}: EarlyLearningHubProps) {
  const [activeSection, setActiveSection] = useState<EarlyLearningSectionId>(initialSection);
  const [progress, setProgress] = useState<EarlyLearningProgress>(() =>
    loadEarlyLearningProgress(),
  );
  const [muted, setMuted] = useState(false);
  const [teacherMessage, setTeacherMessage] = useState(
    'Halo Sahabat Cilik! Aku Kak Alma. Ayo kita belajar huruf, angka, membaca, mewarnai, dan bermain bersama!',
  );
  const [teacherMood, setTeacherMood] = useState<TeacherMood>('sapa');
  const [celebrationToast, setCelebrationToast] = useState<string | null>(null);
  const [voiceStudioOpen, setVoiceStudioOpen] = useState(false);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    return () => {
      stopIndonesianSpeech();
    };
  }, []);

  const handleSpeak = useCallback(
    (text: string, mood: TeacherMood = 'sapa', options?: { skipSpeech?: boolean }) => {
      setTeacherMessage(text);
      setTeacherMood(mood);
      if (mood === 'pujian') {
        playSuccessSound(muted);
      } else if (mood === 'petunjuk') {
        playHintSound(muted);
      } else {
        playTapSound(muted);
      }
      if (!options?.skipSpeech) {
        speakIndonesian(text, { muted, mood });
      }
    },
    [muted],
  );

  const handleRecordEvent = useCallback(
    (event: EarlyLearningEvent) => {
      setProgress((prev) => {
        const res = recordEarlyLearningEvent(prev, event);
        saveEarlyLearningProgress(res.nextState);

        if (res.newlyUnlockedTrophies.length > 0) {
          const trophy = EARLY_TROPHIES.find((t) => t.id === res.newlyUnlockedTrophies[0]);
          if (trophy) {
            playStarFanfare(muted);
            setCelebrationToast(`🏆 Piala Baru Terbuka: ${trophy.title}!`);
          }
        } else if (res.newlyUnlockedBadges.length > 0) {
          const badge = EARLY_BADGES.find((b) => b.id === res.newlyUnlockedBadges[0]);
          if (badge) {
            playStarFanfare(muted);
            setCelebrationToast(`🏅 Lencana Baru Terbuka: ${badge.title}!`);
          }
        } else if (event.success && (event.stars ?? 1) > 0) {
          setCelebrationToast(`⭐ +${event.stars ?? 1} Bintang · ${event.label}`);
        }

        return res.nextState;
      });
    },
    [muted],
  );

  useEffect(() => {
    if (!celebrationToast) return;
    const timer = window.setTimeout(() => setCelebrationToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [celebrationToast]);

  const handleSelectSection = (id: EarlyLearningSectionId) => {
    stopIndonesianSpeech();
    setActiveSection(id);
    const meta = MODULE_TABS.find((t) => t.id === id);
    if (meta) {
      handleSpeak(meta.welcomeSpeech, 'sapa');
    }
  };

  const activeMeta = MODULE_TABS.find((t) => t.id === activeSection) ?? MODULE_TABS[0];

  return (
    <section
      aria-label="Taman Belajar Interaktif Anak Usia 3 sampai 6 Tahun"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-5"
    >
      {/* Top Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
            Ruang PAUD Interaktif · Rumah Baca Almahyra · Usia 3–6 Tahun
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Taman Belajar Ceria Sahabat Cilik
          </h1>
        </div>

        {onBackHome && (
          <button
            type="button"
            onClick={() => {
              stopIndonesianSpeech();
              onBackHome();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#DCE8DF] bg-white px-4 py-2 text-xs sm:text-sm font-extrabold text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        )}
      </div>

      {/* Guru Virtual (Kak Alma) Companion Bar */}
      <VirtualTeacherBar
        message={teacherMessage}
        mood={teacherMood}
        totalStars={progress.totalStars}
        childNickname={progress.childNickname}
        muted={muted}
        onToggleMute={() => {
          setMuted((m) => {
            if (!m) stopIndonesianSpeech();
            return !m;
          });
        }}
        onRepeatSpeech={() => speakIndonesian(teacherMessage, { muted: false, mood: teacherMood })}
        onPlayAlmaGreeting={() => {
          setTeacherMessage('Halo, namaku Alma! Aku umur 4 tahun, ayo belajar sambil bermain bersama!');
          setTeacherMood('sapa');
          playAlmaRealGreeting(false);
        }}
        onOpenVoiceStudio={() => setVoiceStudioOpen(true)}
        onAskHint={() => handleSpeak(activeMeta.hintSpeech, 'petunjuk')}
      />

      {/* Star / Badge Unlock Toast */}
      {celebrationToast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border-2 border-[#FFC51B] bg-[#FFFBEB] px-4 py-2.5 text-center font-display text-sm sm:text-base font-extrabold text-[#92400E] shadow-sm"
        >
          {celebrationToast}
        </div>
      )}

      {/* Big Kid-Friendly Module Navigation Grid (8 Modules) */}
      <nav
        aria-label="Menu pembelajaran interaktif usia 3 sampai 6 tahun"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5"
      >
        {MODULE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectSection(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-3xl border-2 px-2.5 py-3 text-center transition-transform hover:-translate-y-0.5 ${
                isActive
                  ? `${tab.bgActive} shadow-md scale-[1.02]`
                  : 'border-[#DCE8DF] bg-white text-[#10281B] hover:border-[#FFC51B] hover:bg-[#FFFDF6] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
              }`}
            >
              <Icon
                className={`h-6 w-6 shrink-0 ${isActive ? 'text-white' : tab.iconColor}`}
                aria-hidden="true"
              />
              <span className="font-display text-xs sm:text-sm font-extrabold leading-tight">
                {tab.label}
              </span>
              <span
                className={`text-[10px] font-semibold leading-tight hidden sm:block ${
                  isActive ? 'text-white/90' : 'text-[#4A5D54] dark:text-[#A2BCB0]'
                }`}
              >
                {tab.shortDesc}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Active Learning Workspace */}
      <div>
        {activeSection === 'huruf' && (
          <AlphabetModule
            masteredLetters={progress.masteredLetters}
            tracedLetters={progress.tracedLetters}
            onSpeak={handleSpeak}
            onRecordEvent={handleRecordEvent}
          />
        )}

        {activeSection === 'angka' && (
          <NumbersModule
            masteredNumbers={progress.masteredNumbers}
            onSpeak={handleSpeak}
            onRecordEvent={handleRecordEvent}
          />
        )}

        {activeSection === 'membaca' && (
          <ReadingModule
            masteredSyllables={progress.masteredSyllables}
            masteredWords={progress.masteredWords}
            muted={muted}
            onSpeak={handleSpeak}
            onRecordEvent={handleRecordEvent}
          />
        )}

        {activeSection === 'game' && (
          <MiniGamesModule onSpeak={handleSpeak} onRecordEvent={handleRecordEvent} />
        )}

        {activeSection === 'kreativitas' && (
          <CreativityModule
            masteredColors={progress.masteredColors}
            masteredShapes={progress.masteredShapes}
            onSpeak={handleSpeak}
            onRecordEvent={handleRecordEvent}
          />
        )}

        {activeSection === 'cerita' && (
          <ChildrenStoriesModule
            completedStories={progress.completedStories}
            muted={muted}
            onSpeak={handleSpeak}
            onRecordEvent={handleRecordEvent}
          />
        )}

        {activeSection === 'penghargaan' && (
          <RewardsPanel
            progress={progress}
            onJumpToTopic={(topic) => handleSelectSection(topic)}
          />
        )}

        {activeSection === 'orang-tua' && (
          <ParentDashboardPanel
            progress={progress}
            onUpdateNickname={(nickname) => {
              setProgress((prev) => {
                const next = { ...prev, childNickname: nickname };
                saveEarlyLearningProgress(next);
                return next;
              });
            }}
            onResetProgress={() => {
              const fresh = resetEarlyLearningProgress(progress.childNickname);
              setProgress(fresh);
              handleSpeak('Data perkembangan belajar sudah dimulai ulang dari awal.', 'sapa');
            }}
            onJumpToTopic={(topic) => handleSelectSection(topic)}
          />
        )}
      </div>

      <AlmaVoiceStudioModal
        open={voiceStudioOpen}
        onClose={() => setVoiceStudioOpen(false)}
      />
    </section>
  );
}
