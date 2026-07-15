import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { HistogramBin } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface Props {
  bins: HistogramBin[];
  mean: number;
  p5: number;
  p95: number;
}

export function MonteCarloHistogram({ bins, mean, p5, p95 }: Props) {
  if (!bins || bins.length === 0) {
    return (
      <div className="text-center py-4 text-text-secondary">
        No Monte Carlo data available.
      </div>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={360}>
      <ComposedChart data={bins} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#1F1F1F" vertical={false} />
        <XAxis
          dataKey="bin_mid"
          tickFormatter={(v) => formatCurrency(v, { compact: true })}
          stroke="#5C5C5C"
          tick={{ fontSize: 10, fontFamily: "IBM Plex Mono" }}
          axisLine={{ stroke: "#1F1F1F" }}
          tickLine={false}
          type="number"
          domain={["dataMin", "dataMax"]}
        />
        <YAxis
          yAxisId="count"
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
          axisLine={false}
          tickLine={false}
          width={36}
          tickFormatter={(v) => v.toFixed(0)}
        />
        <YAxis yAxisId="density" orientation="right" hide />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload as HistogramBin;
            return (
              <div className="bg-surface-raised border border-border rounded px-3 py-2 text-xs font-data">
                <div className="text-text-secondary mb-1">
                  {formatCurrency(d.bin_start, { compact: true })} – {formatCurrency(d.bin_end, { compact: true })}
                </div>
                <div className="text-mc-violet">Count: {d.count} simulations</div>
              </div>
            );
          }}
        />
        <ReferenceLine yAxisId="count" x={mean} stroke="#00E5FF" strokeDasharray="4 3" ifOverflow="extendDomain" label={{ value: "MEAN", position: "top", fill: "#00E5FF", fontSize: 9 }} />
        <ReferenceLine yAxisId="count" x={p5} stroke="#FF4D4F" strokeDasharray="4 3" ifOverflow="extendDomain" label={{ value: "P5", position: "top", fill: "#FF4D4F", fontSize: 9 }} />
        <ReferenceLine yAxisId="count" x={p95} stroke="#00FF88" strokeDasharray="4 3" ifOverflow="extendDomain" label={{ value: "P95", position: "top", fill: "#00FF88", fontSize: 9 }} />
        <Bar yAxisId="count" dataKey="count" name="Frequency" fill="#BF5AF2" fillOpacity={0.7} radius={[1, 1, 0, 0]} />
        <Line
          yAxisId="density"
          type="monotone"
          dataKey="kde"
          name="Density curve"
          stroke="#FFD60A"
          strokeWidth={2}
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
