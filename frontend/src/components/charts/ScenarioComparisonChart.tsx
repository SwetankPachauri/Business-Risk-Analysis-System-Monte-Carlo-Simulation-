import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ScenarioRow } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { SCENARIO_COLORS } from "@/lib/utils";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: ScenarioRow[];
}

export function ScenarioComparisonChart({ data }: Props) {
  const metrics = ["Revenue", "Cost", "Profit"] as const;
  const chartData = metrics.map((metric) => {
    const row: Record<string, string | number> = { metric };
    data.forEach((s) => {
      row[s.scenario] = metric === "Revenue" ? s.revenue : metric === "Cost" ? s.cost : s.profit;
    });
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={340}>
      <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#1F1F1F" vertical={false} />
        <XAxis
          dataKey="metric"
          stroke="#5C5C5C"
          tick={{ fontSize: 11, fontFamily: "IBM Plex Sans" }}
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
              rows={data.map((s) => ({ key: s.scenario, label: s.scenario, color: SCENARIO_COLORS[s.scenario] }))}
            />
          }
        />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "IBM Plex Sans", color: "#8C8C8C" }} iconType="circle" iconSize={8} />
        {data.map((s) => (
          <Bar key={s.scenario} dataKey={s.scenario} fill={SCENARIO_COLORS[s.scenario]} radius={[2, 2, 0, 0]} maxBarSize={36} fillOpacity={0.85} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
