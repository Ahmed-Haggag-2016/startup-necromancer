import type { TurnResult } from "@/lib/game/types";

const W = 600;
const H = 220;
const PAD = { l: 52, r: 12, t: 12, b: 28 };

interface Series {
  readonly name: string;
  readonly color: string;
  readonly values: readonly number[];
}

export function RunChart({ history }: { readonly history: readonly TurnResult[] }) {
  const series: readonly Series[] = [
    { name: "Soul Income", color: "#10B981", values: history.map((t) => t.metrics.revenue) },
    { name: "Cash", color: "#F59E0B", values: history.map((t) => t.venture.cash) },
    { name: "Life Drain", color: "#EF4444", values: history.map((t) => t.metrics.lifeDrain) },
  ];
  const all = series.flatMap((s) => s.values);
  const min = Math.min(0, ...all);
  const max = Math.max(1, ...all);
  const n = Math.max(1, history.length - 1);
  const x = (i: number): number => PAD.l + (i / n) * (W - PAD.l - PAD.r);
  const y = (v: number): number => PAD.t + (1 - (v - min) / (max - min)) * (H - PAD.t - PAD.b);
  const zero = y(0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded border border-stone-700 bg-black" role="img" aria-label="Soul Income, cash and Life Drain by month">
        <line x1={PAD.l} x2={W - PAD.r} y1={zero} y2={zero} stroke="#57534e" strokeDasharray="4 4" />
        <text x={4} y={y(max) + 10} fill="#a8a29e" fontSize="10">${Math.round(max / 1000)}k</text>
        <text x={4} y={zero - 2} fill="#a8a29e" fontSize="10">$0</text>
        {history.map((t, i) => (
          <text key={t.month} x={x(i)} y={H - 8} fill="#a8a29e" fontSize="10" textAnchor="middle">{t.month}</text>
        ))}
        {series.map((s) => (
          <g key={s.name}>
            <polyline
              fill="none"
              stroke={s.color}
              strokeWidth="2.5"
              strokeLinejoin="round"
              points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
              style={{ filter: `drop-shadow(0 0 3px ${s.color})` }}
            />
            {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill={s.color} />)}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 flex gap-4 text-xs">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1 text-stone-300"><span className="inline-block h-2 w-4 rounded" style={{ backgroundColor: s.color }} />{s.name}</span>
        ))}
      </figcaption>
    </figure>
  );
}
