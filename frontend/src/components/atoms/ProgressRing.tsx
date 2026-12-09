type ProgressRingProps = {
  //Completed fraction, from 0 to 1.
  value: number;
  size: number;
  stroke?: number;
  trackClass?: string;
  barClass?: string;
};

//Progress ring drawn around each level node on the map.
export default function ProgressRing({
  value,
  size,
  stroke = 8,
  trackClass = 'stroke-ink-300',
  barClass = 'stroke-brand-500',
}: ProgressRingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={trackClass} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={stroke}
        strokeLinecap="round"
        opacity={v === 0 ? 0 : 1}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - v)}
        className={`${barClass} transition-[stroke-dashoffset] duration-700 ease-out`}
      />
    </svg>
  );
}
