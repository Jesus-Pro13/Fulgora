import { useEffect, useState } from 'react';
import { useProgress } from '../../hooks/useProgress';
import { TIER_STYLE, TROPHIES, unlockedTrophies } from '../../lib/trophies';
import Icon from '../atoms/Icon';

const KEY = 'fulgora:trophies-seen:v2';

function readSeen(): string[] | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    return null;
  }
}
function writeSeen(ids: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    //localStorage unavailable (private mode, sandboxed iframe): the toast may repeat next visit.
  }
}

//Floating "¡Trofeo desbloqueado!" banner, queued once per newly unlocked trophy.
export default function TrophyToast() {
  const { progress } = useProgress();
  const [queue, setQueue] = useState<string[]>([]);

  useEffect(() => {
    const unlocked = unlockedTrophies(progress);
    const seen = readSeen();
    if (seen === null) {
      //First run on this browser: mark current trophies as seen without announcing them.
      writeSeen(unlocked);
      return;
    }
    const fresh = unlocked.filter((id) => !seen.includes(id));
    //Saving only the current set forgets trophies lost by a progress reset, so they can be announced again.
    writeSeen(unlocked);
    if (fresh.length) setQueue((q) => [...q, ...fresh]);
  }, [progress]);

  const current = queue[0];
  useEffect(() => {
    if (!current) return;
    const id = window.setTimeout(() => setQueue((q) => q.slice(1)), 4200);
    return () => window.clearTimeout(id);
  }, [current]);

  const trophy = TROPHIES.find((t) => t.id === current);
  if (!trophy) return null;
  const tier = TIER_STYLE[trophy.tier];
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center px-3" role="status" aria-live="polite">
      <div
        key={trophy.id}
        className="pointer-events-auto flex w-full max-w-sm animate-pop items-center gap-3 rounded-2xl border-2 border-ink-300 bg-ink-50 p-3 shadow-[0_10px_30px_rgba(9,24,77,0.25)]"
        onClick={() => setQueue((q) => q.slice(1))}
      >
        <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tier.bg} ${tier.fg}`}>
          <Icon name="trophy" className="size-6" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-ink-600">¡Trofeo desbloqueado! · {tier.label}</p>
          <p className="font-black text-ink-950">{trophy.title}</p>
          <p className="truncate text-sm text-ink-600">{trophy.description}</p>
        </div>
      </div>
    </div>
  );
}
