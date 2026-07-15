import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { TornadoRow } from "@/lib/types";
import { ChartTooltip } from "./ChartTooltip";

interface Props {
  data: TornadoRow[];
}

/**
 * Symmetric tornado chart: bars extend left for the -30% perturbation
 * delta and right for the +30% delta, sorted so the widest (most
 * influential) variable sits at the top -- the classic OAT-sensitivity
 * convention.
 */
export function TornadoChart({ data }: Props) {
  const sorted = [...data].sort((a, b) => a.impact_rank - b.impact_rank);

  return (
    <ResponsiveContainer width="100%" height={Math.max(220, sorted.length * 70)}>
      <BarChart data={sorted} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }} barCategoryGap={28}>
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
              rows={[
                { key: "negative_delta", label: "-30% Impact", color: "#FF4D4F", formatter: (v) => `$${v.toFixed(2)}M` },
                { key: "positive_delta", label: "+30% Impact", color: "#00FF88", formatter: (v) => `$${v.toFixed(2)}M` },
              ]}
            />
          }
        />
        <ReferenceLine x={0} stroke="#444" />
        <Bar dataKey="negative_delta" name="-30%" fill="#FF4D4F" fillOpacity={0.85} radius={[2, 0, 0, 2]} maxBarSize={26} />
        <Bar dataKey="positive_delta" name="+30%" fill="#00FF88" fillOpacity={0.85} radius={[0, 2, 2, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}
