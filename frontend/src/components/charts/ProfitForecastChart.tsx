import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";
import { RevenueProfitPoint } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: RevenueProfitPoint[];
}

export function ProfitForecastChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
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
              rows={[{ key: "profit", label: "Profit", color: "#00FF88" }]}
              titleFormatter={(l) => `Year ${l}`}
            />
          }
        />
        <ReferenceLine y={0} stroke="#333" />
        <Bar dataKey="profit" name="Profit" radius={[2, 2, 0, 0]} maxBarSize={48}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.profit >= 0 ? "#00FF88" : "#FF4D4F"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
