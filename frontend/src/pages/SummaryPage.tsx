import { findLevel, LEVELS } from '../data/curriculum';
import { useProgress } from '../hooks/useProgress';
import type { Route } from '../hooks/useHashRoute';
import { formatTime, nextLesson } from '../lib/progress';
import Button from '../components/atoms/Button';
import Icon from '../components/atoms/Icon';
import ProgressRing from '../components/atoms/ProgressRing';
import RichText from '../components/atoms/RichText';

type SummaryPageProps = { levelId: string; navigate: (r: Route) => void };

function feedback(score: number): { title: string; text: string } {
  if (score === 100) return { title: '¡Perfecto!', text: 'Resolviste todo al primer intento. Dominas este tema.' };
  if (score >= 85) return { title: '¡Excelente trabajo!', text: 'Casi todo al primer intento. Estás listo para el siguiente nivel.' };
  if (score >= 70) return { title: '¡Bien hecho!', text: 'Entiendes el tema; repasa los ejercicios donde necesitaste más de un intento.' };
  if (score >= 50) return { title: 'Vas por buen camino', text: 'Te conviene repasar la teoría y los procedimientos antes de avanzar.' };
  return { title: 'Sigue practicando', text: 'Vuelve a leer la teoría y el ejemplo resuelto, y repite el nivel: la práctica hace la diferencia.' };
}

export default function SummaryPage({ levelId, navigate }: SummaryPageProps) {
  const level = findLevel(levelId);
  const { progress, restart } = useProgress();
  const run = progress[levelId]?.lastRun;

  if (!level || !run) {
    return (
      <main className="mx-auto max-w-md p-8 text-center">
        <p className="text-lg text-ink-800">Aún no hay resultados para este nivel.</p>
        <Button className="mt-6" fnClick={() => navigate({ name: 'home' })}>
          Volver al mapa
        </Button>
      </main>
    );
  }

  const fb = feedback(run.score);
  const nextLevel = LEVELS[LEVELS.findIndex((l) => l.id === levelId) + 1];
  const toReview = run.results.filter((r) => !r.correct || r.attempts > 1);

  const stats = [
    { label: 'Aciertos', value: `${run.correct}/${run.total}`, icon: 'check', cls: 'text-brand-700' },
    { label: 'Errores', value: String(run.errors), icon: 'x-circle', cls: 'text-bad-700' },
    { label: 'Al primer intento', value: `${run.firstTry}/${run.total}`, icon: 'target', cls: 'text-gold-700' },
    { label: 'Tiempo', value: formatTime(run.timeMs), icon: 'clock', cls: 'text-ink-900' },
  ];

  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-4 pb-16 pt-8">
      <p className="text-center text-sm font-extrabold uppercase tracking-widest text-brand-700">
        Nivel {level.number} completado · {level.title}
      </p>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
        <div className="relative grid size-48 animate-pop place-items-center">
          <div className="absolute inset-0">
            <ProgressRing value={run.score / 100} size={192} stroke={16} barClass="stroke-brand-500" />
          </div>
          <div className="text-center">
            <p className="text-6xl leading-none font-black text-ink-950 tabular-nums">{run.score}</p>
            <p className="font-extrabold text-ink-600">de 100</p>
          </div>
        </div>
        <div className="max-w-sm text-center sm:text-left">
          <h1 className="text-3xl font-black text-ink-950">{fb.title}</h1>
          <p className="mt-2 text-lg text-ink-700">{fb.text}</p>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl border-2 border-ink-300 bg-ink-50 p-4 text-center">
            <Icon name={s.icon} className={`mx-auto size-7 ${s.cls}`} />
            <dd className={`mt-1 text-3xl font-black tabular-nums ${s.cls}`}>{s.value}</dd>
            <dt className="text-sm font-bold text-ink-700">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section className="mt-8 rounded-3xl border-2 border-ink-300 bg-ink-50 p-5" aria-labelledby="detail-title">
        <h2 id="detail-title" className="text-lg font-extrabold text-ink-950">
          Detalle por ejercicio
        </h2>
        <ul className="mt-3 divide-y-2 divide-ink-200">
          {level.exercises.map((ex, i) => {
            const r = run.results.find((x) => x.exerciseId === ex.id);
            return (
              <li key={ex.id} className="flex items-center gap-3 py-3">
                <span
                  className={[
                    'grid size-9 shrink-0 place-items-center rounded-full',
                    r?.correct ? 'bg-brand-500 text-brand-ink' : 'bg-bad-500 text-white',
                  ].join(' ')}
                >
                  <Icon name={r?.correct ? 'check' : 'close'} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-ink-950">
                    {i + 1}. {ex.title}
                  </p>
                  <p className="text-sm text-ink-600">
                    {r ? `${r.attempts} ${r.attempts === 1 ? 'intento' : 'intentos'}` : 'sin responder'}
                    {r?.hintUsed ? ' · usó pista' : ''}
                    {r ? ` · ${formatTime(r.timeMs)}` : ''}
                  </p>
                </div>
                <span className="shrink-0 text-lg font-black text-gold-700 tabular-nums">+{r?.points ?? 0}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {toReview.length > 0 && (
        <section className="mt-4 rounded-3xl border-2 border-gold-400/40 bg-gold-400/8 p-5">
          <h2 className="flex items-center gap-2 font-extrabold text-gold-700">
            <Icon name="bulb" className="size-5" /> Para repasar
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-ink-800">
            {toReview.map((r) => {
              const ex = level.exercises.find((e) => e.id === r.exerciseId);
              return ex ? (
                <li key={r.exerciseId}>
                  <RichText text={`**${ex.title}:** ${ex.hint}`} />
                </li>
              ) : null;
            })}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button style="secondary" fnClick={() => navigate({ name: 'home' })}>
          Volver al mapa
        </Button>
        <Button
          style="secondary"
          fnClick={() => {
            restart(levelId);
            navigate({ name: 'lesson', levelId, lesson: 0 });
          }}
        >
          Repetir nivel
        </Button>
        {nextLevel && (
          <Button fnClick={() => navigate({ name: 'lesson', levelId: nextLevel.id, lesson: nextLesson(progress[nextLevel.id]) })}>
            Siguiente: nivel {nextLevel.number}
          </Button>
        )}
      </div>
    </main>
  );
}
