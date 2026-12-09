import { useCallback, useEffect, useState } from 'react';
import { findLevel, lessonCount } from '../data/curriculum';
import { useProgress } from '../hooks/useProgress';
import type { Route } from '../hooks/useHashRoute';
import { useStopwatch } from '../hooks/useStopwatch';
import { canOpenLesson, type ExerciseResult } from '../lib/progress';
import ConfirmDialog from '../components/molecules/ConfirmDialog';
import LessonHeader from '../components/molecules/LessonHeader';
import ExerciseLesson from '../components/organisms/ExerciseLesson';
import TheoryLesson from '../components/organisms/TheoryLesson';

type LessonPageProps = {
  levelId: string;
  lesson: number;
  navigate: (r: Route) => void;
};

export default function LessonPage({ levelId, lesson, navigate }: LessonPageProps) {
  const level = findLevel(levelId);
  const { progress, get, completeLesson } = useProgress();
  const [running, setRunning] = useState(true);
  const [confirmExit, setConfirmExit] = useState(false);
  //The stopwatch starts with the first exercise; the theory lesson is not timed.
  const isExercise = lesson > 0;
  const { elapsed, read } = useStopwatch(isExercise && running && !confirmExit);

  const total = lessonCount(levelId);
  const done = progress[levelId]?.lessonsDone ?? 0;
  //Every level can be chosen from the map; inside a level the theory comes first and lessons go in order.
  const levelOpen = Boolean(level);
  const lessonOpen = levelOpen && canOpenLesson(progress[levelId], lesson);

  //An unknown level redirects to the map; a skipped lesson redirects to the next pending one.
  useEffect(() => {
    if (!level) return;
    if (!levelOpen) navigate({ name: 'home' });
    else if (!lessonOpen) navigate({ name: 'lesson', levelId, lesson: Math.min(done, total - 1) });
  }, [level, levelOpen, lessonOpen, navigate, levelId, done, total]);

  const goNext = useCallback(() => {
    if (lesson + 1 < total) navigate({ name: 'lesson', levelId, lesson: lesson + 1 });
    else navigate({ name: 'summary', levelId });
  }, [lesson, total, levelId, navigate]);

  const onTheoryDone = useCallback(() => {
    //Finishing a theory review of a completed level returns to the map without touching its progress.
    if (get(levelId).lessonsDone >= total) {
      navigate({ name: 'home' });
      return;
    }
    completeLesson(levelId, 0, { theoryTimeMs: 0 });
    goNext();
  }, [get, completeLesson, levelId, total, goNext, navigate]);

  const onExerciseDone = useCallback(
    (result: ExerciseResult) => {
      completeLesson(levelId, lesson, { result });
      goNext();
    },
    [completeLesson, levelId, lesson, goNext],
  );

  if (level && (!levelOpen || !lessonOpen)) return null;

  if (!level || lesson < 0 || lesson >= total) {
    return (
      <main className="mx-auto max-w-md p-8 text-center">
        <p className="text-lg">Esa lección no existe.</p>
        <button className="mt-4 font-extrabold text-brand-700 underline" onClick={() => navigate({ name: 'home' })}>
          Volver al mapa
        </button>
      </main>
    );
  }

  const exercise = lesson > 0 ? level.exercises[lesson - 1] : undefined;
  //Accumulated time of the exercises already solved in this run.
  const previousMs = (progress[levelId]?.run ?? [])
    .filter((r) => r.exerciseId !== exercise?.id)
    .reduce((acc, r) => acc + r.timeMs, 0);

  return (
    <div className="min-h-dvh">
      <LessonHeader
        current={lesson}
        total={total}
        done={done >= total ? 0 : done}
        elapsedMs={previousMs + elapsed}
        running={running}
        showTimer={isExercise}
        onClose={() => setConfirmExit(true)}
      />

      {lesson === 0 || !exercise ? (
        <TheoryLesson level={level} onComplete={onTheoryDone} />
      ) : (
        <ExerciseLesson
          key={exercise.id}
          exercise={exercise}
          index={lesson - 1}
          total={level.exercises.length}
          readTime={read}
          onStatusChange={setRunning}
          onComplete={onExerciseDone}
          onExit={() => navigate({ name: 'home' })}
        />
      )}

      <ConfirmDialog
        open={confirmExit}
        title="¿Salir de la lección?"
        message="Las lecciones que ya terminaste quedan guardadas en este navegador. Lo que llevas de esta lección se perderá."
        confirmText="Salir"
        cancelText="Seguir aquí"
        danger
        onCancel={() => setConfirmExit(false)}
        onConfirm={() => navigate({ name: 'home' })}
      />
    </div>
  );
}
