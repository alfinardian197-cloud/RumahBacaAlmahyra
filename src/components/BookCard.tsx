import { useEffect, useState } from 'react';
import { BookOpen, Clock, Heart, Sparkles, Square, Star, Volume2 } from 'lucide-react';
import type { Book, LandingConfig, ReadingProgress } from '../types/almahyra';
import { speakIndonesian, stopIndonesianSpeech } from '../utils/earlyLearningAudio';
import { CustomBookCoverSvg } from './CustomBookCoverSvg';
import { ResilientImage } from './ResilientImage';

interface BookCardProps {
  book: Book;
  config: LandingConfig;
  progress?: ReadingProgress;
  onRead: (book: Book) => void;
  onToggleFavorite: (book: Book) => void;
  compact?: boolean;
}

function getChildFriendlyBookSummary(book: Book): string {
  const raw = (book.deskripsi ?? '').trim();
  const cleaned = raw
    .replace(/Lisensi\s+[^.]+\./gi, '')
    .replace(/Integrasi\s*:[^.]*\.?/gi, '')
    .replace(/Catatan\s+kurasi\s*:[^.]*\.?/gi, '')
    .replace(/Subtema\s*:\s*/gi, 'Tema: ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length >= 12) return cleaned;
  return `Cerita ${book.kategori.toLowerCase()} ramah anak untuk jenjang ${book.jenjangPembaca ?? 'semua usia'}.`;
}

export function BookCard({
  book,
  config,
  progress,
  onRead,
  onToggleFavorite,
  compact = false,
}: BookCardProps) {
  const isFav = Boolean(progress?.isFavorite);
  const hasBookmark = Boolean(progress && progress.lastPage > 0);
  const readingMinutes = book.estimasiMenit ?? 5;
  const readerLevel = book.jenjangPembaca ?? 'Semua Usia';
  const childSummary = getChildFriendlyBookSummary(book);
  const [speakingSummary, setSpeakingSummary] = useState(false);

  useEffect(() => {
    return () => {
      if (speakingSummary) {
        stopIndonesianSpeech();
      }
    };
  }, [speakingSummary]);

  const handleToggleReadSummary = () => {
    if (typeof window === 'undefined') return;
    if (speakingSummary) {
      stopIndonesianSpeech();
      setSpeakingSummary(false);
      return;
    }
    setSpeakingSummary(true);
    speakIndonesian(`${book.judul}. Ditulis oleh ${book.penulis}. ${childSummary}`, {
      mood: 'cerita',
      rate: 0.96,
      onEnd: () => setSpeakingSummary(false),
    });
  };

  const hasCoverImage = Boolean(book.coverUrl?.trim());

  return (
    <article className="book-3d-card flex flex-col justify-between rounded-2xl border border-[#E2E8E5] bg-white p-4 transition-colors hover:border-[#BFD0C7]">
      <div>
        <div
          className={`relative aspect-4/3 w-full overflow-hidden rounded-xl border border-[#EEF3F0] ${
            hasCoverImage && book.coverUrl
              ? 'bg-gradient-to-br from-[#EAF2ED] via-[#F7F9F7] to-[#FDF9EE] p-1.5'
              : 'bg-[#F2F6F4]'
          }`}
        >
          {hasCoverImage && book.coverUrl ? (
            <ResilientImage
              src={book.coverUrl}
              alt={`Sampul ${book.judul}`}
              loading="eager"
              className="h-full w-full object-contain drop-shadow-xs"
              renderFallback={() => <CustomBookCoverSvg book={book} />}
            />
          ) : (
            <CustomBookCoverSvg book={book} />
          )}

          {book.pilihanAlmahyra && (
            <span
              className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-white shadow-xs"
              style={{ backgroundColor: config.accentColor }}
            >
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              Pilihan
            </span>
          )}

          <button
            type="button"
            onClick={() => onToggleFavorite(book)}
            aria-pressed={isFav}
            aria-label={isFav ? `Hapus ${book.judul} dari favorit` : `Tandai ${book.judul} sebagai favorit`}
            className={`absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-xl border shadow-xs transition-colors ${
              isFav
                ? 'border-rose-300 bg-rose-50 text-rose-600'
                : 'border-[#DCE4DF] bg-white/95 text-[#4A5D54] hover:text-rose-600'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A5D54]">
            <span className="font-bold" style={{ color: 'var(--brand-primary-ink)' }}>
              {book.kategori}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold">{readerLevel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {readingMinutes} mnt
            </span>
          </div>

          <h3 className="font-display text-base sm:text-lg font-extrabold leading-snug text-[#111C17] line-clamp-2">
            {book.judul}
          </h3>
          <p className="text-xs font-medium text-[#4A5D54] truncate">
            {book.penulis}
            {book.status === 'Tersedia' ? ' · Tersedia' : ` · ${book.status}`}
          </p>

          {!compact && (
            <p className="text-xs leading-relaxed text-[#4A5D54] line-clamp-2">
              {childSummary}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-2.5 border-t border-[#EEF3F0] pt-3">
        {hasBookmark && progress && (
          <p className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--brand-accent-ink)' }}>
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Penanda terakhir: Halaman {progress.lastPage + 1} dari {progress.totalPages}
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRead(book)}
            style={{ backgroundColor: config.primaryColor }}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold text-white shadow-xs transition-opacity hover:opacity-95 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{hasBookmark ? 'Lanjut Baca' : 'Baca Cerita'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleReadSummary}
            aria-pressed={speakingSummary}
            aria-label={
              speakingSummary
                ? `Hentikan suara ringkasan ${book.judul}`
                : `Dengarkan ringkasan ${book.judul}`
            }
            title="Dengar Ringkasan"
            className={`inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-2xl border-2 transition-colors ${
              speakingSummary
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'border-[#DCE4DF] bg-white text-[#111C17] hover:bg-[#F2F6F4]'
            }`}
          >
            {speakingSummary ? (
              <Square className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
