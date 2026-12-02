import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { EARLY_STORIES, type EarlyStory } from '../../data/earlyLearningData';
import type { EarlyLearningEvent } from '../../utils/earlyLearning';
import { speakIndonesian, stopIndonesianSpeech } from '../../utils/earlyLearningAudio';
import { ResilientImage } from '../ResilientImage';

interface ChildrenStoriesModuleProps {
  completedStories: string[];
  muted: boolean;
  onSpeak: (text: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onRecordEvent: (event: EarlyLearningEvent) => void;
}

const GENRE_FILTERS = ['Semua', 'Dongeng Bergambar', 'Cerita Fabel', 'Cerita Moral'] as const;

export function ChildrenStoriesModule({
  completedStories,
  muted,
  onSpeak,
  onRecordEvent,
}: ChildrenStoriesModuleProps) {
  const [genreFilter, setGenreFilter] = useState<(typeof GENRE_FILTERS)[number]>('Semua');
  const [activeStory, setActiveStory] = useState<EarlyStory | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [autoReading, setAutoReading] = useState(false);

  const visibleStories =
    genreFilter === 'Semua'
      ? EARLY_STORIES
      : EARLY_STORIES.filter((s) => s.genre === genreFilter);

  useEffect(() => {
    return () => {
      stopIndonesianSpeech();
    };
  }, []);

  const openStory = (story: EarlyStory) => {
    stopIndonesianSpeech();
    setAutoReading(false);
    setActiveStory(story);
    setPageIdx(0);
    onSpeak(`Ayo dengarkan cerita ${story.title}. ${story.pages[0].text}`, 'sapa');
  };

  const readCurrentPage = (story: EarlyStory, idx: number, continueAuto = false) => {
    const page = story.pages[idx];
    if (!page) return;
    speakIndonesian(`${page.title}. ${page.text}`, {
      muted,
      mood: 'cerita',
      rate: 0.94,
      onEnd: () => {
        if (continueAuto && idx < story.pages.length - 1) {
          setPageIdx(idx + 1);
          readCurrentPage(story, idx + 1, true);
        } else {
          setAutoReading(false);
        }
      },
    });
  };

  const handleFinishStory = (story: EarlyStory) => {
    stopIndonesianSpeech();
    setAutoReading(false);
    onSpeak(
      `Hore! Kamu selesai mendengarkan cerita ${story.title}! Pesan baiknya: ${story.moral}`,
      'pujian',
    );
    onRecordEvent({
      topic: 'cerita',
      label: `Menyelesaikan cerita "${story.title}"`,
      success: true,
      stars: 3,
      completedStoryId: story.id,
    });
  };

  if (activeStory) {
    const page = activeStory.pages[pageIdx];
    const isLastPage = pageIdx === activeStory.pages.length - 1;
    const isCompleted = completedStories.includes(activeStory.id);

    return (
      <div className="rounded-3xl border-2 border-[#DCE8DF] bg-white p-5 sm:p-7 shadow-sm space-y-5 dark:border-[#244536] dark:bg-[#10211A]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopIndonesianSpeech();
              setAutoReading(false);
              setActiveStory(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-[#DCE4DF] bg-[#FFFDF6] px-4 py-2 text-xs font-extrabold text-[#10281B] hover:bg-[#FFF8E8]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Daftar Cerita
          </button>

          <div className="text-center">
            <p className="text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
              {activeStory.genre} · Halaman {pageIdx + 1} dari {activeStory.pages.length}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
              {activeStory.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAutoReading(false);
                readCurrentPage(activeStory, pageIdx, false);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#08A9EF] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#0284C7]"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              Bacakan Halaman
            </button>

            <button
              type="button"
              onClick={() => {
                if (autoReading) {
                  stopIndonesianSpeech();
                  setAutoReading(false);
                } else {
                  setAutoReading(true);
                  readCurrentPage(activeStory, pageIdx, true);
                }
              }}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold text-white shadow-xs ${
                autoReading ? 'bg-red-600 hover:bg-red-700' : 'bg-[#087C3B] hover:bg-[#06612D]'
              }`}
            >
              {autoReading ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Berhenti
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Baca Otomatis
                </>
              )}
            </button>
          </div>
        </div>

        {/* Storybook Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 overflow-hidden rounded-3xl border-2 border-[#DCE8DF] bg-[#FFF8E8]">
            <ResilientImage
              src={activeStory.coverUrl}
              fallbackSrc="/images/paud_dongeng_bintang_1795691856402.jpg"
              alt={activeStory.title}
              className="h-full min-h-[240px] w-full object-cover"
            />
          </div>

          <div
            className="lg:col-span-7 rounded-3xl border-2 border-[#DCE8DF] p-6 sm:p-7 flex flex-col justify-between gap-5"
            style={{ backgroundColor: page.accentBg }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-5xl leading-none" aria-hidden="true">
                  {page.sceneEmoji}
                </span>
                <h4 className="font-display text-xl sm:text-2xl font-extrabold text-[#10281B]">
                  {page.title}
                </h4>
              </div>
              <p className="font-display text-lg sm:text-xl font-bold leading-relaxed text-[#1F3A2C]">
                {page.text}
              </p>
            </div>

            {isLastPage && (
              <div className="rounded-2xl border-2 border-[#86EFAC] bg-white/95 p-4 space-y-1">
                <p className="text-xs font-extrabold text-[#087C3B]">
                  Pesan Baik dari Cerita Ini:
                </p>
                <p className="text-sm font-bold text-[#10281B]">{activeStory.moral}</p>
              </div>
            )}
          </div>
        </div>

        {/* Page Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => {
              stopIndonesianSpeech();
              setAutoReading(false);
              setPageIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-2 border-[#DCE4DF] bg-white px-5 py-2.5 text-sm font-extrabold text-[#10281B] disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Sebelumnya
          </button>

          <div className="flex items-center gap-2">
            {activeStory.pages.map((_, idx) => (
              <span
                key={idx}
                className={`h-3 rounded-full transition-all ${
                  idx === pageIdx ? 'w-8 bg-[#087C3B]' : 'w-3 bg-[#CBD5E1]'
                }`}
              />
            ))}
          </div>

          {!isLastPage ? (
            <button
              type="button"
              onClick={() => {
                stopIndonesianSpeech();
                setAutoReading(false);
                const next = pageIdx + 1;
                setPageIdx(next);
                onSpeak(activeStory.pages[next].text, 'sapa');
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#087C3B] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#06612D]"
            >
              <span>Halaman Berikutnya</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleFinishStory(activeStory)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#F58220] px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#D96D12]"
            >
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>{isCompleted ? 'Selesai Dibaca (+3 Bintang)' : 'Ambil +3 Bintang Cerita!'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Genre Filter Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter jenis cerita anak">
          {GENRE_FILTERS.map((genre) => (
            <button
              key={genre}
              type="button"
              role="tab"
              aria-selected={genreFilter === genre}
              onClick={() => setGenreFilter(genre)}
              className={`min-h-[44px] rounded-2xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-colors ${
                genreFilter === genre
                  ? 'bg-[#087C3B] text-white shadow-xs'
                  : 'border-2 border-[#DCE8DF] bg-white text-[#10281B] hover:bg-[#FFF8E8] dark:border-[#244536] dark:bg-[#12261E] dark:text-[#EDF5F0]'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
          {completedStories.length} / {EARLY_STORIES.length} cerita selesai dibaca
        </span>
      </div>

      {/* Story Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleStories.map((story) => {
          const isDone = completedStories.includes(story.id);
          return (
            <article
              key={story.id}
              className="flex flex-col overflow-hidden rounded-3xl border-2 border-[#DCE8DF] bg-white shadow-sm transition-transform hover:-translate-y-1 dark:border-[#244536] dark:bg-[#10211A]"
            >
              <div className="relative h-48 w-full overflow-hidden bg-[#FFF8E8]">
                <ResilientImage
                  src={story.coverUrl}
                  fallbackSrc="/images/paud_dongeng_bintang_1795691856402.jpg"
                  alt={story.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#087C3B] dark:text-[#6EE7B7]">
                    <span>{story.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.durationLabel}</span>
                    {isDone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Selesai
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
                    {story.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#4A5D54] dark:text-[#A2BCB0]">
                    {story.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openStory(story)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#087C3B] px-4 py-2.5 text-sm font-extrabold text-white shadow-xs hover:bg-[#06612D]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Baca & Dengarkan Cerita</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
