import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  Flag,
  Play,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import type { PYQItem, QuizAttempt, QuizBank, SubjectId } from '../types/upsc';
import { filterPyqs, formatCountdown, scoreUpscAttempt } from '../utils/examEngine';

interface PracticeViewProps {
  quizBanks: QuizBank[];
  attempts: QuizAttempt[];
  pyqs: PYQItem[];
  onSaveAttempt: (attempt: QuizAttempt) => void;
  onToggleQuizOffline: (quizId: string) => void;
  onSolvePyq: (pyqId: string, selectedIndex?: number) => void;
  onTogglePyqBookmark: (pyqId: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  quizBanks,
  attempts,
  pyqs,
  onSaveAttempt,
  onToggleQuizOffline,
  onSolvePyq,
  onTogglePyqBookmark,
}) => {
  const [subTab, setSubTab] = useState<'quizzes' | 'mocks' | 'pyqs'>('quizzes');

  // Active Test Runner State
  const [activeTest, setActiveTest] = useState<QuizBank | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState<string>('');
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);
  const [instantReveal, setInstantReveal] = useState<Record<string, boolean>>({});

  // PYQ Filters
  const [pyqYear, setPyqYear] = useState<number | 'all'>('all');
  const [pyqStage, setPyqStage] = useState<'all' | 'Prelims' | 'Mains'>('all');
  const [pyqSubject, setPyqSubject] = useState<SubjectId | 'all'>('all');
  const [pyqSearch, setPyqSearch] = useState('');
  const [pyqChoices, setPyqChoices] = useState<Record<string, number>>({});
  const [pyqExpandedManual, setPyqExpandedManual] = useState<Record<string, boolean>>({});

  // Countdown timer for active mock or timed quiz
  useEffect(() => {
    if (!activeTest || submittedAttempt) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeTest, submittedAttempt, secondsLeft]);

  const startTest = (bank: QuizBank) => {
    setActiveTest(bank);
    setCurrentIdx(0);
    setAnswers({});
    setMarked([]);
    setInstantReveal({});
    setSubmittedAttempt(null);
    setSecondsLeft(bank.durationMinutes * 60);
    setStartedAt(new Date().toISOString());
  };

  const handleSubmitTest = () => {
    if (!activeTest) return;
    const scored = scoreUpscAttempt(
      activeTest.questions,
      answers,
      activeTest.positiveMark,
      activeTest.negativeMark
    );
    const attempt: QuizAttempt = {
      attemptId: `att-${Date.now()}`,
      testId: activeTest.id,
      testTitle: activeTest.title,
      mode: activeTest.mode,
      startedAt,
      completedAt: new Date().toISOString(),
      durationUsedSec: activeTest.durationMinutes * 60 - secondsLeft,
      answers,
      markedForReview: marked,
      score: scored.score,
      maxMarks: scored.maxMarks,
      correctCount: scored.correctCount,
      incorrectCount: scored.incorrectCount,
      unattemptedCount: scored.unattemptedCount,
      accuracyPct: scored.accuracyPct,
      subjectBreakdown: scored.subjectBreakdown,
      syncStatus: 'pending',
    };
    setSubmittedAttempt(attempt);
    onSaveAttempt(attempt);
  };

  const toggleMarkReview = (qId: string) => {
    setMarked((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const filteredPyqs = useMemo(() => {
    return filterPyqs(pyqs, {
      year: pyqYear,
      stage: pyqStage,
      subject: pyqSubject,
      search: pyqSearch,
    });
  }, [pyqs, pyqYear, pyqStage, pyqSubject, pyqSearch]);

  // Active Quiz / Mock Runner View
  if (activeTest) {
    const questions = activeTest.questions;
    const currentQ = questions[currentIdx];

    if (submittedAttempt) {
      return (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeTest.mode === 'mock' ? 'Timed Mock Scorecard' : 'Subject Quiz Result'} · Saved offline
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  {activeTest.title}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => startTest(activeTest)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[40px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTest(null)}
                  className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium min-h-[40px]"
                >
                  Back to Practice
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Net UPSC Score</p>
                <p
                  data-testid="scorecard-net-score"
                  className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100"
                >
                  {submittedAttempt.score} / {submittedAttempt.maxMarks}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
                <p className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                  {submittedAttempt.accuracyPct}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-emerald-700 dark:text-emerald-400">Correct</p>
                <p className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                  {submittedAttempt.correctCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-rose-600 dark:text-rose-400">Incorrect / Skipped</p>
                <p className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                  {submittedAttempt.incorrectCount} / {submittedAttempt.unattemptedCount}
                </p>
              </div>
            </div>

            {/* Subject Breakdown Table */}
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Subject-Wise Breakdown
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-4 font-medium">Subject</th>
                      <th className="py-2 px-3 font-medium text-right">Correct</th>
                      <th className="py-2 px-3 font-medium text-right">Wrong</th>
                      <th className="py-2 px-3 font-medium text-right">Accuracy</th>
                      <th className="py-2 pl-3 font-medium text-right">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {submittedAttempt.subjectBreakdown.map((row) => (
                      <tr key={row.subject}>
                        <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                          {row.subject}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">
                          {row.correct}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-rose-600 dark:text-rose-400">
                          {row.incorrect}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                          {row.accuracyPct}%
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                          {row.marks}/{row.maxMarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Solution Review */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Detailed Question Review &amp; Textbook References
            </h2>
            {questions.map((q, idx) => {
              const userChoice = submittedAttempt.answers[q.id];
              const isCorrect = userChoice === q.correctIndex;
              const isUnattempted = userChoice === undefined;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                      Q{idx + 1} · {q.subject}
                    </span>
                    <span
                      className={`font-medium ${
                        isUnattempted
                          ? 'text-slate-500 dark:text-slate-400'
                          : isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isUnattempted ? 'Unattempted (0)' : isCorrect ? `Correct (+${activeTest.positiveMark})` : `Incorrect (-${activeTest.negativeMark})`}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {q.prompt}
                  </p>
                  {q.statements && (
                    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {q.statements.map((st, sIdx) => (
                        <p key={sIdx}>{st}</p>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Answer: {q.options[q.correctIndex]}
                    {!isUnattempted && !isCorrect && (
                      <span className="text-rose-600 dark:text-rose-400 ml-3">
                        Your choice: {q.options[userChoice]}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                    {q.explanation} <span className="text-slate-500 dark:text-slate-400">({q.textbookRef})</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    const selectedOpt = answers[currentQ.id];
    const showInstant = activeTest.mode === 'subject' && instantReveal[currentQ.id];

    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeTest.mode === 'mock' ? 'Timed Mock Examination' : 'Subject Practice Quiz'} · +{activeTest.positiveMark} / -{activeTest.negativeMark}
            </p>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {activeTest.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{formatCountdown(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={handleSubmitTest}
              className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 min-h-[40px]"
            >
              Submit Test
            </button>
            <button
              type="button"
              onClick={() => setActiveTest(null)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 min-h-[40px]"
            >
              Exit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Stage */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono-tabular">
                Question {currentIdx + 1} of {questions.length} · {currentQ.subject}
              </span>
              <button
                type="button"
                onClick={() => toggleMarkReview(currentQ.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium min-h-[36px] ${
                  marked.includes(currentQ.id)
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{marked.includes(currentQ.id) ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                {currentQ.prompt}
              </p>
              {currentQ.statements && (
                <div className="space-y-1.5 pl-1 text-sm text-slate-700 dark:text-slate-300">
                  {currentQ.statements.map((st, sIdx) => (
                    <p key={sIdx}>{st}</p>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, oIdx) => {
                const isSelected = selectedOpt === oIdx;
                const isCorrectOpt = currentQ.correctIndex === oIdx;
                let borderStyle =
                  'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70';

                if (showInstant) {
                  if (isCorrectOpt) {
                    borderStyle =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                  } else if (isSelected && !isCorrectOpt) {
                    borderStyle =
                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                  }
                } else if (isSelected) {
                  borderStyle =
                    'border-indigo-700 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40';
                }

                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: oIdx }));
                      if (activeTest.mode === 'subject') {
                        setInstantReveal((prev) => ({ ...prev, [currentQ.id]: true }));
                      }
                    }}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-colors flex items-center justify-between gap-3 min-h-[48px] ${borderStyle}`}
                  >
                    <span>
                      <strong className="font-mono-tabular mr-2">
                        {String.fromCharCode(65 + oIdx)}.
                      </strong>
                      {opt}
                    </span>
                    {showInstant && isCorrectOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {showInstant && isSelected && !isCorrectOpt && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {showInstant && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 text-xs space-y-1.5">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Explanation · {currentQ.textbookRef}
                </p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentQ.explanation}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 min-h-[40px]"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = { ...answers };
                  delete next[currentQ.id];
                  setAnswers(next);
                }}
                className="text-xs text-slate-500 dark:text-slate-400 hover:underline min-h-[40px] px-2"
              >
                Clear Response
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium min-h-[40px]"
                >
                  Save &amp; Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  className="px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium min-h-[40px]"
                >
                  Finish &amp; Score
                </button>
              )}
            </div>
          </div>

          {/* Question Palette */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question Palette
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isMarked = marked.includes(q.id);
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-lg font-mono-tabular text-xs font-semibold border transition-colors ${
                      isMarked
                        ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-300'
                        : isAnswered
                        ? 'bg-indigo-800 dark:bg-indigo-500 border-indigo-800 dark:border-indigo-500 text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    } ${isCurrent ? 'ring-2 ring-slate-900 dark:ring-white ring-offset-1 dark:ring-offset-slate-900' : ''}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p>Answered: {Object.keys(answers).length} · Marked: {marked.length}</p>
              <p>Unvisited/Skipped: {questions.length - Object.keys(answers).length}</p>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  const subjectQuizzes = quizBanks.filter((q) => q.mode === 'subject');
  const mockTests = quizBanks.filter((q) => q.mode === 'mock');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Quizzes, Timed Mocks &amp; PYQ Manuals
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Official UPSC marking (+2 / -0.66) · Cached locally for uninterrupted offline practice
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start">
          {(
            [
              { id: 'quizzes', label: 'Subject Quizzes' },
              { id: 'mocks', label: 'Mock Tests' },
              { id: 'pyqs', label: 'PYQs & Manuals' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap min-h-[38px] transition-colors ${
                subTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subject-wise Quizzes */}
      {subTab === 'quizzes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjectQuizzes.map((quiz) => {
            const lastAttempt = attempts.find((a) => a.testId === quiz.id);
            return (
              <div
                key={quiz.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {quiz.subject} · <span className="font-mono-tabular">{quiz.questions.length}</span> Questions ·{' '}
                    <span className="font-mono-tabular">{quiz.durationMinutes}m</span>
                  </p>
                  <h2 className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {quiz.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {lastAttempt
                      ? `Last score: ${lastAttempt.score}/${lastAttempt.maxMarks} (${lastAttempt.accuracyPct}% accuracy)`
                      : 'Instant explanation mode enabled'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onToggleQuizOffline(quiz.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white min-h-[40px]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{quiz.isDownloaded ? `Cached (${quiz.sizeKb} KB)` : 'Save Offline'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startTest(quiz)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 min-h-[40px]"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Quiz</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Mock Tests */}
      {subTab === 'mocks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockTests.map((mock) => {
            const past = attempts.filter((a) => a.testId === mock.id);
            const bestScore = past.length
              ? Math.max(...past.map((p) => p.score))
              : null;

            return (
              <div
                key={mock.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mock.subject} · <span className="font-mono-tabular">{mock.questions.length}</span> Questions ·{' '}
                    <span className="font-mono-tabular">{mock.durationMinutes}m</span> · +{mock.positiveMark} / -{mock.negativeMark}
                  </p>
                  <h2 className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {mock.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {bestScore !== null
                      ? `Best score: ${bestScore}/${mock.totalMarks} across ${past.length} attempt(s)`
                      : 'Includes Question Palette, Mark-for-Review, and Subject Analytics'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    {mock.isDownloaded ? `Ready offline (${mock.sizeKb} KB)` : 'Online'}
                  </span>
                  <button
                    type="button"
                    onClick={() => startTest(mock)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-800 dark:bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-900 dark:hover:bg-indigo-400 min-h-[42px]"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Launch Timed Mock</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PYQ Papers & Solution Manuals */}
      {subTab === 'pyqs' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <label htmlFor="pyq-search" className="sr-only">
                Search PYQs
              </label>
              <input
                id="pyq-search"
                type="search"
                placeholder="Search PYQ keywords..."
                value={pyqSearch}
                onChange={(e) => setPyqSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[40px]"
              />
            </div>

            <select
              aria-label="Filter PYQ by Stage"
              value={pyqStage}
              onChange={(e) => setPyqStage(e.target.value as 'all' | 'Prelims' | 'Mains')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[40px]"
            >
              <option value="all">All Stages (Prelims &amp; Mains)</option>
              <option value="Prelims">Prelims Only</option>
              <option value="Mains">Mains Only</option>
            </select>

            <select
              aria-label="Filter PYQ by Year"
              value={pyqYear}
              onChange={(e) =>
                setPyqYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[40px]"
            >
              <option value="all">All Years (2022–2024)</option>
              <option value={2024}>2024</option>
              <option value={2023}>2023</option>
              <option value={2022}>2022</option>
            </select>

            <select
              aria-label="Filter PYQ by Subject"
              value={pyqSubject}
              onChange={(e) => setPyqSubject(e.target.value as SubjectId | 'all')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 min-h-[40px]"
            >
              <option value="all">All Subjects</option>
              <option value="Polity">Polity</option>
              <option value="Economy">Economy</option>
              <option value="History">History</option>
              <option value="Environment">Environment</option>
              <option value="Ethics">Ethics</option>
            </select>
          </div>

          <div className="space-y-4">
            {filteredPyqs.map((item) => {
              const choice = pyqChoices[item.id];
              const showManual = pyqExpandedManual[item.id] || choice !== undefined;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      UPSC CSE <span className="font-mono-tabular">{item.year}</span> · {item.paper} · {item.subject} ·{' '}
                      <span className="font-mono-tabular">{item.marks} Marks</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onTogglePyqBookmark(item.id)}
                      className={`inline-flex items-center gap-1 font-medium ${
                        item.isBookmarked
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{item.isBookmarked ? 'Bookmarked' : 'Save'}</span>
                    </button>
                  </div>

                  <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    {item.questionText}
                  </p>

                  {item.statements && (
                    <div className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {item.statements.map((st, idx) => (
                        <p key={idx}>{st}</p>
                      ))}
                    </div>
                  )}

                  {item.examStage === 'Prelims' && item.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {item.options.map((opt, idx) => {
                        const isPicked = choice === idx;
                        const isCorrect = item.correctIndex === idx;
                        let cls =
                          'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800';
                        if (choice !== undefined) {
                          if (isCorrect) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                          } else if (isPicked) {
                            cls =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setPyqChoices((prev) => ({ ...prev, [item.id]: idx }));
                              onSolvePyq(item.id, idx);
                            }}
                            className={`text-left rounded-lg border px-3.5 py-2.5 text-sm transition-colors min-h-[44px] ${cls}`}
                          >
                            <strong className="font-mono-tabular mr-2">
                              {String.fromCharCode(65 + idx)}.
                            </strong>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Reference: {item.textbookRef}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPyqExpandedManual((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline min-h-[36px]"
                    >
                      {showManual ? 'Hide Solution Manual' : 'Open Solution Manual'}
                    </button>
                  </div>

                  {showManual && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3 text-sm">
                      {item.eliminationStrategy && (
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            Solution &amp; Elimination Manual
                          </p>
                          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.eliminationStrategy}
                          </p>
                        </div>
                      )}

                      {item.modelAnswer && (
                        <div className="space-y-2.5">
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              Introduction
                            </p>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                              {item.modelAnswer.introduction}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              Structured Body Points
                            </p>
                            <ul className="mt-1 space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
                              {item.modelAnswer.bodyPoints.map((bp, bIdx) => (
                                <li key={bIdx}>{bp}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              Conclusion
                            </p>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                              {item.modelAnswer.conclusion}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Examiner Keywords: {item.modelAnswer.keywords.join(' · ')}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
