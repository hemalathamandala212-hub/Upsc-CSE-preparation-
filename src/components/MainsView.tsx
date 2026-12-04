import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  MainsFeedback,
  MainsQuestionItem,
  MainsSubmission,
} from '../types/upsc';
import { countWords, formatCountdown } from '../utils/examEngine';
import { apiRequest } from '../lib/apiClient';
import { useAuth } from '../contexts/AuthContext';

interface MainsViewProps {
  questions: MainsQuestionItem[];
  submissions: MainsSubmission[];
  onSaveSubmission: (submission: MainsSubmission) => void;
  onToast: (message: string) => void;
}

const MAINS_PAPERS: Array<'All' | 'Essay' | 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'Optional'> = [
  'All',
  'Essay',
  'GS-I',
  'GS-II',
  'GS-III',
  'GS-IV',
  'Optional',
];

const UPSC_OPTIONALS = [
  'PSIR (Political Science & IR)',
  'Sociology',
  'Geography',
  'History',
  'Public Administration',
  'Anthropology',
  'Economics',
  'Philosophy',
  'Psychology',
  'Law',
  'Mathematics',
  'Commerce & Accountancy',
  'Literature (Hindi/English/Regional)',
];

export const MainsView: React.FC<MainsViewProps> = ({
  questions,
  submissions,
  onSaveSubmission,
  onToast,
}) => {
  const { session } = useAuth();
  const [paperFilter, setPaperFilter] = useState<(typeof MAINS_PAPERS)[number]>('All');
  const [selectedOptional, setSelectedOptional] = useState<string>(UPSC_OPTIONALS[0]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    questions[0]?.id ?? ''
  );

  const filteredQuestions = useMemo(() => {
    if (paperFilter === 'All') return questions;
    return questions.filter((q) => q.paper === paperFilter);
  }, [questions, paperFilter]);

  const activeQuestion = useMemo(() => {
    return (
      filteredQuestions.find((q) => q.id === selectedQuestionId) ??
      filteredQuestions[0] ??
      questions[0] ??
      null
    );
  }, [filteredQuestions, selectedQuestionId, questions]);

  const existingDraft = useMemo(() => {
    if (!activeQuestion) return null;
    return submissions.find((s) => s.questionId === activeQuestion.id) ?? null;
  }, [submissions, activeQuestion]);

  const [answerText, setAnswerText] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(660);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [selfScores, setSelfScores] = useState<Record<string, number>>({});
  const [aiFeedback, setAiFeedback] = useState<MainsFeedback | undefined>(undefined);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [lastAutosavedAt, setLastAutosavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!activeQuestion) return;
    setAnswerText(existingDraft?.answerText ?? '');
    setSelfScores(existingDraft?.selfScores ?? {});
    setAiFeedback(existingDraft?.aiFeedback);
    setSecondsLeft(activeQuestion.suggestedMinutes * 60);
    setTimerRunning(false);
    setAiError(null);
  }, [activeQuestion?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, secondsLeft]);

  const wordCount = useMemo(() => countWords(answerText), [answerText]);

  const persistCurrent = (status: 'draft' | 'submitted' | 'evaluated', feedbackOverride?: MainsFeedback) => {
    if (!activeQuestion) return;
    const clientSubmissionId =
      existingDraft?.clientSubmissionId ?? `mains-${activeQuestion.id}`;
    const timeSpentSec = Math.max(
      0,
      activeQuestion.suggestedMinutes * 60 - secondsLeft
    );
    const nowIso = new Date().toISOString();
    const record: MainsSubmission = {
      clientSubmissionId,
      questionId: activeQuestion.id,
      paper: activeQuestion.paper,
      questionText: activeQuestion.questionText,
      answerText,
      wordCount,
      timeSpentSec,
      status,
      selfScores,
      aiFeedback: feedbackOverride ?? aiFeedback,
      updatedAt: nowIso,
      submittedAt: status === 'submitted' ? nowIso : existingDraft?.submittedAt,
      syncStatus: 'pending',
    };
    onSaveSubmission(record);
    setLastAutosavedAt(new Date().toLocaleTimeString());
  };

  // Debounced autosave to IndexedDB while typing
  useEffect(() => {
    if (!activeQuestion || !answerText.trim()) return;
    const timer = window.setTimeout(() => {
      persistCurrent(existingDraft?.status === 'submitted' ? 'submitted' : 'draft');
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [answerText]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRequestAiFeedback = async () => {
    if (!activeQuestion) return;
    if (wordCount < 20) {
      setAiError('Write at least 20 words before requesting advisory AI rubric feedback.');
      return;
    }
    if (!session?.access_token) {
      setAiError('Sign in to request optional server-side AI rubric feedback.');
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      const res = await apiRequest<{ feedback: MainsFeedback }>('/api/v1/mains/feedback', {
        method: 'POST',
        accessToken: session.access_token,
        body: {
          paper: activeQuestion.paper,
          questionText: activeQuestion.questionText,
          wordLimit: activeQuestion.wordLimit,
          answerText,
        },
      });
      setAiFeedback(res.feedback);
      persistCurrent('evaluated', res.feedback);
      onToast('Advisory Mains feedback saved.');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate feedback.');
    } finally {
      setAiLoading(false);
    }
  };

  if (!activeQuestion) return null;

  const wordRatio = Math.min(100, Math.round((wordCount / activeQuestion.wordLimit) * 100));

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Mains Answer-Writing &amp; Essay Centre
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Daily answer practice, timed Essay/GS I–IV/Optional modules, autosaved offline drafts, and evaluation rubrics
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium">
          {MAINS_PAPERS.map((paper) => (
            <button
              key={paper}
              type="button"
              onClick={() => setPaperFilter(paper)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                paperFilter === paper
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {paper}
            </button>
          ))}
        </div>
      </div>

      {paperFilter === 'Optional' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              UPSC Optional Subjects Directory
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              Select your optional paper focus for answer-writing practice
            </p>
          </div>
          <select
            aria-label="Select UPSC Optional Subject"
            value={selectedOptional}
            onChange={(e) => setSelectedOptional(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          >
            {UPSC_OPTIONALS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Prompt Selector Sidebar */}
        <aside className="lg:col-span-4 space-y-3">
          {filteredQuestions.map((q) => {
            const draft = submissions.find((s) => s.questionId === q.id);
            const active = q.id === activeQuestion.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedQuestionId(q.id)}
                className={`w-full text-left rounded-xl border p-4 transition-colors space-y-1.5 ${
                  active
                    ? 'border-indigo-700 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-indigo-800 dark:text-indigo-300">
                    {q.paper} · {q.wordLimit}w · {q.maxMarks}M
                  </span>
                  {q.isDailyPractice && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                      Daily Practice
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
                  {q.questionText}
                </p>
                {draft && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {draft.status === 'submitted' ? 'Submitted' : 'Draft saved'} · {draft.wordCount} words
                  </p>
                )}
              </button>
            );
          })}
        </aside>

        {/* Answer Editor Stage */}
        <section className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-800 dark:text-indigo-300">
                  {activeQuestion.paper}
                </span>{' '}
                · {activeQuestion.topic} ·{' '}
                <span className="font-mono-tabular">
                  {activeQuestion.wordLimit} words · {activeQuestion.maxMarks} Marks
                </span>{' '}
                ·{' '}
                <span className="uppercase text-[10px] font-medium">
                  {activeQuestion.contentOrigin === 'sample_seed'
                    ? 'Sample Practice'
                    : 'Original Practice'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  {formatCountdown(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium"
                >
                  {timerRunning ? 'Pause' : 'Start Timer'}
                </button>
              </div>
            </div>

            <h2 className="text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
              {activeQuestion.questionText}
            </h2>

            <textarea
              rows={12}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Structure your answer: concise Constitutional/data Introduction -> multi-dimensional Body points -> balanced Way Forward / Conclusion..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-700"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span
                  className={`font-mono-tabular font-semibold ${
                    wordCount > activeQuestion.wordLimit * 1.15
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {wordCount} / {activeQuestion.wordLimit} words ({wordRatio}%)
                </span>
                {lastAutosavedAt && (
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Autosaved offline at {lastAutosavedAt}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    persistCurrent('draft');
                    onToast('Mains draft saved offline.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Draft</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    persistCurrent('submitted');
                    onToast('Mains answer submitted to your history.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Answer</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleRequestAiFeedback()}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-300 text-xs font-medium disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{aiLoading ? 'Evaluating...' : 'Optional AI Feedback'}</span>
                </button>
              </div>
            </div>

            {aiError && (
              <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg px-3 py-2">
                {aiError}
              </p>
            )}
          </div>

          {/* Rubric & Model Answer Guidance */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Evaluation Rubric &amp; Model Framework
              </h3>
              <button
                type="button"
                onClick={() => setShowModel((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{showModel ? 'Hide Model Guidance' : 'Reveal Model Guidance'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQuestion.rubric.map((crit) => (
                <div
                  key={crit.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {crit.name}
                    </span>
                    <select
                      aria-label={`Self score for ${crit.name}`}
                      value={selfScores[crit.id] ?? 0}
                      onChange={(e) =>
                        setSelfScores((prev) => ({
                          ...prev,
                          [crit.id]: Number(e.target.value),
                        }))
                      }
                      className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-0.5 font-mono-tabular"
                    >
                      {Array.from({ length: crit.maxScore + 1 }, (_, n) => (
                        <option key={n} value={n}>
                          {n}/{crit.maxScore}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">{crit.description}</p>
                </div>
              ))}
            </div>

            {showModel && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 text-xs space-y-2.5">
                <p>
                  <strong>Introduction:</strong> {activeQuestion.modelGuidance.introduction}
                </p>
                <div>
                  <strong>Key Dimensions:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1 text-slate-600 dark:text-slate-300">
                    {activeQuestion.modelGuidance.keyDimensions.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
                <p>
                  <strong>Conclusion:</strong> {activeQuestion.modelGuidance.conclusion}
                </p>
                <p className="text-slate-500">
                  Keywords: {activeQuestion.modelGuidance.keywords.join(' · ')}
                </p>
              </div>
            )}

            {aiFeedback && (
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-indigo-900 dark:text-indigo-200">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Advisory AI Feedback ({aiFeedback.modelUsed})
                  </span>
                  <span className="font-mono-tabular">
                    Structure {aiFeedback.structureScoreOutOf10}/10 · Content{' '}
                    {aiFeedback.contentScoreOutOf10}/10
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{aiFeedback.overallImpression}</p>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 italic">
                  {aiFeedback.limitationsNote}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
