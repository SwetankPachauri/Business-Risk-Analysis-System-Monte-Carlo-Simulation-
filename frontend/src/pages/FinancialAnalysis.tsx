import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { RevenueForecastChart } from "@/components/charts/RevenueForecastChart";
import { ProfitForecastChart } from "@/components/charts/ProfitForecastChart";
import { GrowthTrendChart } from "@/components/charts/GrowthTrendChart";
import { formatCurrency, formatPercent, formatMultiple } from "@/lib/utils";

export function FinancialAnalysis() {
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

  const fm = result.financial_metrics;

  const metrics = [
    { label: "Revenue", value: formatCurrency(result.inputs.revenue, { compact: true }) },
    { label: "Profit", value: formatCurrency(fm.profit, { compact: true }) },
    { label: "Profit Margin", value: formatPercent(fm.profit_margin) },
    { label: "Debt Ratio", value: formatPercent(fm.debt_ratio) },
    { label: "Cash Coverage", value: formatMultiple(fm.cash_coverage_ratio) },
    { label: "Asset Utilization", value: formatMultiple(fm.asset_utilization) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Financial Analysis</h1>
        <p className="text-sm text-text-secondary mt-0.5">{result.company_name}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="py-4">
              <div className="label-eyebrow">{m.label}</div>
              <div className="font-data text-xl font-semibold text-text-primary mt-1.5">{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Forecast</CardTitle>
        </CardHeader>
        <CardContent>
          <RevenueForecastChart data={result.charts.revenue_profit_forecast} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Profit Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfitForecastChart data={result.charts.revenue_profit_forecast} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Growth Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <GrowthTrendChart data={result.charts.revenue_profit_forecast} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
