import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { PercentilePoint } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: PercentilePoint[];
}

export function PercentileBreakdownChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#1F1F1F" vertical={false} />
        <XAxis
          dataKey="percentile"
          tickFormatter={(p) => `P${p}`}
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
          axisLine={{ stroke: "#1F1F1F" }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v) => formatCurrency(v, { compact: true })}
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
          axisLine={false}
          tickLine={false}
          width={64}
        />
        <Tooltip
          content={
            <ChartTooltip
              rows={[{ key: "value", label: "Profit", color: "#BF5AF2" }]}
              titleFormatter={(l) => `${l}th Percentile`}
            />
          }
        />
        <Bar dataKey="value" radius={[2, 2, 0, 0]} maxBarSize={56}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.percentile === 50 ? "#FFD60A" : "#BF5AF2"} fillOpacity={d.percentile === 50 ? 1 : 0.6} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
