import { useMemo, useState } from 'react';
import { LEVELS, UNITS } from '../data/curriculum';
import { useLives } from '../hooks/useLives';
import { useProgress } from '../hooks/useProgress';
import type { Route } from '../hooks/useHashRoute';
import { nextLesson, statusOf } from '../lib/progress';
import Button from '../components/atoms/Button';
import Icon from '../components/atoms/Icon';
import ConfirmDialog from '../components/molecules/ConfirmDialog';
import LearningPath from '../components/organisms/LearningPath';
import LevelSheet from '../components/organisms/LevelSheet';
import TopBar from '../components/organisms/TopBar';
import TrophiesDialog from '../components/organisms/TrophiesDialog';
import { TROPHIES, unlockedTrophies } from '../lib/trophies';

type HomePageProps = { navigate: (r: Route) => void };

export default function HomePage({ navigate }: HomePageProps) {
  const { progress, restart, resetAll } = useProgress();
  const { resetLives } = useLives();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const trophies = unlockedTrophies(progress);
  const [showTrophies, setShowTrophies] = useState(false);
  const stars = LEVELS.reduce((acc, l) => acc + (progress[l.id]?.bestScore ?? 0), 0);

  //Recommended level: the first one in progress, else the first pending one in course order.
  const recommended = useMemo(
    () =>
      LEVELS.find((l) => statusOf(progress[l.id]) === 'in-progress') ??
      LEVELS.find((l) => statusOf(progress[l.id]) === 'pending') ??
      null,
    [progress],
  );

  const selected = selectedId ? LEVELS.find((l) => l.id === selectedId) : undefined;
  const selectedUnit = selected ? UNITS.find((u) => u.id === selected.unitId) : undefined;

  return (
    <div className="min-h-dvh">
      <TopBar
        stars={stars}
        maxStars={LEVELS.length * 100}
        scores={LEVELS.map((l) => ({ id: l.id, number: l.number, short: l.short, best: progress[l.id]?.completions ? (progress[l.id]?.bestScore ?? null) : null }))}
        trophies={trophies.length}
        totalTrophies={TROPHIES.length}
        onTrophies={() => setShowTrophies(true)}
        onReset={() => setConfirmReset(true)}
      />
      {showTrophies && <TrophiesDialog unlocked={trophies} onClose={() => setShowTrophies(false)} />}

      <main className="pb-10">
        <section className="mx-auto max-w-7xl px-4 pt-4 pb-4 sm:pt-6">
          <div className="flex flex-col gap-3 rounded-3xl border-2 border-ink-200 bg-ink-50 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
            <div className="flex-1">
              <h1 className="text-[clamp(1.35rem,4.6vw,2.25rem)] leading-tight font-black text-balance text-ink-950">Circuitos eléctricos en corriente directa</h1>
              <p className="mt-1 text-[clamp(0.85rem,2.4vw,1rem)] text-ink-700">
                Un curso intensivo en el que se te darán las herramientas para comprender y resolver circuitos sencillos de
                corriente directa, con 6 niveles que te darán el contexto necesario y con ejercicios que corroborarán tus
                conocimientos.
              </p>
            </div>
            {recommended ? (
              <div className="flex flex-col gap-2 sm:items-end">
                <p className="text-sm font-bold text-ink-600">
                  Siguiente: <span className="text-brand-700">Nivel {recommended.number} · {recommended.short}</span>
                </p>
                <Button
                  fnClick={() => navigate({ name: 'lesson', levelId: recommended.id, lesson: nextLesson(progress[recommended.id]) })}
                  className="sm:min-w-52"
                >
                  {statusOf(progress[recommended.id]) === 'in-progress' ? 'Continuar' : 'Empezar'}
                </Button>
              </div>
            ) : (
              <p className="flex items-center gap-2 rounded-2xl bg-gold-400/10 px-4 py-3 font-extrabold text-gold-700">
                <Icon name="trophy" className="size-6" /> ¡Completaste los 6 niveles!
              </p>
            )}
          </div>
        </section>

        <LearningPath
          units={UNITS}
          progress={progress}
          recommendedId={recommended?.id ?? null}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
        />

      </main>

      {selected && selectedUnit && (
        <LevelSheet
          level={selected}
          unit={selectedUnit}
          progress={progress[selected.id]}
          onClose={() => setSelectedId(null)}
          onStart={(lesson) => navigate({ name: 'lesson', levelId: selected.id, lesson })}
          onRestart={() => {
            restart(selected.id);
            navigate({ name: 'lesson', levelId: selected.id, lesson: 0 });
          }}
          onSummary={() => navigate({ name: 'summary', levelId: selected.id })}
        />
      )}

      <ConfirmDialog
        open={confirmReset}
        title="¿Reiniciar todo el avance?"
        message="Se borrarán los niveles completados y las puntuaciones guardadas en este navegador, y los rayos vuelven a estar completos. No se puede deshacer."
        confirmText="Borrar avance"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAll();
          resetLives();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
