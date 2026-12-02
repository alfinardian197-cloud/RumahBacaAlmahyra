import { HelpCircle, Mic, Sparkles, Star, Volume2, VolumeX } from 'lucide-react';
import { DEFAULT_LOGO_URL } from '../../data/defaultDb';
import { ResilientImage } from '../ResilientImage';

export type TeacherMood = 'sapa' | 'pujian' | 'petunjuk' | 'semangat';

interface VirtualTeacherBarProps {
  message: string;
  mood: TeacherMood;
  totalStars: number;
  childNickname: string;
  muted: boolean;
  onToggleMute: () => void;
  onRepeatSpeech: () => void;
  onPlayAlmaGreeting?: () => void;
  onOpenVoiceStudio?: () => void;
  onAskHint: () => void;
}

const MOOD_META: Record<
  TeacherMood,
  { badge: string; bubbleBorder: string; badgeBg: string }
> = {
  sapa: {
    badge: 'Kak Alma · Guru Virtual',
    bubbleBorder: 'border-[#86EFAC] bg-[#F2FFF6] dark:border-[#245C3E] dark:bg-[#10261D]',
    badgeBg: 'text-[#087C3B] dark:text-[#6EE7B7]',
  },
  pujian: {
    badge: 'Kak Alma · Hebat Sekali!',
    bubbleBorder: 'border-[#FCD34D] bg-[#FFFBEB] dark:border-[#785A14] dark:bg-[#231D0F]',
    badgeBg: 'text-[#B45309] dark:text-[#FDE68A]',
  },
  petunjuk: {
    badge: 'Kak Alma · Petunjuk Belajar',
    bubbleBorder: 'border-[#7DD3FC] bg-[#F0F9FF] dark:border-[#1E5673] dark:bg-[#10222E]',
    badgeBg: 'text-[#0369A1] dark:text-[#7DD3FC]',
  },
  semangat: {
    badge: 'Kak Alma · Ayo Bermain!',
    bubbleBorder: 'border-[#FDBA74] bg-[#FFF7ED] dark:border-[#7C4319] dark:bg-[#241810]',
    badgeBg: 'text-[#C2410C] dark:text-[#FDBA74]',
  },
};

export function VirtualTeacherBar({
  message,
  mood,
  totalStars,
  childNickname,
  muted,
  onToggleMute,
  onRepeatSpeech,
  onPlayAlmaGreeting,
  onOpenVoiceStudio,
  onAskHint,
}: VirtualTeacherBarProps) {
  const style = MOOD_META[mood];

  return (
    <section
      aria-label="Guru Virtual Kak Alma"
      className={`rounded-3xl border-2 p-4 sm:p-5 shadow-sm transition-colors ${style.bubbleBorder}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Cute Mascot + Speech Bubble */}
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
          <div className="relative shrink-0">
            <div
              className={`h-16 w-16 sm:h-20 sm:w-20 flex items-center justify-center ${
                mood === 'pujian' ? 'animate-bounce' : 'animate-hero-float'
              }`}
            >
              <ResilientImage
                src={DEFAULT_LOGO_URL}
                fallbackSrc={DEFAULT_LOGO_URL}
                alt="Kak Alma Guru Virtual Rumah Baca Almahyra"
                className="h-full w-full object-contain drop-shadow-md"
              />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-extrabold">
              <span className={style.badgeBg}>{style.badge}</span>
              <span aria-hidden="true" className="text-[#94A3B8]">
                ·
              </span>
              <span className="text-[#4A5D54] dark:text-[#A2BCB0]">
                Halo, {childNickname}!
              </span>
            </div>
            <p
              aria-live="polite"
              className="font-display text-base sm:text-lg font-bold leading-snug text-[#10281B] dark:text-[#EDF5F0]"
            >
              “{message}”
            </p>
          </div>
        </div>

        {/* Interactive Kid-Friendly Audio & Star Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            aria-label={`Total bintang ${totalStars}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#FFC51B] bg-[#FFF8DB] px-3.5 py-2 text-sm font-extrabold text-[#92400E] shadow-xs dark:border-[#B45309] dark:bg-[#2B220F] dark:text-[#FDE68A]"
          >
            <Star className="h-5 w-5 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
            <span className="font-mono-tabular text-base">{totalStars}</span>
            <span className="text-xs font-bold">Bintang</span>
          </div>

          <button
            type="button"
            onClick={onRepeatSpeech}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#087C3B] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-xs transition-transform hover:scale-[1.02] hover:bg-[#06612D] whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Dengar Suara</span>
          </button>

          {onPlayAlmaGreeting && (
            <button
              type="button"
              onClick={onPlayAlmaGreeting}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#F58220] bg-[#FFF7ED] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#C2410C] shadow-xs transition-transform hover:scale-[1.02] hover:bg-[#FFEDD5] whitespace-nowrap dark:border-[#9A3412] dark:bg-[#241810] dark:text-[#FDBA74]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Sapaan Alma</span>
            </button>
          )}

          {onOpenVoiceStudio && (
            <button
              type="button"
              onClick={onOpenVoiceStudio}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#10B981] bg-white px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#047857] shadow-xs transition-colors hover:bg-[#ECFDF5] whitespace-nowrap dark:border-[#047857] dark:bg-[#12261E] dark:text-[#6EE7B7]"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>Studio Suara Alma</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAskHint}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#08A9EF] bg-white px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#0369A1] shadow-xs transition-colors hover:bg-[#E0F2FE] whitespace-nowrap dark:bg-[#12261E] dark:text-[#7DD3FC]"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span>Petunjuk</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Aktifkan suara guru virtual' : 'Matikan suara guru virtual'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[#DCE4DF] bg-white px-3 text-[#3B5246] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#DCECE4]"
          >
            {muted ? (
              <VolumeX className="h-5 w-5 text-red-500" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5 text-[#087C3B]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
