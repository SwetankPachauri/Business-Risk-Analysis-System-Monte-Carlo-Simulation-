import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from "recharts";
import { TornadoRow } from "@/lib/types";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: TornadoRow[];
}

/**
 * Horizontal "influence ranking" view -- bars sized by total impact range,
 * sorted by Impact Rank (already computed by the engine's SensitivityAnalyzer).
 */
export function SensitivityChart({ data }: Props) {
  const sorted = [...data].sort((a, b) => a.impact_rank - b.impact_rank);

  return (
    <ResponsiveContainer width="100%" height={Math.max(220, sorted.length * 70)}>
      <BarChart data={sorted} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
        <CartesianGrid stroke="#1F1F1F" horizontal={false} />
        <XAxis
          type="number"
          tickFormatter={(v) => `$${v.toFixed(0)}M`}
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
          axisLine={{ stroke: "#1F1F1F" }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="variable"
          stroke="#5C5C5C"
          tick={{ fontSize: 12, fontFamily: "IBM Plex Sans" }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip
          content={
            <ChartTooltip
              rows={[{ key: "range", label: "Impact Range", color: "#FFD60A", formatter: (v) => `$${v.toFixed(2)}M` }]}
            />
          }
        />
        <ReferenceLine x={0} stroke="#333" />
        <Bar dataKey="range" radius={[0, 2, 2, 0]} maxBarSize={28}>
          {sorted.map((d, i) => (
            <Cell key={i} fill={i === 0 ? "#FFD60A" : i === 1 ? "#00E5FF" : "#5C5C5C"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
