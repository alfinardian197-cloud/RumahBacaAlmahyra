import { CheckCircle2, Clock, Sparkles } from 'lucide-react';

interface StepProgressBarProps {
  currentStep: number; // 1-indexed
  totalSteps: number;
  label?: string;
  showDurationHint?: boolean;
  className?: string;
}

export function StepProgressBar({
  currentStep,
  totalSteps,
  label = 'Langkah',
  showDurationHint = true,
  className = '',
}: StepProgressBarProps) {
  const safeTotal = Math.max(1, totalSteps);
  const safeCurrent = Math.min(safeTotal, Math.max(1, currentStep));
  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div
      role="region"
      aria-label={`${label} ${safeCurrent} dari ${safeTotal}`}
      className={`rounded-2xl border border-[#DCE8DF] bg-[#F8FBF9] px-4 py-3 space-y-2 dark:border-[#244536] dark:bg-[#11241B] ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="font-display font-extrabold text-[#087C3B] dark:text-[#6EE7B7] font-mono-tabular">
          {label} {safeCurrent} dari {safeTotal}
        </span>

        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0]">
          {showDurationHint && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#087C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
              Putaran 3–5 menit
            </span>
          )}
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
            {percent}%
          </span>
        </div>
      </div>

      {/* Smooth progress bar */}
      <div
        role="progressbar"
        aria-valuenow={safeCurrent}
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        className="h-3 w-full overflow-hidden rounded-full bg-[#E2ECE6] dark:bg-[#1B3529]"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#087C3B] via-[#34A853] to-[#FFC51B] transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Step dots for concise visual tracking */}
      {safeTotal <= 8 && (
        <div className="flex items-center justify-between gap-1.5 pt-0.5" aria-hidden="true">
          {Array.from({ length: safeTotal }).map((_, idx) => {
            const stepNum = idx + 1;
            const done = stepNum < safeCurrent;
            const active = stepNum === safeCurrent;
            return (
              <span
                key={stepNum}
                className={`h-2 flex-1 rounded-full transition-colors ${
                  done
                    ? 'bg-[#087C3B]'
                    : active
                      ? 'bg-[#FFC51B]'
                      : 'bg-[#DCE8DF] dark:bg-[#244536]'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

interface FriendlyFeedbackBannerProps {
  tone: 'correct' | 'retry';
  message: string;
  hint?: string;
}

export function FriendlyFeedbackBanner({
  tone,
  message,
  hint,
}: FriendlyFeedbackBannerProps) {
  const isCorrect = tone === 'correct';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
        isCorrect
          ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#065F46] dark:border-[#1E5C39] dark:bg-[#0F2A1D] dark:text-[#A7F3D0]'
          : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E] dark:border-[#6B4E16] dark:bg-[#291F0C] dark:text-[#FDE68A]'
      }`}
    >
      {isCorrect ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A] dark:text-[#6EE7B7]" aria-hidden="true" />
      ) : (
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706] dark:text-[#FCD34D]" aria-hidden="true" />
      )}
      <div className="space-y-0.5 text-xs sm:text-sm">
        <p className="font-display font-extrabold leading-snug">{message}</p>
        {hint && <p className="font-medium opacity-90 leading-snug">{hint}</p>}
      </div>
    </div>
  );
}
