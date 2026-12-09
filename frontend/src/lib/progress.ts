import { findLevel, lessonCount } from '../data/curriculum';

//Points by the attempt that got it right; from the fourth attempt on, 0.
export const POINTS_BY_ATTEMPT = [25, 15, 10] as const;

export const pointsFor = (attempts: number, correct: boolean) =>
  correct ? (POINTS_BY_ATTEMPT[attempts - 1] ?? 0) : 0;

export type ExerciseResult = {
  exerciseId: string;
  //Attempts used (1, 2, 3...).
  attempts: number;
  correct: boolean;
  hintUsed: boolean;
  points: number;
  timeMs: number;
};

export type LevelRunSummary = {
  score: number;
  correct: number;
  errors: number;
  firstTry: number;
  total: number;
  timeMs: number;
  finishedAt: string;
  results: ExerciseResult[];
};

export type LevelProgress = {
  levelId: string;
  //Lessons finished in the current run (0 to 1 + number of exercises).
  lessonsDone: number;
  //Exercise results of the current run.
  run: ExerciseResult[];
  theoryTimeMs: number;
  completions: number;
  bestScore: number | null;
  lastRun: LevelRunSummary | null;
  updatedAt: string;
};

export type ProgressMap = Record<string, LevelProgress>;

export type LevelStatus = 'pending' | 'in-progress' | 'completed';

export const emptyLevel = (levelId: string): LevelProgress => ({
  levelId,
  lessonsDone: 0,
  run: [],
  theoryTimeMs: 0,
  completions: 0,
  bestScore: null,
  lastRun: null,
  updatedAt: new Date(0).toISOString(),
});

export function statusOf(p: LevelProgress | undefined): LevelStatus {
  if (!p) return 'pending';
  if (p.lessonsDone > 0 && p.lessonsDone < lessonCount(p.levelId)) return 'in-progress';
  if (p.completions > 0) return 'completed';
  return 'pending';
}

//Lessons inside a level open in order; only the next pending one can be skipped to.
export function canOpenLesson(p: LevelProgress | undefined, lesson: number): boolean {
  if (!p) return lesson === 0;
  if (p.completions > 0) return true;
  return lesson <= p.lessonsDone;
}

//Fraction for the progress ring (0 to 1).
export function ringFraction(p: LevelProgress | undefined): number {
  if (!p) return 0;
  const total = lessonCount(p.levelId);
  if (p.completions > 0 && (p.lessonsDone === 0 || p.lessonsDone >= total)) return 1;
  return Math.min(1, p.lessonsDone / total);
}

//Next pending lesson of the current run (0 is theory).
export function nextLesson(p: LevelProgress | undefined): number {
  if (!p) return 0;
  const total = lessonCount(p.levelId);
  return p.lessonsDone >= total ? 0 : p.lessonsDone;
}

export function summarize(levelId: string, results: ExerciseResult[]): LevelRunSummary {
  const level = findLevel(levelId);
  const total = level?.exercises.length ?? results.length;
  const correct = results.filter((r) => r.correct).length;
  const errors = results.reduce((acc, r) => acc + Math.max(0, r.attempts - 1), 0);
  const score = Math.min(100, results.reduce((acc, r) => acc + r.points, 0));
  return {
    score,
    correct,
    errors,
    firstTry: results.filter((r) => r.correct && r.attempts === 1).length,
    total,
    timeMs: results.reduce((acc, r) => acc + r.timeMs, 0),
    finishedAt: new Date().toISOString(),
    results,
  };
}

//Marks lesson `lessonIndex` as finished and returns the new level state.
export function completeLesson(
  prev: LevelProgress,
  lessonIndex: number,
  data: { theoryTimeMs?: number; result?: ExerciseResult },
): LevelProgress {
  const total = lessonCount(prev.levelId);
  const finished = prev.lessonsDone >= total;
  //Reviewing the theory of a completed level leaves its progress untouched.
  if (finished && lessonIndex === 0) return prev;
  //Answering an exercise of a completed level starts a new run.
  const base: LevelProgress = finished ? { ...prev, lessonsDone: 0, run: [], theoryTimeMs: 0 } : prev;

  let run = base.run;
  if (data.result) {
    run = [...run.filter((r) => r.exerciseId !== data.result!.exerciseId), data.result];
  }
  //Progress only grows one lesson at a time: skipped lessons are not marked as done.
  const lessonsDone = lessonIndex <= base.lessonsDone ? Math.max(base.lessonsDone, lessonIndex + 1) : base.lessonsDone;
  const next: LevelProgress = {
    ...base,
    run,
    lessonsDone,
    theoryTimeMs: data.theoryTimeMs ?? base.theoryTimeMs,
    updatedAt: new Date().toISOString(),
  };

  if (lessonsDone >= total && run.length >= total - 1) {
    const summary = summarize(prev.levelId, run);
    next.completions = base.completions + 1;
    next.lastRun = summary;
    next.bestScore = Math.max(base.bestScore ?? 0, summary.score);
  }
  return next;
}

//Restarts the current run of a level and keeps its best score and completions.
export const restartLevel = (prev: LevelProgress): LevelProgress => ({
  ...prev,
  lessonsDone: 0,
  run: [],
  theoryTimeMs: 0,
  updatedAt: new Date().toISOString(),
});

//Merges local and server progress, keeping the newer updatedAt per level.
export function mergeProgress(local: ProgressMap, remote: ProgressMap): ProgressMap {
  const out: ProgressMap = { ...local };
  for (const [id, r] of Object.entries(remote)) {
    const l = out[id];
    if (!l || new Date(r.updatedAt).getTime() > new Date(l.updatedAt).getTime()) out[id] = r;
  }
  return out;
}

export function formatTime(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
