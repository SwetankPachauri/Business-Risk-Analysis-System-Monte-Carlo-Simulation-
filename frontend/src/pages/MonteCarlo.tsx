import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MonteCarloHistogram } from "@/components/charts/MonteCarloHistogram";
import { PercentileBreakdownChart } from "@/components/charts/PercentileBreakdownChart";
import { ConfidenceIntervalChart } from "@/components/charts/ConfidenceIntervalChart";
import { SimulationFanChart } from "@/components/charts/SimulationFanChart";
import { formatCurrency, formatPercent } from "@/lib/utils";

export function MonteCarlo() {
  const { result } = useAnalysisStore();
  const navigate = useNavigate();

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-text-secondary text-sm">No analysis has been run yet.</p>
        <Button onClick={() => navigate("/input")}>
          Run an analysis <ArrowRight size={14} />
        </Button>
      </div>
    );
  }

  const mc = result.monte_carlo;

  const stats = [
    { label: "Total Simulations", value: mc.total_simulations.toLocaleString() },
    { label: "Mean Profit", value: formatCurrency(mc.mean_profit, { compact: true }) },
    { label: "Median Profit", value: formatCurrency(mc.median_profit, { compact: true }) },
    { label: "Std Deviation", value: formatCurrency(mc.std_profit, { compact: true }) },
    { label: "Probability of Loss", value: formatPercent(mc.prob_loss) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Monte Carlo Analysis</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            {result.company_name} &middot; Final-year profit distribution over {result.inputs.forecast_years} years
          </p>
        </div>
        <span className="text-2xs text-mc-violet font-data border border-mc-violet/30 bg-mc-violet/10 rounded px-2.5 py-1">
          10,000 PATHS &middot; SEED 42
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="py-4">
              <div className="label-eyebrow">{s.label}</div>
              <div className="font-data text-xl font-semibold text-text-primary mt-1.5">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profit Distribution &amp; Density Curve</CardTitle>
        </CardHeader>
        <CardContent>
          <MonteCarloHistogram
            bins={result.charts.mc_histogram}
            mean={mc.mean_profit}
            p5={mc.p5_profit}
            p95={mc.p95_profit}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>90% Confidence Interval</CardTitle>
          </CardHeader>
          <CardContent>
            <ConfidenceIntervalChart data={result.charts.mc_confidence_interval} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Percentile Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <PercentileBreakdownChart data={result.charts.mc_percentile_breakdown} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Simulation Fan Chart &mdash; 10,000 Monte Carlo Paths</CardTitle>
        </CardHeader>
        <CardContent>
          <SimulationFanChart bands={result.charts.mc_fan_chart.bands} />
        </CardContent>
      </Card>
    </div>
  );
}
