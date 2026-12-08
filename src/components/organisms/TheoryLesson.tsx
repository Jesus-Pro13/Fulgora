import { useState } from 'react';
import type { Level } from '../../types/curriculum';
import Button from '../atoms/Button';
import Icon from '../atoms/Icon';
import RichText from '../atoms/RichText';
import Tex from '../atoms/Tex';
import CircuitDiagram from '../circuits/CircuitDiagram';
import VideoPlayer from '../molecules/VideoPlayer';

type TheoryLessonProps = {
  level: Level;
  onComplete: () => void;
};

//Lesson 0 of every level: concept, the professor's videos when the level has them, formulas and worked examples, one tab each.
//Worked example steps are revealed one at a time.
export default function TheoryLesson({ level, onComplete }: TheoryLessonProps) {
  const { theory } = level;
  const videos = level.videos ?? [];
  //Tab order: concept (0), videos (1..n), formulas, then worked examples.
  const formulasPage = 1 + videos.length;
  const firstExample = formulasPage + 1;
  const pages = firstExample + theory.examples.length;
  const [page, setPage] = useState(0);
  const [revealed, setRevealed] = useState(1);
  const video = page >= 1 && page < formulasPage ? videos[page - 1]! : null;

  const example = page >= firstExample ? theory.examples[page - firstExample]! : null;
  const allRevealed = example ? revealed >= example.steps.length : true;
  const isLast = page === pages - 1;

  const next = () => {
    if (example && !allRevealed) {
      setRevealed((r) => r + 1);
      return;
    }
    if (isLast) {
      onComplete();
      return;
    }
    setPage((p) => p + 1);
    setRevealed(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs = ['Concepto', ...videos.map((v) => v.tab), 'Fórmulas', ...theory.examples.map((_, i) => (theory.examples.length > 1 ? `Ejemplo ${i + 1}` : 'Ejemplo resuelto'))];

  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pb-40 pt-6">
        <p className="text-sm font-extrabold uppercase tracking-wider text-brand-700">
          Nivel {level.number} · Lección de teoría
        </p>
        <h1 className="mt-1 text-3xl leading-tight font-black text-ink-950 sm:text-4xl">{level.title}</h1>

        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Partes de la lección">
          {tabs.map((t, i) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={i === page}
              onClick={() => {
                setPage(i);
                setRevealed(i >= 2 ? theory.examples[i - 2]!.steps.length : 1);
              }}
              className={[
                'rounded-full border-2 px-4 py-1.5 text-sm font-extrabold transition',
                i === page
                  ? 'border-brand-500 bg-brand-500/15 text-brand-800'
                  : 'border-ink-300 text-ink-600 hover:border-ink-500 hover:text-ink-800',
              ].join(' ')}
            >
              {t}
            </button>
          ))}
        </div>

        {page === 0 && (
          <section key="concepto" className="mt-6 animate-rise space-y-4">
            {theory.intro.map((p, i) => (
              <RichText key={i} as="p" text={p} className="text-lg text-ink-800" />
            ))}
            <div className="rounded-3xl border-2 border-brand-500/40 bg-brand-500/8 p-5">
              <h2 className="flex items-center gap-2 font-extrabold text-brand-800">
                <Icon name="bulb" className="size-5" /> Para recordar
              </h2>
              <ul className="mt-3 space-y-2">
                {theory.keyPoints.map((k, i) => (
                  <li key={i} className="flex gap-2 text-ink-900">
                    <span className="mt-2.5 size-2 shrink-0 rounded-full bg-brand-600" />
                    <RichText text={k} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border-2 border-ink-300 bg-ink-50 p-5">
              <h2 className="flex items-center gap-2 font-extrabold text-ink-900">
                <Icon name="list" className="size-5" /> Fuentes de este tema
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-700">
                {theory.references.map((r) => (
                  <li key={r.text}>
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                        {r.text}
                      </a>
                    ) : (
                      r.text
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {page === formulasPage && (
          <section key="formulas" className="mt-6 grid animate-rise gap-3 sm:grid-cols-2">
            {theory.formulas.map((f) => (
              <article key={f.tex} className="rounded-3xl border-2 border-ink-300 bg-ink-50 p-5">
                <div className="overflow-x-auto text-brand-800">
                  <Tex math={f.tex} block className="text-[1.35rem]" />
                </div>
                {f.desc && <RichText as="p" text={f.desc} className="mt-1 text-ink-700" />}
                {f.vars && (
                  <ul className="mt-2 space-y-0.5">
                    {f.vars.map((v) => {
                      const [sym, ...rest] = v.split(':');
                      return (
                        <li key={v} className="text-ink-700">
                          <Tex math={sym ?? ''} className="text-ink-950" />:{rest.join(':')}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {f.source && <p className="mt-2 text-xs text-ink-600">Fuente: {f.source}</p>}
              </article>
            ))}
          </section>
        )}

        {video && (
          <section key={video.youtubeId} className="mt-6 animate-rise space-y-3">
            <div>
              <h2 className="text-xl font-extrabold text-ink-950">{video.title}</h2>
              <RichText as="p" text={video.description} className="mt-1 text-lg text-ink-800" />
            </div>
            <VideoPlayer video={video} />
          </section>
        )}

        {example && (
          <section key={`ej-${page}`} className="mt-6 animate-rise space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-ink-950">{example.title}</h2>
              <RichText as="p" text={example.statement} className="mt-1 text-lg text-ink-800" />
            </div>
            {example.diagram && <CircuitDiagram diagram={example.diagram} />}
            <ol className="space-y-3" aria-live="polite">
              {example.steps.slice(0, revealed).map((s, i) => (
                <li key={i} className="flex animate-rise gap-3 rounded-2xl border-2 border-ink-200 bg-ink-50 p-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-500 font-black text-brand-ink">
                    {i + 1}
                  </span>
                  <RichText text={s} className="pt-0.5 text-ink-900" />
                </li>
              ))}
            </ol>
            {allRevealed && (
              <p className="animate-pop rounded-2xl bg-brand-500/15 px-4 py-3 text-lg font-extrabold text-brand-800">
                Resultado: <RichText text={example.result} />
              </p>
            )}
            <p className="text-xs text-ink-600">Fuente: {example.source}</p>
          </section>
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-ink-200 bg-ink-100">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          <Button
            style="secondary"
            disabled={page === 0}
            fnClick={() => {
              setPage((p) => Math.max(0, p - 1));
              setRevealed(1);
            }}
          >
            Atrás
          </Button>
          <Button fnClick={next} className="min-w-44">
            {example && !allRevealed ? 'Siguiente paso' : isLast ? 'Ir a los ejercicios' : 'Continuar'}
          </Button>
        </div>
      </footer>
    </>
  );
}
