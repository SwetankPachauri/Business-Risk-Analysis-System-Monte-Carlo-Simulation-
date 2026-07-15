import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { RevenueProfitPoint } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: RevenueProfitPoint[];
}

export function RevenueForecastChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#00E5FF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF4D4F" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#FF4D4F" stopOpacity={0} />
          </linearGradient>
        </defs>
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
              rows={[
                { key: "revenue", label: "Revenue", color: "#00E5FF" },
                { key: "cost", label: "Cost", color: "#FF4D4F" },
              ]}
              titleFormatter={(l) => `Year ${l}`}
            />
          }
        />
        <Legend
          wrapperStyle={{ fontSize: 11, fontFamily: "IBM Plex Sans", color: "#8C8C8C" }}
          iconType="circle"
          iconSize={8}
        />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#00E5FF" strokeWidth={2} fill="url(#revGradient)" />
        <Area type="monotone" dataKey="cost" name="Cost" stroke="#FF4D4F" strokeWidth={1.5} fill="url(#costGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
