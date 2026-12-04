import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceRevisionTask,
  buildCustomPracticeQuestions,
  countWords,
  filterPyqs,
  formatCountdown,
  scoreUpscAttempt,
  validateForumPostInput,
  validateRevisionTaskInput,
} from './examEngine';
import type { PYQItem, Question, RevisionTask } from '../types/upsc';

const sampleQuestions: Question[] = [
  {
    id: 'q1',
    subject: 'Polity',
    prompt: 'Which Article guarantees equality before law?',
    options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
    correctIndex: 0,
    explanation: 'Article 14 guarantees equality before law.',
    textbookRef: 'M. Laxmikanth Ch. 7',
  },
  {
    id: 'q2',
    subject: 'Polity',
    prompt: 'Money Bill is defined in:',
    options: ['Article 108', 'Article 110', 'Article 112', 'Article 117'],
    correctIndex: 1,
    explanation: 'Article 110 defines Money Bills.',
    textbookRef: 'M. Laxmikanth Ch. 22',
  },
  {
    id: 'q3',
    subject: 'Economy',
    prompt: 'Repo rate is set by:',
    options: ['SEBI', 'RBI MPC', 'NITI Aayog', 'Finance Commission'],
    correctIndex: 1,
    explanation: 'Monetary Policy Committee sets the repo rate.',
    textbookRef: 'Ramesh Singh Ch. 12',
  },
  {
    id: 'q4',
    subject: 'CSAT',
    prompt: 'If a train covers 120 km in 2 hours, what is its speed in m/s?',
    options: ['16.67 m/s', '20 m/s', '25 m/s', '60 m/s'],
    correctIndex: 0,
    explanation: '60 km/h * 5/18 = 16.67 m/s.',
    textbookRef: 'UPSC CSAT Numeracy',
  },
];

test('scoreUpscAttempt applies +2 / -0.66 negative marking and subject breakdown', () => {
  const gsQuestions = sampleQuestions.slice(0, 3);
  const result = scoreUpscAttempt(gsQuestions, {
    q1: 0, // +2
    q2: 3, // -0.66
    // q3 unattempted (0)
  });

  assert.equal(result.correctCount, 1);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.unattemptedCount, 1);
  assert.equal(result.score, 1.34);
  assert.equal(result.maxMarks, 6);
  assert.equal(result.accuracyPct, 50);

  const polity = result.subjectBreakdown.find((s) => s.subject === 'Polity');
  assert.ok(polity);
  assert.equal(polity.marks, 1.34);
  assert.equal(polity.accuracyPct, 50);
});

test('scoreUpscAttempt supports CSAT +2.5 / -0.83 marking', () => {
  const csatResult = scoreUpscAttempt(
    [sampleQuestions[3], { ...sampleQuestions[3], id: 'q5' }],
    { q4: 0, q5: 1 },
    2.5,
    0.83
  );
  assert.equal(csatResult.score, 1.67);
  assert.equal(csatResult.maxMarks, 5);
});

test('countWords and buildCustomPracticeQuestions handle edge cases accurately', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('Cooperative federalism balances Union and State fiscal autonomy.'), 8);

  const gsOnly = buildCustomPracticeQuestions(sampleQuestions, {
    subject: 'All GS',
    count: 10,
    shuffle: false,
  });
  assert.equal(gsOnly.length, 3);
  assert.ok(gsOnly.every((q) => q.subject !== 'CSAT'));

  const polityOnly = buildCustomPracticeQuestions(sampleQuestions, {
    subject: 'Polity',
    count: 10,
  });
  assert.equal(polityOnly.length, 2);
});

test('advanceRevisionTask increments spaced repetition interval and schedules next due date', () => {
  const task: RevisionTask = {
    id: 'r1',
    title: 'Fundamental Rights',
    subject: 'Polity',
    priority: 'high',
    dueDate: '2026-12-03',
    intervalDay: 3,
    completed: false,
    updatedAt: '2026-12-03T10:00:00Z',
  };

  const next = advanceRevisionTask(task, '2026-12-03');
  assert.equal(next.completed, true);
  assert.equal(next.intervalDay, 7);
  assert.equal(next.dueDate, '2026-12-10');
});

test('form validators reject invalid revision and forum inputs', () => {
  assert.ok(
    validateRevisionTaskInput({ title: 'ab', subject: 'Polity', dueDate: '2026-12-04' })
  );
  assert.equal(
    validateRevisionTaskInput({
      title: 'Directive Principles',
      subject: 'Polity',
      dueDate: '2026-12-04',
    }),
    null
  );

  assert.ok(
    validateForumPostInput({ title: 'Short', body: 'Too short', subject: 'Economy' })
  );
  assert.equal(
    validateForumPostInput({
      title: 'Difference between Repo and SDF?',
      body: 'How does Standing Deposit Facility absorb liquidity without collateral?',
      subject: 'Economy',
    }),
    null
  );
});

test('filterPyqs filters by year, stage, subject, and search query', () => {
  const pyqs: PYQItem[] = [
    {
      id: 'p1',
      year: 2024,
      paper: 'Prelims',
      subject: 'Polity',
      examStage: 'Prelims',
      questionText: 'Regarding Delimitation Commission of India',
      marks: 2,
      textbookRef: 'Laxmikanth',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'p2',
      year: 2011,
      paper: 'GS-III',
      subject: 'Economy',
      examStage: 'Mains',
      questionText: 'Discuss inclusive growth and fiscal consolidation.',
      marks: 15,
      textbookRef: 'Ramesh Singh',
      isSolved: false,
      isBookmarked: false,
    },
  ];

  assert.equal(filterPyqs(pyqs, { year: 2024 }).length, 1);
  assert.equal(filterPyqs(pyqs, { year: 2011 }).length, 1);
  assert.equal(filterPyqs(pyqs, { stage: 'Mains', search: 'fiscal' }).length, 1);
  assert.equal(filterPyqs(pyqs, { subject: 'History' }).length, 0);
  assert.equal(formatCountdown(3665), '01:01:05');
});
