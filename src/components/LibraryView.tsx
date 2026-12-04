import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Download, HardDrive, Trash2 } from 'lucide-react';
import type { StorageSummary, TextbookModule } from '../types/upsc';

interface LibraryViewProps {
  modules: TextbookModule[];
  storageSummary: StorageSummary;
  focusedSubject?: string | null;
  onToggleChapterComplete: (bookId: string, chapterId: string) => void;
  onTogglePackOffline: (bookId: string) => void;
  onDownloadAllPacks: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  modules,
  storageSummary,
  focusedSubject,
  onToggleChapterComplete,
  onTogglePackOffline,
  onDownloadAllPacks,
}) => {
  const [selectedBookId, setSelectedBookId] = useState<string>(() => {
    if (focusedSubject) {
      const match = modules.find((m) => m.subject === focusedSubject);
      if (match) return match.id;
    }
    return modules[0]?.id ?? '';
  });
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    if (!focusedSubject) return;
    const match = modules.find((m) => m.subject === focusedSubject);
    if (match) setSelectedBookId(match.id);
  }, [focusedSubject, modules]);

  const activeBook = useMemo(() => {
    return modules.find((m) => m.id === selectedBookId) ?? modules[0];
  }, [modules, selectedBookId]);

  const completedChaptersTotal = modules.reduce(
    (acc, m) => acc + m.chapters.filter((c) => c.completed).length,
    0
  );
  const totalChapters = modules.reduce((acc, m) => acc + m.chapters.length, 0);

  return (
    <div className="space-y-6">
      {/* Header & Offline Storage Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Standard Textbooks &amp; Curriculum Modules
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {completedChaptersTotal}/{totalChapters} syllabus modules completed · Organized for rapid offline reference
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <HardDrive className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
            <span>
              Offline Cache:{' '}
              <strong className="font-mono-tabular text-slate-900 dark:text-slate-100">
                {(storageSummary.usedKb / 1024).toFixed(2)} MB
              </strong>{' '}
              ({storageSummary.downloadedPacksCount}/{storageSummary.totalPacksCount} packs)
            </span>
          </div>
          <button
            type="button"
            onClick={onDownloadAllPacks}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 min-h-[36px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Cache All Modules</span>
          </button>
        </div>
      </div>

      {/* Textbook Shelf + Active Module Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Textbook Shelf */}
        <div className="lg:col-span-4 space-y-3">
          {modules.map((book) => {
            const done = book.chapters.filter((c) => c.completed).length;
            const total = book.chapters.length;
            const pct = Math.round((done / Math.max(1, total)) * 100);
            const isSelected = activeBook?.id === book.id;

            return (
              <button
                key={book.id}
                type="button"
                onClick={() => setSelectedBookId(book.id)}
                className={`w-full text-left rounded-xl border p-3.5 flex items-center gap-3.5 transition-colors ${
                  isSelected
                    ? 'border-indigo-700 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {book.coverImage && !failedImages[book.id] ? (
                  <img
                    src={book.coverImage}
                    alt={`${book.bookTitle} cover`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [book.id]: true }))
                    }
                    className="w-12 h-16 rounded-md object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <div
                    className="w-12 h-16 rounded-md shrink-0 flex flex-col items-center justify-center text-white border border-white/10"
                    style={{ backgroundColor: book.accentHex }}
                    aria-hidden="true"
                  >
                    <BookOpen className="w-4 h-4 opacity-90" />
                    <span className="text-[9px] font-mono-tabular mt-1 uppercase tracking-wider">
                      {book.gsPaper}
                    </span>
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {book.subject} · {book.gsPaper}
                  </p>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {book.bookTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {book.author}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-800 dark:bg-indigo-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300">
                      {done}/{total}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Textbook Modules */}
        {activeBook && (
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeBook.subject} · {activeBook.gsPaper} · {activeBook.edition} ·{' '}
                  <span className="font-mono-tabular">{activeBook.sizeKb} KB</span>
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  {activeBook.bookTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  {activeBook.author}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onTogglePackOffline(activeBook.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium min-h-[40px] ${
                  activeBook.isDownloaded
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {activeBook.isDownloaded ? (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Cached Offline (Remove)</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Pack Offline</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-4">
              {activeBook.chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  data-testid={`chapter-${chapter.id}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {chapter.moduleNumber} ·{' '}
                        <span className="font-mono-tabular">{chapter.estimatedMinutes} mins</span>
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                        {chapter.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleChapterComplete(activeBook.id, chapter.id)}
                      aria-pressed={chapter.completed}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[40px] ${
                        chapter.completed
                          ? 'bg-emerald-700 dark:bg-emerald-600 text-white'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{chapter.completed ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {chapter.summary}
                  </p>

                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 p-3.5 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      High-Yield Prelims &amp; Revision Facts
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
                      {chapter.highYieldFacts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      Key References: {chapter.keyReferences.join(' · ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
