import { TooltipProps } from "recharts";
import { formatCurrency } from "@/lib/utils";

interface RowConfig {
  key: string;
  label: string;
  color: string;
  formatter?: (v: number) => string;
}

interface ChartTooltipProps extends TooltipProps<number, string> {
  rows?: RowConfig[];
  titleFormatter?: (label: string | number) => string;
}

export function ChartTooltip({ active, payload, label, rows, titleFormatter }: ChartTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-surface-raised border border-border rounded px-3 py-2.5 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.6)] min-w-[160px]">
      <div className="text-2xs text-text-tertiary mb-1.5 font-sans uppercase tracking-wide">
        {titleFormatter ? titleFormatter(label as string | number) : label}
      </div>
      <div className="space-y-1">
        {payload.map((entry, i) => {
          const config = rows?.find((r) => r.key === entry.dataKey);
          const color = config?.color ?? entry.color ?? "#fff";
          const fmt = config?.formatter ?? ((v: number) => formatCurrency(v, { compact: true }));
          return (
            <div key={i} className="flex items-center justify-between gap-4 text-xs font-data">
              <span className="flex items-center gap-1.5 text-text-secondary">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                {config?.label ?? entry.name}
              </span>
              <span className="text-text-primary font-medium">{fmt(entry.value as number)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
