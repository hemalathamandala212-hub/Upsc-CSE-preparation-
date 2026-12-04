import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Plus,
  Search,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { ForumThread, GSPaper, SubjectId } from '../types/upsc';
import { validateForumPostInput } from '../utils/examEngine';

interface ForumViewProps {
  threads: ForumThread[];
  onCreateThread: (input: {
    title: string;
    body: string;
    subject: SubjectId;
    gsPaper: GSPaper;
  }) => void;
  onAddReply: (threadId: string, body: string) => void;
  onUpvoteThread: (threadId: string) => void;
  onUpvoteReply: (threadId: string, replyId: string) => void;
}

const SUBJECT_FILTERS: Array<'All' | SubjectId> = [
  'All',
  'Polity',
  'Economy',
  'History',
  'Geography',
  'Environment',
  'Ethics',
];

export const ForumView: React.FC<ForumViewProps> = ({
  threads,
  onCreateThread,
  onAddReply,
  onUpvoteThread,
  onUpvoteReply,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'All' | SubjectId>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'upvoted' | 'unanswered'>('recent');
  const [search, setSearch] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string>(threads[0]?.id ?? '');

  // New Thread Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newSubject, setNewSubject] = useState<SubjectId>('Polity');
  const [newPaper, setNewPaper] = useState<GSPaper>('GS-II');
  const [newError, setNewError] = useState<string | null>(null);

  // Reply input
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = threads.filter((t) => {
      if (subjectFilter !== 'All' && t.subject !== subjectFilter) return false;
      if (sortBy === 'unanswered' && t.replies.length > 0) return false;
      if (q.length > 0) {
        const hay = `${t.title} ${t.body} ${t.subject} ${t.author}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'upvoted') {
      return [...list].sort((a, b) => b.upvotes - a.upvotes);
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [threads, subjectFilter, sortBy, search]);

  const activeThread = useMemo(() => {
    return filtered.find((t) => t.id === selectedThreadId) ?? filtered[0] ?? null;
  }, [filtered, selectedThreadId]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateForumPostInput({
      title: newTitle,
      body: newBody,
      subject: newSubject,
    });
    if (err) {
      setNewError(err);
      return;
    }
    setNewError(null);
    onCreateThread({
      title: newTitle.trim(),
      body: newBody.trim(),
      subject: newSubject,
      gsPaper: newPaper,
    });
    setNewTitle('');
    setNewBody('');
    setShowNewModal(false);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    if (replyText.trim().length < 6) {
      setReplyError('Please write at least 6 characters for a helpful explanation.');
      return;
    }
    setReplyError(null);
    onAddReply(activeThread.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Aspirant Community Forum
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Peer doubt resolution &amp; Mains strategy discussion · Drafts queue automatically when offline
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 transition-colors self-start min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Ask a Doubt</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
          {SUBJECT_FILTERS.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubjectFilter(sub)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap min-h-[36px] ${
                subjectFilter === sub
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="forum-search" className="sr-only">
              Search forum discussions
            </label>
            <input
              id="forum-search"
              type="search"
              placeholder="Search doubts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[40px]"
            />
          </div>

          <select
            aria-label="Sort forum threads"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'recent' | 'upvoted' | 'unanswered')
            }
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[40px]"
          >
            <option value="recent">Most Recent</option>
            <option value="upvoted">Most Upvoted</option>
            <option value="unanswered">Unanswered</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No discussion threads match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Thread List */}
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((thread) => {
              const isSelected = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSelectedThreadId(thread.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-indigo-700 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {thread.subject} · {thread.gsPaper} ·{' '}
                    <span className="font-mono-tabular">{thread.createdAt}</span>
                    {thread.syncStatus === 'pending' ? ' · Queued offline' : ''}
                  </p>
                  <h2 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {thread.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {thread.upvotes} upvotes · {thread.replies.length} replies
                    {thread.solved ? ' · Resolved' : ''}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Thread Detail */}
          {activeThread && (
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
              <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {activeThread.author} · {activeThread.subject} · {activeThread.gsPaper} ·{' '}
                    <span className="font-mono-tabular">{activeThread.createdAt}</span>
                  </span>
                  {activeThread.solved && (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolved
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {activeThread.title}
                </h2>
                <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeThread.body}
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onUpvoteThread(activeThread.id)}
                    aria-pressed={activeThread.upvotedByMe}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium min-h-[38px] ${
                      activeThread.upvotedByMe
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">{activeThread.upvotes} Upvotes</span>
                  </button>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">{activeThread.replies.length}</span> replies
                  </span>
                </div>
              </div>

              {/* Replies */}
              <div className="space-y-4">
                {activeThread.replies.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No peer explanations yet. Share your analysis below.
                  </p>
                ) : (
                  activeThread.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {reply.author}{' '}
                          <span className="font-normal text-slate-500 dark:text-slate-400">
                            · {reply.role} · {reply.createdAt}
                            {reply.syncStatus === 'pending' ? ' · Queued for sync' : ''}
                          </span>
                        </span>
                        {reply.isAccepted && (
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            Accepted Solution
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {reply.body}
                      </p>
                      <button
                        type="button"
                        onClick={() => onUpvoteReply(activeThread.id, reply.id)}
                        className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-400 min-h-[32px]"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span className="font-mono-tabular">{reply.upvotes}</span>
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Reply Composer */}
              <form onSubmit={handleReplySubmit} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label
                  htmlFor="forum-reply-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Contribute an explanation
                </label>
                <textarea
                  id="forum-reply-input"
                  rows={3}
                  placeholder="Cite relevant Articles, NCERT chapters, or elimination tips..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                />
                {replyError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {replyError}
                  </p>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 min-h-[40px]"
                  >
                    Post Explanation
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Ask Doubt Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ask-doubt-title"
        >
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="ask-doubt-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Ask a UPSC Doubt
              </h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close doubt modal"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="doubt-title-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Question Title
                </label>
                <input
                  id="doubt-title-input"
                  type="text"
                  placeholder="e.g. Difference between Preventive Detention under Art. 22 and NSA"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="doubt-subject"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Subject
                  </label>
                  <select
                    id="doubt-subject"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value as SubjectId)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="Polity">Polity</option>
                    <option value="Economy">Economy</option>
                    <option value="History">History</option>
                    <option value="Geography">Geography</option>
                    <option value="Environment">Environment</option>
                    <option value="Science & Tech">Science &amp; Tech</option>
                    <option value="Ethics">Ethics</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="doubt-paper"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    GS Paper
                  </label>
                  <select
                    id="doubt-paper"
                    value={newPaper}
                    onChange={(e) => setNewPaper(e.target.value as GSPaper)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="Prelims">Prelims</option>
                    <option value="GS-I">GS-I</option>
                    <option value="GS-II">GS-II</option>
                    <option value="GS-III">GS-III</option>
                    <option value="GS-IV">GS-IV</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="doubt-body-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Context &amp; Specific Doubt
                </label>
                <textarea
                  id="doubt-body-input"
                  rows={4}
                  placeholder="Describe what you read and where the conceptual confusion lies..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              {newError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {newError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium min-h-[40px]"
                >
                  Publish Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
