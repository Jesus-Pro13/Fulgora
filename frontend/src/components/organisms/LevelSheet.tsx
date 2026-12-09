import { useEffect } from 'react';
import type { Level, Unit } from '../../types/curriculum';
import { formatTime, nextLesson, statusOf, type LevelProgress } from '../../lib/progress';
import Button from '../atoms/Button';
import Icon from '../atoms/Icon';

type LevelSheetProps = {
  level: Level;
  unit: Unit;
  progress: LevelProgress | undefined;
  onClose: () => void;
  onStart: (lesson: number) => void;
  onRestart: () => void;
  onSummary: () => void;
};

//Bottom sheet for one level: status, best score, last time and the start, continue, review or restart buttons.
export default function LevelSheet({ level, unit, progress, onClose, onStart, onRestart, onSummary }: LevelSheetProps) {
  const status = statusOf(progress);
  const total = 1 + level.exercises.length;
  const done = progress && progress.lessonsDone < total ? progress.lessonsDone : status === 'completed' ? total : 0;
  const next = nextLesson(progress);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const lessons = ['Teoría', ...level.exercises.map((_, i) => `Ejercicio ${i + 1}`)];

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-menu/45 sm:items-center sm:p-6" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg animate-rise overflow-y-auto rounded-t-3xl border-2 border-ink-300 bg-ink-50 p-6 sm:rounded-3xl"
      >
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-500 text-brand-ink">
            <Icon name={level.icon} className="size-8" />
          </span>
          <div className="flex-1">
            <p className="text-xs font-black uppercase tracking-widest text-ink-600">
              Unidad {unit.number} · Nivel {level.number}
            </p>
            <h2 id="sheet-title" className="text-2xl leading-tight font-black text-ink-950">
              {level.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-xl text-ink-600 hover:bg-ink-200"
            aria-label="Cerrar"
          >
            <Icon name="close" className="size-6" />
          </button>
        </div>

        <ol className="mt-5 grid grid-cols-5 gap-1.5" aria-label="Lecciones del nivel">
          {lessons.map((l, i) => (
            <li key={l} className="flex flex-col items-center gap-1.5">
              <span
                className={[
                  'h-3 w-full rounded-full',
                  i < done ? 'bg-brand-500' : i === next && status !== 'completed' ? 'bg-brand-500/40' : 'bg-ink-300',
                ].join(' ')}
              />
              <span className="text-center text-[11px] leading-tight font-bold text-ink-600">{i === 0 ? 'Teoría' : `Ej. ${i}`}</span>
            </li>
          ))}
        </ol>

        <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-ink-200 p-3">
            <dt className="text-xs font-bold text-ink-600">Estado</dt>
            <dd className="font-extrabold text-ink-950">
              {status === 'completed' ? 'Completado' : status === 'in-progress' ? 'En progreso' : 'Pendiente'}
            </dd>
          </div>
          <div className="rounded-2xl bg-ink-200 p-3">
            <dt className="text-xs font-bold text-ink-600">Mejor puntaje</dt>
            <dd className="font-extrabold text-gold-700">{progress?.bestScore ?? '—'}{progress?.bestScore != null && '/100'}</dd>
          </div>
          <div className="rounded-2xl bg-ink-200 p-3">
            <dt className="text-xs font-bold text-ink-600">Último tiempo</dt>
            <dd className="font-extrabold text-ink-950">{progress?.lastRun ? formatTime(progress.lastRun.timeMs) : '—'}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3">
          {status === 'completed' ? (
            <>
              <Button full fnClick={onRestart}>
                Repetir nivel
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button style="secondary" fnClick={() => onStart(0)}>
                  Repasar teoría
                </Button>
                <Button style="secondary" fnClick={onSummary}>
                  Ver resultados
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button full fnClick={() => onStart(next)}>
                {status === 'in-progress'
                  ? `Continuar: ${next === 0 ? 'teoría' : `ejercicio ${next}`}`
                  : 'Empezar con la teoría'}
              </Button>
              {status === 'in-progress' && (
                <div className="grid grid-cols-2 gap-3">
                  <Button style="secondary" fnClick={() => onStart(0)}>
                    Repasar teoría
                  </Button>
                  <Button style="secondary" fnClick={onRestart}>
                    Empezar de nuevo
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
