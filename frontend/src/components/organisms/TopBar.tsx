import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLives } from '../../hooks/useLives';
import { REFILL_MS } from '../../lib/lives';
import { formatTime } from '../../lib/progress';
import BrandLogo from '../atoms/BrandLogo';
import Icon from '../atoms/Icon';
import LivesChip from '../molecules/LivesChip';

export type LevelScore = { id: string; number: number; short: string; best: number | null };

type TopBarProps = {
  stars: number;
  maxStars: number;
  scores: LevelScore[];
  trophies: number;
  totalTrophies: number;
  onTrophies: () => void;
  onReset: () => void;
};

type Panel = 'lives' | 'stars' | null;

export default function TopBar({ stars, maxStars, scores, trophies, totalTrophies, onTrophies, onReset }: TopBarProps) {
  const [open, setOpen] = useState<Panel>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const allTrophies = totalTrophies > 0 && trophies === totalTrophies;

  //Close the open panel on a pointer press outside the counters or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (groupRef.current && !groupRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = (p: Exclude<Panel, null>) => setOpen((cur) => (cur === p ? null : p));
  const chipBtn =
    'flex items-center rounded-xl hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-brand-300 aria-expanded:bg-white/15';

  return (
    <header className="sticky top-0 z-30 bg-menu text-white shadow-[0_2px_12px_rgba(9,24,77,0.25)]">
      <div className="relative mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
        <a href="#mapa" className="flex items-center gap-2.5" aria-label="Fulgora, inicio">
          <BrandLogo className="size-10 shrink-0" />
          <span className="hidden text-2xl font-black tracking-tight text-white min-[420px]:inline">Fulgora</span>
        </a>

        <div ref={groupRef} className="ml-auto flex items-center gap-0.5 sm:gap-3">
          <button
            type="button"
            className={chipBtn}
            onClick={() => toggle('lives')}
            aria-expanded={open === 'lives'}
            aria-controls="panel-lives"
            aria-label="Rayos: ver cómo funcionan"
          >
            <LivesChip tone="dark" />
          </button>
          <button
            type="button"
            className={`${chipBtn} gap-1.5 px-2 py-1.5 font-extrabold text-gold-400`}
            onClick={() => toggle('stars')}
            aria-expanded={open === 'stars'}
            aria-controls="panel-stars"
            aria-label={`Estrellas: ${stars} de ${maxStars}. Ver cómo se ganan`}
          >
            <Icon name="star" className="size-6" />
            <span className="tabular-nums">{stars}</span>
          </button>
          <button
            type="button"
            onClick={onTrophies}
            className={[
              'flex items-center gap-1.5 rounded-xl px-2 py-1.5 font-extrabold hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-brand-300',
              allTrophies ? 'text-brand-300' : 'text-[#f5c842]',
            ].join(' ')}
            aria-label={`Trofeos: ${trophies} de ${totalTrophies}. Ver la lista`}
          >
            <Icon name="trophy" className="size-6" />
            <span className="tabular-nums">
              {trophies}/{totalTrophies}
            </span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="grid size-10 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-3 focus-visible:outline-brand-300"
            title="Reiniciar avance"
            aria-label="Reiniciar todo el avance"
          >
            <Icon name="refresh" className="size-5" />
          </button>

          {open === 'lives' && <LivesPanel />}
          {open === 'stars' && <StarsPanel stars={stars} maxStars={maxStars} scores={scores} />}
        </div>
      </div>
    </header>
  );
}

function PanelShell({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      id={id}
      role="dialog"
      className="absolute top-full right-3 z-40 mt-1 w-[min(21rem,calc(100vw-1.5rem))] animate-rise rounded-2xl border-2 border-ink-300 bg-ink-100 p-4 text-ink-900 shadow-[0_12px_32px_rgba(9,24,77,0.22)] sm:right-4"
    >
      {children}
    </div>
  );
}

function LivesPanel() {
  const { lives, max, nextIn } = useLives();
  const missing = max - lives;
  const fullIn = missing > 0 ? nextIn + (missing - 1) * REFILL_MS : 0;
  return (
    <PanelShell id="panel-lives">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-ink-950">Rayos</h2>
        <span className="text-sm font-extrabold text-ink-600 tabular-nums">
          {lives} de {max}
        </span>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <Icon key={i} name="bolt" className={`size-7 ${i < lives ? 'text-brand-500' : 'text-ink-300'}`} />
        ))}
      </div>
      <ul className="mt-3 space-y-1.5 text-sm leading-snug text-ink-700">
        <li>Los rayos son tus vidas. Pierdes uno cada vez que fallas un ejercicio.</li>
        <li>Recuperas uno cada 2 minutos, aunque cierres la página.</li>
        <li>Sin rayos no puedes contestar: espera a que se recargue uno para seguir.</li>
      </ul>
      <p className="mt-3 rounded-xl bg-ink-200 px-3 py-2 text-sm font-bold text-ink-900 tabular-nums">
        {missing > 0
          ? `Siguiente rayo en ${formatTime(nextIn)} · todos en ${formatTime(fullIn)}`
          : 'Tienes todos tus rayos.'}
      </p>
    </PanelShell>
  );
}

function StarsPanel({ stars, maxStars, scores }: { stars: number; maxStars: number; scores: LevelScore[] }) {
  return (
    <PanelShell id="panel-stars">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-ink-950">Estrellas</h2>
        <span className="text-sm font-extrabold text-ink-600 tabular-nums">
          {stars} de {maxStars}
        </span>
      </div>
      <ul className="mt-2 space-y-1.5 text-sm leading-snug text-ink-700">
        <li>Cada estrella es un punto. Se suma tu mejor puntuación de cada nivel (máximo 100 por nivel).</li>
        <li>Cada ejercicio vale 25 puntos al primer intento, 15 al segundo, 10 al tercero y 0 después.</li>
        <li>Repetir un nivel solo suma si superas tu mejor puntuación.</li>
      </ul>
      <ul className="mt-3 divide-y divide-ink-200 rounded-xl bg-ink-200/60 px-3 text-sm">
        {scores.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 py-1.5">
            <span className="truncate text-ink-800">
              <span className="font-extrabold text-ink-600">N{s.number}</span> {s.short}
            </span>
            <span className={`shrink-0 font-extrabold tabular-nums ${s.best === null ? 'text-ink-500' : 'text-gold-400'}`}>
              {s.best === null ? '—' : s.best}
            </span>
          </li>
        ))}
      </ul>
    </PanelShell>
  );
}
