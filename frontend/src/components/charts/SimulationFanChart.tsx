import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from "recharts";
import { FanBand } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface Props {
  bands: FanBand[];
}

export function SimulationFanChart({ bands }: Props) {
  return (
    <ResponsiveContainer width="100%" height={380}>
      <ComposedChart data={bands} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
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
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload as FanBand;
            return (
              <div className="bg-surface-raised border border-border rounded px-3 py-2.5 text-xs font-data space-y-1">
                <div className="text-2xs text-text-tertiary mb-1 uppercase">Year {label}</div>
                <div className="text-success">P95: {formatCurrency(d.p95, { compact: true })}</div>
                <div className="text-text-primary">P75: {formatCurrency(d.p75, { compact: true })}</div>
                <div className="text-mc-amber">Median: {formatCurrency(d.median, { compact: true })}</div>
                <div className="text-text-primary">P25: {formatCurrency(d.p25, { compact: true })}</div>
                <div className="text-danger">P5: {formatCurrency(d.p5, { compact: true })}</div>
              </div>
            );
          }}
        />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "IBM Plex Sans", color: "#8C8C8C" }} iconType="plainline" />
        <ReferenceLine y={0} stroke="#FF4D4F" strokeDasharray="3 3" label={{ value: "BREAK-EVEN", position: "insideRight", fill: "#FF4D4F", fontSize: 9 }} />

        {/* P5-P95 band (outer), rendered as stacked areas to create a band fill */}
        <Area type="monotone" dataKey="p5" stackId="band-outer" stroke="none" fill="transparent" name="P5" legendType="none" />
        <Area type="monotone" dataKey={(d: FanBand) => d.p95 - d.p5} stackId="band-outer" stroke="none" fill="#BF5AF2" fillOpacity={0.12} name="P5–P95" />

        {/* P25-P75 band (inner) */}
        <Area type="monotone" dataKey="p25" stackId="band-inner" stroke="none" fill="transparent" legendType="none" />
        <Area type="monotone" dataKey={(d: FanBand) => d.p75 - d.p25} stackId="band-inner" stroke="none" fill="#BF5AF2" fillOpacity={0.28} name="P25–P75" />

        <Line type="monotone" dataKey="median" name="Median Path" stroke="#FFD60A" strokeWidth={2.5} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
