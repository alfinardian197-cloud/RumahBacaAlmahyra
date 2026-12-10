import { BookOpenCheck, CalendarDays, HeartHandshake, Star } from 'lucide-react';

interface PassportTurnSummaryCardProps {
  activityTitle: string;
  starsEarned?: number;
  pointsEarned?: number;
  childName?: string;
  levelLabel?: string;
  familyPrompt?: string;
}

export function PassportTurnSummaryCard({
  activityTitle,
  starsEarned,
  pointsEarned,
  childName,
  levelLabel,
  familyPrompt = 'Yuk catat hasil ini di Paspor Baca fisikmu, lalu ceritakan bagian paling seru kepada Ayah, Bunda, atau kakak di rumah!',
}: PassportTurnSummaryCardProps) {
  const todayLabel = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div
      aria-label="Ringkasan untuk Paspor Baca"
      className="mx-auto max-w-2xl rounded-3xl border-2 border-[#A7F3D0] bg-white p-5 sm:p-6 text-left shadow-xs space-y-4 dark:border-[#245C3E] dark:bg-[#10211A]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF3F0] pb-3 dark:border-[#203D30]">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-5 w-5 text-[#087C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
          <h3 className="font-display text-base sm:text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            Ringkasan Catatan Paspor Baca
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          {todayLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#F8FBF9] p-3.5 dark:bg-[#132920] sm:col-span-2">
          <p className="text-[11px] font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
            Aktivitas Selesai
          </p>
          <p className="mt-0.5 font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            {activityTitle}
          </p>
          {(childName || levelLabel) && (
            <p className="mt-1 text-xs font-semibold text-[#087C3B] dark:text-[#6EE7B7]">
              {[childName ? `Nama: ${childName}` : null, levelLabel ? `Jenjang: ${levelLabel}` : null]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-[#FFFBEB] p-3.5 text-center border border-[#FDE68A] dark:border-[#5C4418] dark:bg-[#241C0F] flex flex-col justify-center">
          <p className="text-[11px] font-bold text-[#92400E] dark:text-[#FCD34D]">
            Perolehan Putaran Ini
          </p>
          <div className="mt-1 flex items-center justify-center gap-1.5 font-display text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0] font-mono-tabular">
            <Star className="h-5 w-5 fill-[#FFC51B] text-[#D97706]" aria-hidden="true" />
            <span>
              {starsEarned !== undefined
                ? `+${starsEarned} Bintang`
                : pointsEarned !== undefined
                  ? `+${pointsEarned} Poin`
                  : '+1 Bintang'}
            </span>
          </div>
          {starsEarned !== undefined && pointsEarned !== undefined && (
            <p className="text-[11px] font-bold text-[#087C3B] dark:text-[#6EE7B7] font-mono-tabular">
              +{pointsEarned} Poin Literasi
            </p>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl bg-[#ECFDF5] px-4 py-3 text-xs sm:text-sm font-semibold text-[#1F3A2C] dark:bg-[#132C21] dark:text-[#DCECE4]">
        <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#087C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
        <p className="leading-relaxed">{familyPrompt}</p>
      </div>
    </div>
  );
}
