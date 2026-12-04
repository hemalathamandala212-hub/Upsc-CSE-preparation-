import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Search } from 'lucide-react';
import type { CurrentAffairArticle, GSPaper } from '../types/upsc';

interface CurrentAffairsViewProps {
  articles: CurrentAffairArticle[];
  onToggleRead: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

const PAPER_FILTERS: Array<'All' | GSPaper | 'Bookmarked'> = [
  'All',
  'GS-I',
  'GS-II',
  'GS-III',
  'Bookmarked',
];

export const CurrentAffairsView: React.FC<CurrentAffairsViewProps> = ({
  articles,
  onToggleRead,
  onToggleBookmark,
}) => {
  const [filter, setFilter] = useState<'All' | GSPaper | 'Bookmarked'>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(articles[0]?.id ?? '');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (filter === 'Bookmarked' && !a.isBookmarked) return false;
      if (filter !== 'All' && filter !== 'Bookmarked' && a.gsPaper !== filter) return false;
      if (q.length > 0) {
        const hay = `${a.title} ${a.summary} ${a.subject} ${a.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, filter, search]);

  const activeArticle = useMemo(() => {
    return filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;
  }, [filtered, selectedId]);

  const readCount = articles.filter((a) => a.isRead).length;
  const bookmarkedCount = articles.filter((a) => a.isBookmarked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Daily Current Affairs Digest
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {readCount}/{articles.length} briefs read · {bookmarkedCount} pinned permanently for offline revision
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <label htmlFor="ca-search" className="sr-only">
            Search current affairs
          </label>
          <input
            id="ca-search"
            type="search"
            placeholder="Search topics, Acts, missions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 min-h-[42px]"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 w-fit">
        {PAPER_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
              filter === item
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No current affairs briefs match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setSearch('');
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium min-h-[40px]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Article List */}
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((article) => {
              const isSelected = activeArticle?.id === article.id;
              return (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setSelectedId(article.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-indigo-700 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {article.gsPaper} · {article.subject} ·{' '}
                      <span className="font-mono-tabular">{article.date}</span>
                    </span>
                    <span className="font-mono-tabular">{article.readMinutes}m</span>
                  </div>
                  <h2 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {article.isRead ? 'Read' : 'Unread'}
                    {article.isBookmarked ? ' · Bookmarked offline' : ''}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Editorial Reader */}
          {activeArticle && (
            <article className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeArticle.gsPaper} · {activeArticle.subject} · {activeArticle.source} ·{' '}
                  <span className="font-mono-tabular">{activeArticle.date}</span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(activeArticle.id)}
                    aria-pressed={activeArticle.isBookmarked}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors min-h-[40px] ${
                      activeArticle.isBookmarked
                        ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{activeArticle.isBookmarked ? 'Saved Offline' : 'Bookmark'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleRead(activeArticle.id)}
                    aria-pressed={activeArticle.isRead}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[40px] ${
                      activeArticle.isRead
                        ? 'bg-emerald-700 dark:bg-emerald-600 text-white'
                        : 'bg-indigo-800 dark:bg-indigo-500 text-white hover:bg-indigo-900 dark:hover:bg-indigo-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{activeArticle.isRead ? 'Completed' : 'Mark as Read'}</span>
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {activeArticle.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeArticle.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Prelims Key Pointers
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {activeArticle.prelimsPointers.map((pt, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Mains Analytical Perspective ({activeArticle.gsPaper})
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeArticle.mainsPerspective}
                </p>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
};
