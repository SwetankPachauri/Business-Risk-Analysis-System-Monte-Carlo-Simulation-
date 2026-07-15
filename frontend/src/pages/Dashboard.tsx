import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert, TrendingUp, Percent, Gavel, DollarSign, CalendarClock, ArrowRight } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { RevenueForecastChart } from "@/components/charts/RevenueForecastChart";
import { formatCurrency, formatPercent, riskCategoryTextClass, verdictColorClass } from "@/lib/utils";

export function Dashboard() {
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

  const { financial_metrics, risk_analysis, monte_carlo, investment_decision, inputs } = result;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Executive Dashboard</h1>
          <p className="text-sm text-text-secondary mt-0.5">{result.company_name}</p>
        </div>
        <Badge tone={investment_decision.verdict === "ATTRACTIVE" ? "success" : investment_decision.verdict === "RISKY" ? "danger" : "warning"}>
          {investment_decision.verdict}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          label="Risk Score"
          value={`${risk_analysis.risk_score.toFixed(1)}`}
          sublabel={risk_analysis.risk_category}
          icon={ShieldAlert}
          tone={risk_analysis.risk_category === "LOW RISK" ? "success" : risk_analysis.risk_category === "HIGH RISK" ? "danger" : "warning"}
          delay={0}
        />
        <KpiCard
          label="Expected Profit"
          value={formatCurrency(monte_carlo.mean_profit, { compact: true })}
          sublabel={`Year ${inputs.forecast_years} mean`}
          icon={TrendingUp}
          tone="accent"
          delay={0.05}
        />
        <KpiCard
          label="Probability of Loss"
          value={formatPercent(monte_carlo.prob_loss)}
          sublabel="10,000 simulations"
          icon={Percent}
          tone={monte_carlo.prob_loss > 0.4 ? "danger" : monte_carlo.prob_loss > 0.2 ? "warning" : "success"}
          delay={0.1}
        />
        <KpiCard
          label="Investment Verdict"
          value={investment_decision.verdict}
          sublabel={`Margin ${formatPercent(investment_decision.exp_margin)}`}
          icon={Gavel}
          tone={investment_decision.verdict === "ATTRACTIVE" ? "success" : investment_decision.verdict === "RISKY" ? "danger" : "warning"}
          delay={0.15}
        />
        <KpiCard
          label="Expected Revenue"
          value={formatCurrency(monte_carlo.mean_revenue, { compact: true })}
          sublabel={`Year ${inputs.forecast_years} mean`}
          icon={DollarSign}
          tone="neutral"
          delay={0.2}
        />
        <KpiCard
          label="Forecast Horizon"
          value={`${inputs.forecast_years} YRS`}
          sublabel={`Growth ${formatPercent(inputs.growth_rate)}`}
          icon={CalendarClock}
          tone="neutral"
          delay={0.25}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue &amp; Cost Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueForecastChart data={result.charts.revenue_profit_forecast} />
          </CardContent>
        </Card>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Investment Thesis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className={`text-2xl font-data font-semibold ${verdictColorClass(investment_decision.verdict)}`}>
                {investment_decision.verdict}
              </div>
              <p className="text-sm text-text-secondary leading-relaxed">{investment_decision.explanation}</p>
              <div className="pt-3 border-t border-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Profit Margin</span>
                  <span className="font-data text-text-primary">{formatPercent(financial_metrics.profit_margin)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Debt Ratio</span>
                  <span className="font-data text-text-primary">{formatPercent(financial_metrics.debt_ratio)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Risk Category</span>
                  <span className={`font-data ${riskCategoryTextClass(risk_analysis.risk_category)}`}>
                    {risk_analysis.risk_category}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
