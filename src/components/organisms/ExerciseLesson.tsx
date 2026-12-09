import { useCallback, useEffect, useRef, useState } from 'react';
import type { Exercise } from '../../types/curriculum';
import { checkChoice, checkNumeric, UNITS_BY_QUANTITY } from '../../lib/answer';
import { formatTime, pointsFor, type ExerciseResult } from '../../lib/progress';
import { useLives } from '../../hooks/useLives';
import Button from '../atoms/Button';
import Icon from '../atoms/Icon';
import RichText from '../atoms/RichText';
import CircuitDiagram from '../circuits/CircuitDiagram';
import ProcedurePanel from '../molecules/ProcedurePanel';

type Status = 'answering' | 'wrong' | 'correct';

type ExerciseLessonProps = {
  exercise: Exercise;
  index: number;
  total: number;
  //Reads the lesson stopwatch so the result stores the time spent on this exercise.
  readTime: () => number;
  onStatusChange: (running: boolean) => void;
  onComplete: (result: ExerciseResult) => void;
  //Returns to the map, offered when the player runs out of bolts.
  onExit: () => void;
};

export default function ExerciseLesson({ exercise, index, total, readTime, onStatusChange, onComplete, onExit }: ExerciseLessonProps) {
  const { answer } = exercise;
  const { lives, nextIn, loseLife } = useLives();
  const noLives = lives <= 0;
  const units = answer.type === 'numeric' ? UNITS_BY_QUANTITY[answer.quantity] : [];

  const [status, setStatus] = useState<Status>('answering');
  const [attempts, setAttempts] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrongOptions, setWrongOptions] = useState<string[]>([]);
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState(units[0]?.symbol ?? '');
  const [message, setMessage] = useState('');
  const [hintShown, setHintShown] = useState(false);
  const [shake, setShake] = useState(0);
  const [finalTime, setFinalTime] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const procRef = useRef<HTMLDivElement>(null);

  const finished = status === 'correct';

  //The stopwatch pauses once the exercise is solved and while there are no bolts left.
  useEffect(() => {
    onStatusChange(!finished && !noLives);
  }, [finished, noLives, onStatusChange]);

  useEffect(() => {
    if (finished) procRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [finished]);

  const canCheck = answer.type === 'choice' ? selected !== null && !wrongOptions.includes(selected) : value.trim() !== '';

  const check = useCallback(() => {
    if (status !== 'answering' || !canCheck || noLives) return;
    const res = answer.type === 'choice' ? checkChoice(answer, selected) : checkNumeric(answer, value, unit);
    if (!res.ok && (res.reason === 'empty' || res.reason === 'nan')) {
      //Checking with nothing selected shows a message and does not count as an attempt.
      setMessage(res.message);
      setShake((s) => s + 1);
      return;
    }
    const used = attempts + 1;
    setAttempts(used);
    if (res.ok) {
      setStatus('correct');
      setMessage('');
      setFinalTime(readTime());
      return;
    }
    //Every wrong answer costs one bolt; bolts carry over between exercises and levels.
    loseLife();
    setMessage(res.message);
    setShake((s) => s + 1);
    if (answer.type === 'choice' && selected) setWrongOptions((w) => [...w, selected]);
    setStatus('wrong');
  }, [status, canCheck, noLives, answer, selected, value, unit, attempts, readTime, loseLife]);

  const retry = useCallback(() => {
    if (noLives) return;
    setStatus('answering');
    setMessage('');
    if (answer.type === 'choice') setSelected(null);
    else window.setTimeout(() => inputRef.current?.select(), 30);
  }, [answer.type, noLives]);

  const finish = useCallback(() => {
    //Only attempts 1 to 3 earn points (25/15/10); a later correct answer counts as an error.
    const points = pointsFor(attempts, true);
    onComplete({
      exerciseId: exercise.id,
      attempts,
      correct: points > 0,
      hintUsed: hintShown,
      points,
      timeMs: Math.round(finalTime),
    });
  }, [onComplete, exercise.id, attempts, hintShown, finalTime]);

  //Keyboard shortcuts: 1-4 select an option, Enter checks, retries or continues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key === 'Enter') {
        //Enter on a focused footer button or option already triggers it, so the shortcut skips those.
        if (target?.closest('footer') || target?.dataset.option) return;
        e.preventDefault();
        if (status === 'answering') check();
        else if (status === 'wrong') retry();
        else if (status === 'correct') finish();
        return;
      }
      if (answer.type === 'choice' && status === 'answering' && target?.tagName !== 'INPUT') {
        const n = Number(e.key);
        const opt = answer.options[n - 1];
        if (opt && !wrongOptions.includes(opt.id)) setSelected(opt.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, check, retry, finish, answer, wrongOptions]);

  const symbol = answer.type === 'numeric' ? answer.symbol : '';

  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pb-56 pt-6 2xl:max-w-4xl">
        <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
          <span className="rounded-full bg-ink-200 px-3 py-1 text-ink-800">
            Ejercicio {index + 1} de {total}
          </span>
        </div>

        <h1 className="mt-4 text-2xl leading-tight font-black text-ink-950 sm:text-3xl">{exercise.title}</h1>
        <RichText as="p" text={exercise.prompt} className="mt-2 text-lg text-ink-800" />

        {exercise.diagram && (
          <div className="mt-5">
            <CircuitDiagram diagram={exercise.diagram} />
          </div>
        )}

        {hintShown && (
          <aside className="mt-5 animate-rise rounded-3xl border-2 border-gold-400/50 bg-gold-400/10 p-4" aria-live="polite">
            <p className="flex items-center gap-2 font-extrabold text-gold-700">
              <Icon name="bulb" className="size-5" /> Pista
            </p>
            <RichText as="p" text={exercise.hint} className="mt-1 text-ink-900" />
          </aside>
        )}

        <div key={shake} className={`mt-6 ${shake ? 'animate-shake' : ''}`}>
          {answer.type === 'choice' ? (
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Opciones">
              {answer.options.map((o, i) => {
                const isSel = selected === o.id;
                const isWrong = wrongOptions.includes(o.id);
                const isRight = finished && o.id === answer.correct;
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    data-option={o.id}
                    aria-checked={isSel}
                    disabled={status !== 'answering' || isWrong}
                    onClick={() => setSelected(o.id)}
                    className={[
                      'flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition',
                      'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-700',
                      isRight
                        ? 'border-brand-500 bg-brand-500/20 text-brand-900 shadow-[0_4px_0_var(--color-brand-edge)]'
                        : isWrong
                          ? 'border-bad-500/60 bg-bad-100/50 text-bad-700 line-through decoration-2'
                          : isSel
                            ? 'border-brand-600 bg-brand-500/12 text-ink-950 shadow-[0_4px_0_var(--color-brand-edge)]'
                            : 'border-ink-300 bg-ink-50 text-ink-900 shadow-[0_4px_0_var(--color-ink-300)] hover:bg-ink-200',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'grid size-8 shrink-0 place-items-center rounded-lg border-2 text-sm',
                        isSel || isRight ? 'border-brand-600 text-brand-700' : 'border-ink-400 text-ink-600',
                      ].join(' ')}
                    >
                      {i + 1}
                    </span>
                    <RichText text={o.text} />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-ink-300 bg-ink-50 p-4 sm:p-5">
              <label htmlFor={`ans-${exercise.id}`} className="block text-sm font-extrabold uppercase tracking-wider text-ink-600">
                Tu respuesta
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-black text-ink-950">
                  <RichText text={symbol} /> =
                </span>
                <input
                  ref={inputRef}
                  id={`ans-${exercise.id}`}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={value}
                  disabled={status !== 'answering'}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="0.0"
                  className="h-14 w-40 flex-1 rounded-2xl border-2 border-ink-400 bg-ink-100 px-4 text-2xl font-extrabold text-ink-950 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none disabled:opacity-70 sm:max-w-56"
                />
              </div>
              <div className="mt-4">
                <p className="text-sm font-extrabold uppercase tracking-wider text-ink-600" id={`u-${exercise.id}`}>
                  Unidad
                </p>
                <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby={`u-${exercise.id}`}>
                  {units.map((u) => (
                    <button
                      key={u.symbol}
                      type="button"
                      role="radio"
                      aria-checked={unit === u.symbol}
                      disabled={status !== 'answering'}
                      onClick={() => setUnit(u.symbol)}
                      className={[
                        'min-h-11 min-w-16 rounded-xl border-2 px-4 text-lg font-extrabold transition',
                        unit === u.symbol
                          ? 'border-brand-600 bg-brand-500/15 text-brand-800'
                          : 'border-ink-300 text-ink-700 hover:border-ink-500',
                      ].join(' ')}
                    >
                      {u.symbol}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {status === 'answering' && message && (
            <p className="mt-3 font-bold text-bad-700" role="status">
              {message}
            </p>
          )}
        </div>

        {finished && (
          <div ref={procRef} className="mt-6 scroll-mt-24">
            <ProcedurePanel steps={exercise.procedure} result={exercise.result} />
          </div>
        )}
      </main>

      <footer
        className={[
          'fixed inset-x-0 bottom-0 z-20 border-t-2 transition-colors',
          status === 'correct'
            ? 'border-brand-300 bg-brand-100'
            : status === 'wrong' || noLives
              ? 'border-bad-800 bg-bad-100'
              : 'border-ink-200 bg-ink-100',
        ].join(' ')}
        aria-live="assertive"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center 2xl:max-w-4xl">
          <div className="flex flex-1 items-start gap-3">
            {status === 'correct' && (
              <>
                <span className="grid size-12 shrink-0 animate-pop place-items-center rounded-full bg-brand-500 text-brand-ink">
                  <Icon name="check" className="size-7" />
                </span>
                <div>
                  <p className="text-xl font-black text-brand-800">¡Correcto!</p>
                  <p className="font-bold text-brand-900/90">
                    +{pointsFor(attempts, true)} puntos · {attempts === 1 ? 'al primer intento' : `en el intento ${attempts}`} ·{' '}
                    {formatTime(finalTime)}
                  </p>
                </div>
              </>
            )}
            {(status === 'wrong' || (status === 'answering' && noLives)) && (
              <>
                <span className="grid size-12 shrink-0 animate-pop place-items-center rounded-full bg-bad-500 text-white">
                  <Icon name={noLives ? 'bolt' : 'close'} className="size-7" />
                </span>
                <div>
                  <p className="text-xl font-black text-bad-700">{status === 'wrong' ? 'Incorrecto' : 'Sin rayos'}</p>
                  {status === 'wrong' && <p className="font-bold text-ink-900">{message}</p>}
                  <p className="text-sm font-bold text-bad-700">
                    {noLives
                      ? `Te quedaste sin rayos. Recuperas uno en ${formatTime(nextIn)}.`
                      : `−1 rayo · te ${lives === 1 ? 'queda 1' : `quedan ${lives}`}.`}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 sm:shrink-0">
            {status === 'answering' && !noLives && (
              <Button fnClick={check} disabled={!canCheck} full className="sm:w-auto sm:min-w-44">
                Comprobar
              </Button>
            )}
            {status === 'answering' && noLives && (
              <Button style="secondary" fnClick={onExit} full className="sm:w-auto sm:min-w-44">
                Volver al mapa
              </Button>
            )}
            {status === 'wrong' && (
              <>
                {!hintShown && (
                  <Button style="secondary" fnClick={() => setHintShown(true)} full className="sm:w-auto">
                    <span className="flex items-center justify-center gap-2">
                      <Icon name="bulb" className="size-5" /> Ver pista
                    </span>
                  </Button>
                )}
                {noLives ? (
                  <Button style="secondary" fnClick={onExit} full className="sm:w-auto sm:min-w-36">
                    Volver al mapa
                  </Button>
                ) : (
                  <Button style="danger" fnClick={retry} full className="sm:w-auto sm:min-w-36">
                    Reintentar
                  </Button>
                )}
              </>
            )}
            {status === 'correct' && (
              <Button fnClick={finish} full className="sm:w-auto sm:min-w-44">
                Continuar
              </Button>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}