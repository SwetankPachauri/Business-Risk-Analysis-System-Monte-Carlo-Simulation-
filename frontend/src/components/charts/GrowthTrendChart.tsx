import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { RevenueProfitPoint } from "@/lib/types";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: RevenueProfitPoint[];
}

export function GrowthTrendChart({ data }: Props) {
  const growth = data.map((d, i) => {
    const prevRevenue = i === 0 ? null : data[i - 1].revenue;
    const yoy = prevRevenue ? (d.revenue - prevRevenue) / prevRevenue : 0;
    return { year: d.year, yoy_growth: yoy };
  });

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={growth} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#1F1F1F" vertical={false} />
        <XAxis
          dataKey="year"
          tickFormatter={(y) => `YR ${y}`}
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
          axisLine={{ stroke: "#1F1F1F" }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
          axisLine={false}
          tickLine={false}
          width={50}
        />
        <Tooltip
          content={
            <ChartTooltip
              rows={[{ key: "yoy_growth", label: "YoY Growth", color: "#00E5FF", formatter: (v) => `${(v * 100).toFixed(1)}%` }]}
              titleFormatter={(l) => `Year ${l}`}
            />
          }
        />
        <ReferenceLine y={0} stroke="#333" />
        <Line type="monotone" dataKey="yoy_growth" name="YoY Growth" stroke="#00E5FF" strokeWidth={2} dot={{ r: 3, fill: "#00E5FF" }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
