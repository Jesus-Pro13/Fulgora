import { LEVELS, UNITS } from '../data/curriculum';
import type { LevelProgress, ProgressMap } from './progress';

//Trophy rank, as on game consoles.
export type TrophyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type Trophy = {
  id: string;
  title: string;
  //How to earn it, shown in the trophy list.
  description: string;
  tier: TrophyTier;
  //Hidden trophies show as "Trofeo oculto" until earned.
  hidden: boolean;
  check: (progress: ProgressMap) => boolean;
};

const done = (p: LevelProgress | undefined) => Boolean(p && p.completions > 0);
const unitDone = (unitId: string, progress: ProgressMap) =>
  UNITS.find((u) => u.id === unitId)!.levels.every((l) => done(progress[l.id]));
const BASE_TROPHIES: Trophy[] = [
  {
    id: 'first-level',
    title: 'Primer chispazo',
    description: 'Completa tu primer nivel.',
    tier: 'bronze',
    hidden: false,
    check: (pr) => LEVELS.some((l) => done(pr[l.id])),
  },
  {
    id: 'unit-1',
    title: 'Ley de Ohm dominada',
    description: 'Completa los dos niveles de la Unidad 1.',
    tier: 'bronze',
    hidden: false,
    check: (pr) => unitDone('u1', pr),
  },
  {
    id: 'unit-2',
    title: 'Conexiones hechas',
    description: 'Completa los dos niveles de la Unidad 2.',
    tier: 'bronze',
    hidden: false,
    check: (pr) => unitDone('u2', pr),
  },
  {
    id: 'unit-3',
    title: 'Analista de redes',
    description: 'Completa los dos niveles de la Unidad 3.',
    tier: 'silver',
    hidden: false,
    check: (pr) => unitDone('u3', pr),
  },
  {
    id: 'all-levels',
    title: 'Fulgora completo',
    description: 'Completa los 6 niveles.',
    tier: 'gold',
    hidden: false,
    check: (pr) => LEVELS.every((l) => done(pr[l.id])),
  },
  {
    id: 'review',
    title: 'De vuelta al circuito',
    description: 'Repasa un nivel: complétalo más de una vez.',
    tier: 'bronze',
    hidden: false,
    check: (pr) => LEVELS.some((l) => (pr[l.id]?.completions ?? 0) >= 2),
  },
  {
    id: 'review-all',
    title: 'Repaso total',
    description: 'Completa cada uno de los 6 niveles más de una vez.',
    tier: 'silver',
    hidden: false,
    check: (pr) => LEVELS.every((l) => (pr[l.id]?.completions ?? 0) >= 2),
  },
  {
    id: 'perfect',
    title: 'Perfección',
    description: 'Obtén 100/100 en los 6 niveles.',
    tier: 'gold',
    hidden: true,
    check: (pr) => LEVELS.every((l) => pr[l.id]?.bestScore === 100),
  },
];

//Platinum: earned by unlocking every other trophy.
const PLATINUM: Trophy = {
  id: 'platinum',
  title: 'Maestro de Fulgora',
  description: 'Consigue todos los demás trofeos.',
  tier: 'platinum',
  hidden: false,
  check: (pr) => BASE_TROPHIES.every((t) => t.check(pr)),
};

export const TROPHIES: Trophy[] = [...BASE_TROPHIES, PLATINUM];

export const unlockedTrophies = (progress: ProgressMap) => TROPHIES.filter((t) => t.check(progress)).map((t) => t.id);

export const TIER_STYLE: Record<TrophyTier, { label: string; bg: string; fg: string }> = {
  bronze: { label: 'Bronce', bg: 'bg-[#c98a4b]', fg: 'text-white' },
  silver: { label: 'Plata', bg: 'bg-[#a9b2bf]', fg: 'text-white' },
  gold: { label: 'Oro', bg: 'bg-[#e8b625]', fg: 'text-white' },
  platinum: { label: 'Platino', bg: 'bg-[#6fb7d9]', fg: 'text-white' },
};
