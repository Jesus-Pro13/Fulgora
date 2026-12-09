import { formatTime } from '../../lib/progress';
import Icon from '../atoms/Icon';
import LivesChip from './LivesChip';

type LessonHeaderProps = {
  current: number;
  total: number;
  done: number;
  elapsedMs: number;
  running: boolean;
  //The stopwatch only shows on exercise lessons; theory is not timed.
  showTimer: boolean;
  onClose: () => void;
};

//Lesson header: exit button, segmented level progress, bolt counter and stopwatch.
export default function LessonHeader({ current, total, done, elapsedMs, running, showTimer, onClose }: LessonHeaderProps) {
  return (
    <header className="lesson-header sticky top-0 z-30 border-b-2 border-ink-200 bg-ink-100/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-3 sm:gap-4 sm:px-4 2xl:max-w-4xl">
        <button
          type="button"
          onClick={onClose}
          className="grid size-11 shrink-0 place-items-center rounded-xl text-ink-600 hover:bg-ink-200 hover:text-ink-900 focus-visible:outline-3 focus-visible:outline-brand-700"
          aria-label="Salir de la lección"
        >
          <Icon name="close" className="size-7" />
        </button>

        <ol className="flex flex-1 gap-1.5" aria-label={`Lección ${current + 1} de ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <li
              key={i}
              className={[
                'h-4 flex-1 rounded-full transition-colors duration-500',
                i < done || i < current ? 'bg-brand-500' : i === current ? 'bg-brand-500/45' : 'bg-ink-300',
              ].join(' ')}
              title={i === 0 ? 'Teoría' : `Ejercicio ${i}`}
            />
          ))}
        </ol>

        <LivesChip />
        {showTimer && (
        <div
          className={[
            'flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-extrabold tabular-nums',
            running ? 'bg-ink-200 text-gold-700' : 'bg-ink-200 text-ink-700',
          ].join(' ')}
          aria-label={`Tiempo: ${formatTime(elapsedMs)}`}
        >
          <Icon name="clock" className="size-5" />
          <span aria-hidden="true">{formatTime(elapsedMs)}</span>
        </div>
        )}
      </div>
    </header>
  );
}
