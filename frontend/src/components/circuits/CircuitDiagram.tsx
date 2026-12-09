import { Fragment, type ReactNode } from 'react';
import type { CircuitElement, Diagram, LabelSide, Point } from '../../types/curriculum';

//Vector helpers for placing elements between two points.
type Vec = { x: number; y: number };
const v = (p: Point): Vec => ({ x: p[0], y: p[1] });
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
const pts = (list: Vec[]) => list.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

function frame(from: Point, to: Point) {
  const a = v(from);
  const b = v(to);
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  const n = { x: -u.y, y: u.x };
  const mid = mul(add(a, b), 0.5);
  const horizontal = Math.abs(u.x) >= Math.abs(u.y);
  return { a, b, len, u, n, mid, horizontal };
}

//SVG text that turns V_b and R_{eq} into tspan subscripts.
function svgRich(text: string): ReactNode[] {
  const parts = text.split(/(_\{[^}]+\}|_[A-Za-z0-9]+)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('_')) {
      const inner = part[1] === '{' ? part.slice(2, -1) : part.slice(1);
      return (
        <Fragment key={i}>
          <tspan dy={4} fontSize="0.74em">{inner}</tspan>
          <tspan dy={-4}>{'​'}</tspan>
        </Fragment>
      );
    }
    return <tspan key={i}>{part}</tspan>;
  });
}

type Anchor = 'start' | 'middle' | 'end';

function Labels({
  mid,
  side,
  offset,
  label,
  value,
}: {
  mid: Vec;
  side: LabelSide;
  offset: number;
  label?: string;
  value?: string;
}) {
  const lines = [label, value].filter((s): s is string => Boolean(s));
  if (!lines.length) return null;
  let x = mid.x;
  let anchor: Anchor = 'middle';
  let firstY: number;
  const lh = 19;
  switch (side) {
    case 'top':
      firstY = mid.y - offset - (lines.length - 1) * lh - 3;
      break;
    case 'bottom':
      firstY = mid.y + offset + 14;
      break;
    case 'left':
      x = mid.x - offset - 4;
      anchor = 'end';
      firstY = mid.y + 5 - ((lines.length - 1) * lh) / 2;
      break;
    case 'right':
    default:
      x = mid.x + offset + 4;
      anchor = 'start';
      firstY = mid.y + 5 - ((lines.length - 1) * lh) / 2;
  }
  return (
    <g>
      {label && (
        <text x={x} y={firstY} textAnchor={anchor} className="fill-ink-950 text-[18px] font-bold">
          {svgRich(label)}
        </text>
      )}
      {value && (
        <text
          x={x}
          y={label ? firstY + lh : firstY}
          textAnchor={anchor}
          className="fill-brand-700 text-[16px] font-bold"
        >
          {svgRich(value)}
        </text>
      )}
    </g>
  );
}

const defaultSide = (horizontal: boolean): LabelSide => (horizontal ? 'top' : 'right');

//Element renderers: wire, resistor, sources, ground, node, current arrow, mesh current and label.
function Lead({ from, to }: { from: Vec; to: Vec }) {
  return <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="stroke-ink-700" strokeWidth={2.5} />;
}

function Resistor({ el }: { el: Extract<CircuitElement, { kind: 'resistor' }> }) {
  const f = frame(el.from, el.to);
  const body = Math.min(48, f.len - 16);
  const s = (f.len - body) / 2;
  const start = add(f.a, mul(f.u, s));
  const end = add(f.a, mul(f.u, s + body));
  const zig: Vec[] = [start];
  for (let k = 1; k <= 6; k++) {
    zig.push(add(add(f.a, mul(f.u, s + (body * (k - 0.5)) / 6)), mul(f.n, k % 2 ? 9 : -9)));
  }
  zig.push(end);
  return (
    <g>
      <Lead from={f.a} to={start} />
      <Lead from={end} to={f.b} />
      {el.highlight && (
        <polyline points={pts(zig)} fill="none" className="stroke-brand-500/35" strokeWidth={10} strokeLinejoin="round" />
      )}
      <polyline
        points={pts(zig)}
        fill="none"
        className={el.highlight ? 'stroke-brand-600' : 'stroke-brand-800'}
        strokeWidth={2.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Labels mid={f.mid} side={el.side ?? defaultSide(f.horizontal)} offset={14} label={el.label} value={el.value} />
    </g>
  );
}

function Source({ el }: { el: Extract<CircuitElement, { kind: 'vsource' | 'isource' }> }) {
  const f = frame(el.from, el.to);
  const r = 20;
  const p1 = add(f.mid, mul(f.u, -r));
  const p2 = add(f.mid, mul(f.u, r));
  let inner: ReactNode;
  if (el.kind === 'vsource') {
    const plus = add(f.mid, mul(f.u, 9.5));
    const minus = add(f.mid, mul(f.u, -9.5));
    inner = (
      <g className="stroke-ink-950" strokeWidth={2.2} strokeLinecap="round">
        <line x1={plus.x - 5} y1={plus.y} x2={plus.x + 5} y2={plus.y} />
        <line x1={plus.x} y1={plus.y - 5} x2={plus.x} y2={plus.y + 5} />
        <line x1={minus.x - 5} y1={minus.y} x2={minus.x + 5} y2={minus.y} />
      </g>
    );
  } else {
    const tail = add(f.mid, mul(f.u, -11));
    const head = add(f.mid, mul(f.u, 11));
    const w1 = add(add(head, mul(f.u, -7)), mul(f.n, 5));
    const w2 = add(add(head, mul(f.u, -7)), mul(f.n, -5));
    inner = (
      <g className="stroke-ink-950 fill-ink-950" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <line x1={tail.x} y1={tail.y} x2={head.x} y2={head.y} />
        <polygon points={pts([head, w1, w2])} />
      </g>
    );
  }
  return (
    <g>
      <Lead from={f.a} to={p1} />
      <Lead from={p2} to={f.b} />
      <circle cx={f.mid.x} cy={f.mid.y} r={r} className="fill-ink-50 stroke-brand-800" strokeWidth={2.6} />
      {inner}
      <Labels mid={f.mid} side={el.side ?? defaultSide(f.horizontal)} offset={r + 2} label={el.label} value={el.value} />
    </g>
  );
}

function ArrowEl({ el }: { el: Extract<CircuitElement, { kind: 'arrow' }> }) {
  const f = frame(el.from, el.to);
  const w1 = add(add(f.b, mul(f.u, -10)), mul(f.n, 6));
  const w2 = add(add(f.b, mul(f.u, -10)), mul(f.n, -6));
  const cls = el.highlight ? 'stroke-gold-400 fill-gold-400' : 'stroke-ink-800 fill-ink-800';
  return (
    <g>
      <g className={cls} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
        <line x1={f.a.x} y1={f.a.y} x2={add(f.b, mul(f.u, -6)).x} y2={add(f.b, mul(f.u, -6)).y} />
        <polygon points={pts([f.b, w1, w2])} />
      </g>
      <Labels mid={f.mid} side={el.side ?? defaultSide(f.horizontal)} offset={6} value={el.label} />
    </g>
  );
}

function Mesh({ el }: { el: Extract<CircuitElement, { kind: 'mesh' }> }) {
  const [cx, cy] = el.at;
  const r = 22;
  //300-degree arc that starts at the top; clockwise unless ccw is set.
  const startA = -Math.PI / 2 + 0.5;
  const endA = startA + (5 * Math.PI) / 3;
  const P = (a: number) => ({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  const s = P(startA);
  const e = P(endA);
  const dir = el.ccw ? -1 : 1;
  const sx = el.ccw ? e : s;
  const ex = el.ccw ? s : e;
  const tipA = el.ccw ? startA : endA;
  const tangent = { x: -Math.sin(tipA) * dir, y: Math.cos(tipA) * dir };
  const normal = { x: Math.cos(tipA), y: Math.sin(tipA) };
  const tip = add(ex, mul(tangent, 4));
  const w1 = add(add(ex, mul(tangent, -6)), mul(normal, 6));
  const w2 = add(add(ex, mul(tangent, -6)), mul(normal, -6));
  return (
    <g className="stroke-gold-400" strokeWidth={2.2} fill="none" strokeLinecap="round">
      <path d={`M ${sx.x} ${sx.y} A ${r} ${r} 0 1 ${el.ccw ? 0 : 1} ${ex.x} ${ex.y}`} />
      <polygon points={pts([tip, w1, w2])} className="fill-gold-400" strokeLinejoin="round" />
      <text x={cx} y={cy + 6} textAnchor="middle" className="fill-gold-700 stroke-none text-[16px] font-extrabold">
        {svgRich(el.label)}
      </text>
    </g>
  );
}

function Element({ el }: { el: CircuitElement }) {
  switch (el.kind) {
    case 'wire':
      return (
        <polyline
          points={pts(el.points.map(v))}
          fill="none"
          className="stroke-ink-700"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      );
    case 'resistor':
      return <Resistor el={el} />;
    case 'vsource':
    case 'isource':
      return <Source el={el} />;
    case 'node': {
      const [x, y] = el.at;
      return (
        <g>
          {el.open ? (
            <circle cx={x} cy={y} r={5.5} className="fill-ink-50 stroke-ink-900" strokeWidth={2.4} />
          ) : (
            <circle cx={x} cy={y} r={4.5} className="fill-ink-900" />
          )}
          {el.label && <Labels mid={{ x, y }} side={el.side ?? 'top'} offset={8} label={el.label} />}
        </g>
      );
    }
    case 'ground': {
      const [x, y] = el.at;
      return (
        <g className="stroke-ink-700" strokeWidth={2.5} strokeLinecap="round">
          <line x1={x} y1={y} x2={x} y2={y + 12} />
          <line x1={x - 13} y1={y + 12} x2={x + 13} y2={y + 12} />
          <line x1={x - 8} y1={y + 18} x2={x + 8} y2={y + 18} />
          <line x1={x - 3} y1={y + 24} x2={x + 3} y2={y + 24} />
        </g>
      );
    }
    case 'arrow':
      return <ArrowEl el={el} />;
    case 'mesh':
      return <Mesh el={el} />;
    case 'text':
      return (
        <text
          x={el.at[0]}
          y={el.at[1]}
          textAnchor={el.anchor ?? 'middle'}
          className={`${el.muted ? 'fill-ink-600' : 'fill-ink-950'} text-[18px] font-bold`}
        >
          {svgRich(el.text)}
        </text>
      );
  }
}

//Public component: renders a Diagram from curriculum.ts as an SVG.
//Padding around the drawing so labels near the border are never clipped.
const PAD_X = 36;
const PAD_Y = 10;

//Paint order: wires, then components, then junction dots, then arrows, mesh currents and labels on top.
const LAYER: Record<CircuitElement['kind'], number> = {
  wire: 0,
  resistor: 1,
  vsource: 1,
  isource: 1,
  ground: 1,
  node: 2,
  arrow: 3,
  mesh: 3,
  text: 3,
};

export default function CircuitDiagram({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="rounded-3xl border-2 border-ink-300 bg-ink-50 px-1 py-2 sm:p-4">
      <svg
        viewBox={`${-PAD_X} ${-PAD_Y} ${diagram.width + 2 * PAD_X} ${diagram.height + 2 * PAD_Y}`}
        className="mx-auto block h-auto w-full"
        style={{ maxWidth: (diagram.width + 2 * PAD_X) * 1.2, maxHeight: 360 }}
        role="img"
        aria-label="Diagrama del circuito"
      >
        {[...diagram.elements]
          .sort((a, b) => LAYER[a.kind] - LAYER[b.kind])
          .map((el, i) => (
            <Element key={i} el={el} />
          ))}
      </svg>
      {diagram.caption && <figcaption className="mt-2 text-center text-sm text-ink-600">{diagram.caption}</figcaption>}
    </figure>
  );
}
