import { useEffect, useState, type ReactNode } from 'react';

interface ResilientImageProps {
  src?: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackLabel?: string;
  fallbackTone?: 'emerald' | 'amber' | 'sky' | 'violet';
  renderFallback?: () => ReactNode;
}

const TONE_PALETTE: Record<
  NonNullable<ResilientImageProps['fallbackTone']>,
  { bg: string; fg: string; accent: string }
> = {
  emerald: { bg: 'from-[#E6F7ED] via-[#F4FBF7] to-[#FFF8E1]', fg: '#087C3B', accent: '#FFC51B' },
  amber: { bg: 'from-[#FFF4D6] via-[#FFFDF6] to-[#E6F7ED]', fg: '#B45309', accent: '#087C3B' },
  sky: { bg: 'from-[#E0F2FE] via-[#F4FAFF] to-[#FFFDF6]', fg: '#0369A1', accent: '#FFC51B' },
  violet: { bg: 'from-[#F3E8FF] via-[#FAF5FF] to-[#FFFDF6]', fg: '#6D28D9', accent: '#F59E0B' },
};

function DefaultIllustrationFallback({
  alt,
  label,
  tone = 'emerald',
}: {
  alt: string;
  label?: string;
  tone?: ResilientImageProps['fallbackTone'];
}) {
  const pal = TONE_PALETTE[tone ?? 'emerald'];
  const caption = (label || alt || 'Rumah Baca Almahyra').trim();

  return (
    <div
      role="img"
      aria-label={caption}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br ${pal.bg} p-3 text-center select-none dark:from-[#12261E] dark:via-[#10211A] dark:to-[#182E24]`}
    >
      <svg
        viewBox="0 0 80 64"
        className="h-12 w-14 shrink-0"
        aria-hidden="true"
      >
        <rect x="6" y="10" width="68" height="46" rx="10" fill={pal.fg} fillOpacity="0.12" />
        <path
          d="M16 46 Q28 38 40 44 Q52 38 64 46 L64 20 Q52 14 40 20 Q28 14 16 20 Z"
          fill="#FFFFFF"
          stroke={pal.fg}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1="40" y1="20" x2="40" y2="44" stroke={pal.fg} strokeWidth="2.2" />
        <circle cx="58" cy="14" r="6" fill={pal.accent} />
      </svg>
      <span className="max-w-full px-1 text-[11px] font-bold leading-snug text-[#1F3A2C] line-clamp-2 dark:text-[#CBE0D6]">
        {caption}
      </span>
    </div>
  );
}

export function ResilientImage({
  src,
  fallbackSrc,
  alt,
  className,
  loading = 'eager',
  decoding = 'async',
  fetchPriority,
  fallbackLabel,
  fallbackTone = 'emerald',
  renderFallback,
}: ResilientImageProps) {
  const [activeSrc, setActiveSrc] = useState<string | undefined>(src || fallbackSrc);
  const [exhausted, setExhausted] = useState<boolean>(!src && !fallbackSrc);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    setActiveSrc(src || fallbackSrc);
    setExhausted(!src && !fallbackSrc);
    setLoaded(false);
  }, [src, fallbackSrc]);

  if (exhausted || !activeSrc) {
    if (renderFallback) {
      return <>{renderFallback()}</>;
    }
    return (
      <DefaultIllustrationFallback
        alt={alt}
        label={fallbackLabel}
        tone={fallbackTone}
      />
    );
  }

  const isExternal = /^https?:\/\//i.test(activeSrc);

  return (
    <img
      src={activeSrc}
      alt={alt}
      className={`${className ?? ''} transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-95'}`}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy={isExternal ? 'no-referrer' : undefined}
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (fallbackSrc && activeSrc !== fallbackSrc) {
          setActiveSrc(fallbackSrc);
        } else {
          setExhausted(true);
        }
      }}
    />
  );
}
