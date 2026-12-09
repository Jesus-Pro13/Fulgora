import type { Level } from '../../types/curriculum';
import type { LevelStatus } from '../../lib/progress';
import Icon from '../atoms/Icon';
import ProgressRing from '../atoms/ProgressRing';

type LevelNodeProps = {
  level: Level;
  status: LevelStatus;
  fraction: number;
  bestScore: number | null;
  recommended: boolean;
  selected: boolean;
  //Ring diameter in px; the inner button is 72 % of it.
  size?: number;
  fnClick: () => void;
};

const STATUS_TEXT: Record<LevelStatus, string> = {
  completed: 'completado',
  'in-progress': 'en progreso',
  pending: 'pendiente',
};

//Level node on the map: progress ring, icon button, level number, title and status pill.
export default function LevelNode({ level, status, fraction, bestScore, recommended, selected, size = 116, fnClick }: LevelNodeProps) {
  const inner = Math.round(size * 0.72);
  const icon = Math.round(size * 0.34);
  const active = status !== 'pending' || recommended;
  //The title block sits on the page background (ink-100) so the dotted map path never crosses the level name.
  return (
    <div className="relative flex w-36 flex-col items-center">
      {recommended && (
        <span className="absolute -top-11 left-1/2 z-10 animate-bob whitespace-nowrap rounded-xl border-2 border-ink-300 bg-ink-50 px-3 py-1 text-sm font-extrabold uppercase tracking-wide text-brand-700 shadow-lg">
          {status === 'in-progress' ? 'Continuar' : 'Empezar'}
          <span className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-ink-300 bg-ink-50" />
        </span>
      )}
      <div className="relative grid place-items-center" style={{ width: size, height: size }}>
        <div className="absolute inset-0">
          <ProgressRing value={fraction} size={size} stroke={Math.max(6, Math.round(size / 14))} />
        </div>
        <button
          type="button"
          onClick={fnClick}
          aria-label={`Nivel ${level.number}: ${level.title} (${STATUS_TEXT[status]})`}
          aria-pressed={selected}
          className={[
            'relative grid place-items-center rounded-full transition enabled:active:translate-y-1.5 disabled:cursor-not-allowed',
            'focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-700',
            active
              ? 'bg-brand-500 text-brand-ink shadow-[0_7px_0_var(--color-brand-edge)] hover:bg-brand-600 active:shadow-[0_1px_0_var(--color-brand-edge)]'
              : 'bg-ink-300 text-ink-600 shadow-[0_7px_0_var(--color-ink-400)] hover:bg-ink-400 hover:text-ink-700 active:shadow-[0_1px_0_var(--color-ink-400)]',
            selected ? 'ring-4 ring-brand-400/60' : '',
          ].join(' ')}
          style={{ width: inner, height: inner }}
        >
          <span style={{ width: icon, height: icon }} className="grid place-items-center">
            <Icon name={level.icon} className="size-full" />
          </span>
          {status === 'completed' && (
            <span className="absolute -right-1 -top-1 grid size-8 place-items-center rounded-full border-4 border-ink-100 bg-gold-400 text-brand-ink">
              <Icon name="check" className="size-4" />
            </span>
          )}
        </button>
      </div>
      <div className="mt-2 flex flex-col items-center rounded-xl bg-ink-100 px-2 py-1">
        <p className="text-center text-xs font-extrabold uppercase tracking-wider text-ink-600">Nivel {level.number}</p>
        <p className="text-center text-base leading-tight font-extrabold text-ink-950">{level.short}</p>
        <p
          className={[
            'mt-1 rounded-full px-2.5 py-0.5 text-xs font-bold',
            status === 'completed'
              ? 'bg-gold-400/15 text-gold-700'
              : status === 'in-progress'
                ? 'bg-brand-500/15 text-brand-700'
                : 'bg-ink-200 text-ink-600',
          ].join(' ')}
        >
          {status === 'completed' && bestScore !== null ? `${bestScore}/100` : STATUS_TEXT[status]}
        </p>
      </div>
    </div>
  );
}
