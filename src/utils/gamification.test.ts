import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHeatmapGrid,
  calculateStreakStats,
  computeSyllabusReadiness,
  evaluateMilestoneBadges,
} from './gamification';
import type { DailyActivityEntry, TextbookModule } from '../types/upsc';

test('calculateStreakStats tracks unbroken streak and 7-day freeze shield bridge', () => {
  const logs: DailyActivityEntry[] = [
    { dateKey: '2026-11-24', studyMinutes: 45, mcqsSolved: 10, briefsRead: 1, chaptersCompleted: 0, revisionsCleared: 1 },
    { dateKey: '2026-11-25', studyMinutes: 60, mcqsSolved: 15, briefsRead: 2, chaptersCompleted: 1, revisionsCleared: 1 },
    { dateKey: '2026-11-26', studyMinutes: 50, mcqsSolved: 12, briefsRead: 1, chaptersCompleted: 0, revisionsCleared: 0 },
    { dateKey: '2026-11-27', studyMinutes: 70, mcqsSolved: 20, briefsRead: 2, chaptersCompleted: 1, revisionsCleared: 1 },
    { dateKey: '2026-11-28', studyMinutes: 80, mcqsSolved: 25, briefsRead: 2, chaptersCompleted: 1, revisionsCleared: 2 },
    { dateKey: '2026-11-29', studyMinutes: 65, mcqsSolved: 15, briefsRead: 1, chaptersCompleted: 1, revisionsCleared: 1 },
    { dateKey: '2026-11-30', studyMinutes: 90, mcqsSolved: 30, briefsRead: 3, chaptersCompleted: 1, revisionsCleared: 2 },
    // 2026-12-01 missed (protected by 7-day freeze shield)
    { dateKey: '2026-12-02', studyMinutes: 40, mcqsSolved: 10, briefsRead: 1, chaptersCompleted: 0, revisionsCleared: 1 },
    { dateKey: '2026-12-03', studyMinutes: 55, mcqsSolved: 12, briefsRead: 2, chaptersCompleted: 1, revisionsCleared: 1 },
  ];

  const stats = calculateStreakStats(logs, '2026-12-03');
  assert.equal(stats.longestStreak, 9);
  assert.equal(stats.freezeShieldsEarned, 1);
  assert.equal(stats.currentStreak, 9);
  assert.equal(stats.freezeShieldsRemaining, 0);
  assert.equal(stats.todayActive, true);
});

test('buildHeatmapGrid generates requested 12-week grid with intensity scores', () => {
  const logs: DailyActivityEntry[] = [
    { dateKey: '2026-12-03', studyMinutes: 200, mcqsSolved: 30, briefsRead: 4, chaptersCompleted: 2, revisionsCleared: 2 },
  ];
  const grid = buildHeatmapGrid(
    logs,
    '2026-12-03',
    { dailyMinutesTarget: 120, dailyMcqsTarget: 20, dailyBriefsTarget: 3 },
    12
  );
  assert.equal(grid.length, 12);
  assert.equal(grid[0].length, 7);
  const lastCell = grid[11][6];
  assert.equal(lastCell.dateKey, '2026-12-03');
  assert.equal(lastCell.intensity, 3);
  assert.equal(lastCell.isToday, true);
});

test('evaluateMilestoneBadges unlocks Constitutional Scholar when Polity chapters complete', () => {
  const modules: TextbookModule[] = [
    {
      id: 'mod-polity',
      bookTitle: 'Indian Polity',
      author: 'M. Laxmikanth',
      edition: '7th Ed',
      subject: 'Polity',
      gsPaper: 'GS-II',
      accentHex: '#1E3A8A',
      version: 1,
      isDownloaded: true,
      sizeKb: 420,
      chapters: [
        { id: 'c1', moduleNumber: '01', title: 'Preamble', estimatedMinutes: 30, summary: 's', highYieldFacts: [], keyReferences: [], completed: true },
        { id: 'c2', moduleNumber: '02', title: 'Fundamental Rights', estimatedMinutes: 40, summary: 's', highYieldFacts: [], keyReferences: [], completed: true },
      ],
    },
  ];

  const badges = evaluateMilestoneBadges({
    modules,
    attempts: [],
    pyqs: [],
    streak: {
      currentStreak: 7,
      longestStreak: 7,
      totalActiveDays: 7,
      freezeShieldsEarned: 1,
      freezeShieldsRemaining: 1,
      todayActive: true,
      streakAtRisk: false,
    },
    forumRepliesByMe: 3,
    todayKey: '2026-12-03',
  });

  const polityBadge = badges.find((b) => b.id === 'badge-polity-scholar');
  const streakBadge = badges.find((b) => b.id === 'badge-seven-day-resolve');
  const mentorBadge = badges.find((b) => b.id === 'badge-peer-mentor');
  assert.equal(polityBadge?.unlocked, true);
  assert.equal(streakBadge?.unlocked, true);
  assert.equal(mentorBadge?.unlocked, true);

  const readiness = computeSyllabusReadiness(modules, [], '2026-12-03', '2027-05-23');
  assert.equal(readiness.subjects.find((s) => s.subject === 'Polity')?.readinessPct, 100);
  assert.ok(readiness.daysUntilExam > 100);
});
