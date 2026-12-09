import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useViewportWidth } from '../../hooks/useViewportWidth';
import type { Unit } from '../../types/curriculum';
import { ringFraction, statusOf, type ProgressMap } from '../../lib/progress';
import LevelNode from '../molecules/LevelNode';

type LearningPathProps = {
  units: Unit[];
  progress: ProgressMap;
  recommendedId: string | null;
  selectedId: string | null;
  onSelect: (levelId: string) => void;
};

//Desktop map geometry. NODE_X is the node center as a fraction of its unit column;
//NODE_Y is the px offset of each node wrapper inside the path row (first and second level).
const PATH_H = 320;
const NODE_X = [0.28, 0.72];
const NODE_Y = [100, 175];
//The 116 px ring is drawn 50 px above NODE_Y, so its center sits NODE_Y + 8.
const CENTER = 8;

//From this viewport width the map lays units side by side; below it, units stack vertically.
const WIDE = 1024;

//Unit header: number and title, plus the description on the desktop map.
function UnitHeader({
  unit,
  highlight,
  showDescription = false,
  className = '',
}: {
  unit: Unit;
  highlight: boolean;
  showDescription?: boolean;
  className?: string;
}) {
  return (
    <header
      className={[
        'flex gap-3 rounded-2xl px-4',
        className,
        showDescription ? 'items-start py-3.5' : 'items-center py-2.5',
        highlight ? 'bg-brand-500 text-brand-ink' : 'bg-menu text-white',
      ].join(' ')}
    >
      <span
        className={[
          'grid size-8 shrink-0 place-items-center rounded-full text-sm font-black',
          highlight ? 'bg-white/25' : 'bg-white/15',
        ].join(' ')}
        aria-hidden="true"
      >
        {unit.number}
      </span>
      <div className="min-w-0">
        <h2 id={`unit-${unit.id}`} className="text-[clamp(1rem,3.8vw,1.25rem)] leading-tight font-black">
          <span className="sr-only">Unidad {unit.number}: </span>
          {unit.title}
        </h2>
        {showDescription && (
          <p className={`mt-1 text-sm font-semibold ${highlight ? 'text-brand-100' : 'text-white/75'}`}>{unit.description}</p>
        )}
      </div>
    </header>
  );
}

export default function LearningPath(props: LearningPathProps) {
  const width = useViewportWidth();
  return width >= WIDE ? <HorizontalPath {...props} /> : <VerticalPath {...props} width={width} />;
}

//Phones and tablets: units stacked vertically, levels zigzag down each one joined by a dotted path.
//Node size and spacing scale with the viewport width.
function VerticalPath({ units, progress, recommendedId, selectedId, onSelect, width }: LearningPathProps & { width: number }) {
  const colW = Math.min(width - 32, 460);
  const size = Math.round(Math.min(128, Math.max(92, colW * 0.3)));
  const step = size + 96; //ring plus the level title and status pill below it
  const top = 52; //room for the floating "Empezar" bubble above the recommended level
  const xs = [0.3, 0.7];
  const recommendedUnit = units.findIndex((u) => u.levels.some((l) => l.id === recommendedId));
  return (
    <section aria-label="Mapa de unidades y niveles" className="mx-auto flex flex-col gap-4 px-4 pb-8" style={{ maxWidth: colW + 32 }}>
      {units.map((unit, ui) => {
        const height = top + unit.levels.length * step - 20;
        const pts = unit.levels.map((_, li) => ({ x: xs[li % 2]! * colW, y: top + li * step + size / 2 }));
        let d = `M ${colW / 2} 0`;
        let prev = { x: colW / 2, y: 0 };
        for (const p of [...pts, { x: colW / 2, y: height }]) {
          const midY = (prev.y + p.y) / 2;
          d += ` C ${prev.x} ${midY}, ${p.x} ${midY}, ${p.x} ${p.y}`;
          prev = p;
        }
        return (
          <article key={unit.id} aria-labelledby={`unit-${unit.id}`}>
            <UnitHeader unit={unit} highlight={ui === recommendedUnit} />
            <div className="relative mx-auto" style={{ width: colW, height }}>
              <svg className="absolute inset-0" width={colW} height={height} aria-hidden="true">
                <path d={d} fill="none" className="stroke-ink-400" strokeWidth={10} strokeLinecap="round" strokeDasharray="2 18" />
              </svg>
              {unit.levels.map((level, li) => {
                const p = progress[level.id];
                return (
                  <div
                    key={level.id}
                    className="absolute -translate-x-1/2"
                    style={{ left: pts[li]!.x, top: pts[li]!.y - size / 2 }}
                  >
                    <LevelNode
                      level={level}
                      size={size}
                      status={statusOf(p)}
                      fraction={ringFraction(p)}
                      bestScore={p?.bestScore ?? null}
                      recommended={level.id === recommendedId}
                      selected={level.id === selectedId}
                      fnClick={() => onSelect(level.id)}
                    />
                  </div>
                );
              })}
            </div>
          </article>
        );
      })}
    </section>
  );
}

//Desktop (>= WIDE): one grid with two rows. Row 1 holds the unit headers, which share
//the tallest header's height; row 2 holds a single SVG path through all six levels,
//so the dotted line stays continuous across unit boundaries at any column width.
function HorizontalPath({ units, progress, recommendedId, selectedId, onSelect }: LearningPathProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [trackW, setTrackW] = useState(0);
  const [active, setActive] = useState(0);

  const headers = () => scroller.current?.querySelectorAll<HTMLElement>('[data-unit]') ?? [];
  const centerOf = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.left + r.width / 2;
  };

  const goTo = useCallback((i: number) => {
    headers()[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, []);

  //When all columns fit, highlight the unit of the recommended level; otherwise the
  //header closest to the carousel's center.
  const recommendedUnit = Math.max(
    0,
    units.findIndex((u) => u.levels.some((l) => l.id === recommendedId)),
  );
  const updateActive = useCallback(() => {
    const root = scroller.current;
    if (!root) return;
    if (root.scrollWidth <= root.clientWidth + 4) {
      setActive(recommendedUnit);
      return;
    }
    const mid = centerOf(root);
    let best = 0;
    let bestDist = Infinity;
    headers().forEach((el, i) => {
      const dist = Math.abs(centerOf(el) - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setActive(best);
  }, [recommendedUnit]);

  //The path is drawn in real pixels, so it needs the track width before the first paint.
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    setTrackW(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => setTrackW(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  //On load, scroll the recommended unit to the center when the columns overflow.
  useEffect(() => {
    const root = scroller.current;
    const el = headers()[recommendedUnit];
    if (root && el && root.scrollWidth > root.clientWidth + 4) {
      root.scrollLeft += centerOf(el) - centerOf(root);
    }
    updateActive();
    window.addEventListener('resize', updateActive);
    return () => window.removeEventListener('resize', updateActive);
  }, [recommendedUnit, updateActive]);

  const colW = trackW / units.length;
  const nodes = units.flatMap((unit, ui) =>
    unit.levels.map((level, li) => ({
      level,
      x: (ui + NODE_X[li % 2]!) * colW,
      y: NODE_Y[li % 2]!,
    })),
  );
  //Horizontal tangents at every node give the S-curves between levels.
  const d = nodes
    .map((n, i) => {
      if (i === 0) return `M ${n.x} ${n.y + CENTER}`;
      const prev = nodes[i - 1]!;
      const half = (n.x - prev.x) / 2;
      return `C ${prev.x + half} ${prev.y + CENTER}, ${n.x - half} ${n.y + CENTER}, ${n.x} ${n.y + CENTER}`;
    })
    .join(' ');

  return (
    <section aria-label="Mapa de unidades y niveles">
      <div
        ref={scroller}
        tabIndex={0}
        onScroll={updateActive}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goTo(Math.min(units.length - 1, active + 1));
          if (e.key === 'ArrowLeft') goTo(Math.max(0, active - 1));
        }}
        className="scroll-x snap-x snap-mandatory overflow-x-auto px-[max(1rem,calc((100vw-80rem)/2+1rem))] pb-6 focus:outline-none"
      >
        <div ref={track} className="mx-auto grid w-max grid-flow-col grid-rows-[auto_auto]">
          {units.map((unit, ui) => (
            <div key={unit.id} data-unit={ui} className="unit-col snap-center px-2" style={{ gridRow: 1, gridColumn: ui + 1 }}>
              <UnitHeader unit={unit} highlight={ui === active} showDescription className="h-full" />
            </div>
          ))}

          <div className="relative mt-2" style={{ gridRow: 2, gridColumn: `1 / span ${units.length}`, height: PATH_H }}>
            {trackW > 0 && (
              <>
                <svg className="absolute inset-0" width={trackW} height={PATH_H} aria-hidden="true">
                  <path d={d} fill="none" className="stroke-ink-400" strokeWidth={10} strokeLinecap="round" strokeDasharray="2 18" />
                </svg>
                {nodes.map(({ level, x, y }) => {
                  const p = progress[level.id];
                  return (
                    <div key={level.id} className="absolute -translate-x-1/2" style={{ left: x, top: y - 50 }}>
                      <LevelNode
                        level={level}
                        status={statusOf(p)}
                        fraction={ringFraction(p)}
                        bestScore={p?.bestScore ?? null}
                        recommended={level.id === recommendedId}
                        selected={level.id === selectedId}
                        fnClick={() => onSelect(level.id)}
                      />
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
