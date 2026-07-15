import { ConfidenceInterval } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface Props {
  data: ConfidenceInterval;
}

/**
 * Renders the 90% confidence band (P5-P95) as a horizontal range bar with
 * markers for min, mean, median, and max -- the terminal convention for
 * showing a distribution's spread without a full chart axis.
 */
export function ConfidenceIntervalChart({ data }: Props) {
  const { min, max, p5, p95, mean, median } = data;
  const span = max - min || 1;
  const pct = (v: number) => ((v - min) / span) * 100;

  const markers = [
    { value: min, label: "MIN", color: "#5C5C5C" },
    { value: mean, label: "MEAN", color: "#00E5FF" },
    { value: median, label: "MEDIAN", color: "#FFD60A" },
    { value: max, label: "MAX", color: "#5C5C5C" },
  ];

  return (
    <div className="py-6 px-2">
      <div className="relative h-2 rounded-full bg-surface-raised">
        <div
          className="absolute h-2 rounded-full bg-mc-violet/40"
          style={{ left: `${pct(p5)}%`, width: `${pct(p95) - pct(p5)}%` }}
        />
        {markers.map((m) => (
          <div
            key={m.label}
            className="absolute top-1/2 -translate-y-1/2 w-[2px] h-5"
            style={{ left: `${pct(m.value)}%`, backgroundColor: m.color }}
          />
        ))}
      </div>

      <div className="relative mt-3 h-10">
        {markers.map((m) => (
          <div
            key={m.label}
            className="absolute -translate-x-1/2 flex flex-col items-center"
            style={{ left: `${pct(m.value)}%` }}
          >
            <span className="text-2xs" style={{ color: m.color }}>
              {m.label}
            </span>
            <span className="font-data text-xs text-text-primary mt-0.5 whitespace-nowrap">
              {formatCurrency(m.value, { compact: true })}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-8 text-2xs text-text-tertiary">
        <span>
          P5: <span className="text-danger font-data">{formatCurrency(p5, { compact: true })}</span>
        </span>
        <span className="text-text-secondary">90% CONFIDENCE INTERVAL</span>
        <span>
          P95: <span className="text-success font-data">{formatCurrency(p95, { compact: true })}</span>
        </span>
      </div>
    </div>
  );
}
