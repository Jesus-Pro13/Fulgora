import { useEffect } from 'react';
import { TIER_STYLE, TROPHIES } from '../../lib/trophies';
import Icon from '../atoms/Icon';

type TrophiesDialogProps = {
  unlocked: string[];
  onClose: () => void;
};

//Trophy list with how to earn each one; hidden trophies show a lock until unlocked.
export default function TrophiesDialog({ unlocked, onClose }: TrophiesDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const got = new Set(unlocked);
  const all = got.size === TROPHIES.length;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-menu/45 sm:items-center sm:p-6" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="trophies-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88dvh] w-full max-w-lg animate-rise overflow-y-auto rounded-t-3xl border-2 border-ink-300 bg-ink-50 p-5 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center gap-3">
          <span className={`grid size-12 place-items-center rounded-2xl text-white ${all ? 'bg-brand-500' : 'bg-[#e8b625]'}`}>
            <Icon name="trophy" className="size-7" />
          </span>
          <div className="flex-1">
            <h2 id="trophies-title" className="text-2xl font-black text-ink-950">
              Trofeos
            </h2>
            <p className="text-sm font-bold text-ink-600">
              {got.size} de {TROPHIES.length} conseguidos
            </p>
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

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-ink-200">
          <div className={`h-full rounded-full transition-[width] duration-700 ${all ? 'bg-brand-500' : 'bg-[#e8b625]'}`} style={{ width: `${(got.size / TROPHIES.length) * 100}%` }} />
        </div>

        <ul className="mt-5 space-y-2.5">
          {TROPHIES.map((t) => {
            const has = got.has(t.id);
            const secret = t.hidden && !has;
            const tier = TIER_STYLE[t.tier];
            return (
              <li
                key={t.id}
                className={[
                  'flex items-center gap-3 rounded-2xl border-2 p-3',
                  has ? 'border-ink-300 bg-ink-50' : 'border-ink-200 bg-ink-100',
                ].join(' ')}
              >
                <span
                  className={[
                    'grid size-11 shrink-0 place-items-center rounded-full',
                    has ? `${tier.bg} ${tier.fg}` : 'bg-ink-300 text-ink-600',
                  ].join(' ')}
                >
                  <Icon name={secret ? 'lock' : 'trophy'} className="size-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`font-extrabold ${has ? 'text-ink-950' : 'text-ink-700'}`}>{secret ? 'Trofeo oculto' : t.title}</p>
                  <p className="text-sm text-ink-600">{secret ? 'Sigue jugando para descubrirlo.' : t.description}</p>
                </div>
                <span
                  className={[
                    'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold',
                    has ? `${tier.bg} ${tier.fg}` : 'bg-ink-200 text-ink-600',
                  ].join(' ')}
                >
                  {secret ? '???' : tier.label}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
