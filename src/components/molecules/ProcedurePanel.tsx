import Icon from '../atoms/Icon';
import RichText from '../atoms/RichText';

type ProcedurePanelProps = { steps: string[]; result: string; source: string };

//Correct procedure, shown step by step once an exercise is answered correctly.
export default function ProcedurePanel({ steps, result, source }: ProcedurePanelProps) {
  return (
    <section className="animate-rise rounded-3xl border-2 border-ink-300 bg-ink-50 p-5" aria-labelledby="proc-title">
      <h3 id="proc-title" className="flex items-center gap-2 text-lg font-extrabold text-ink-950">
        <Icon name="list" className="size-5 text-brand-700" />
        Procedimiento correcto
      </h3>
      <ol className="mt-3 space-y-2">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink-200 text-sm font-extrabold text-brand-700">
              {i + 1}
            </span>
            <RichText text={s} className="pt-0.5 text-ink-900" />
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-2xl bg-brand-500/12 px-4 py-3 font-extrabold text-brand-800">
        Resultado: <RichText text={result} />
      </p>
      <p className="mt-3 text-xs text-ink-600">Fuente: {source}</p>
    </section>
  );
}
