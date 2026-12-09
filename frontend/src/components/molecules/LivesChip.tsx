import { useLives } from '../../hooks/useLives';
import { formatTime } from '../../lib/progress';
import Icon from '../atoms/Icon';

//Bolt counter: bolts left and, when not full, the countdown to the next one.
export default function LivesChip({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { lives, max, nextIn } = useLives();
  const empty = lives <= 0;
  return (
    <span
      className={[
        'flex shrink-0 items-center gap-1 rounded-xl px-1.5 py-1.5 font-extrabold tabular-nums sm:gap-1.5 sm:px-2',
        tone === 'dark' ? 'text-white' : empty ? 'bg-bad-100 text-bad-700' : 'bg-ink-200 text-ink-900',
      ].join(' ')}
      title={lives < max ? `Siguiente rayo en ${formatTime(nextIn)}` : 'Rayos completos'}
      aria-label={`${lives} de ${max} rayos${lives < max ? `, siguiente en ${formatTime(nextIn)}` : ''}`}
    >
      <Icon
        name="bolt"
        className={`size-6 ${empty ? 'text-bad-700' : tone === 'dark' ? 'text-brand-300' : 'text-brand-500'}`}
      />
      <span aria-hidden="true">{lives}</span>
      {lives < max && (
        <span aria-hidden="true" className={`hidden text-xs font-bold min-[360px]:inline ${tone === 'dark' ? 'text-white/70' : 'text-ink-600'}`}>
          {formatTime(nextIn)}
        </span>
      )}
    </span>
  );
}
