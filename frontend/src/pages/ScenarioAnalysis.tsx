import { useNavigate } from "react-router-dom";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, Thead, Tr, Th, Td } from "@/components/ui/Table";
import { ScenarioComparisonChart } from "@/components/charts/ScenarioComparisonChart";
import { formatCurrency, SCENARIO_COLORS } from "@/lib/utils";

export function ScenarioAnalysis() {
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

  const scenarios = result.scenario_analysis;
  const base = scenarios.find((s) => s.scenario === "Base Case");
  const maxAbsProfit = Math.max(...scenarios.map((s) => Math.abs(s.profit)));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Scenario Analysis</h1>
        <p className="text-sm text-text-secondary mt-0.5">
          {result.company_name} &middot; Final-year (Year {result.inputs.forecast_years}) projections
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bull / Base / Bear Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ScenarioComparisonChart data={scenarios} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Comparison Table</CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-0">
          <Table>
            <Thead>
              <Tr>
                <Th>Scenario</Th>
                <Th>Revenue</Th>
                <Th>Cost</Th>
                <Th>Profit</Th>
                <Th>Margin</Th>
              </Tr>
            </Thead>
            <tbody>
              {scenarios.map((s) => (
                <Tr key={s.scenario}>
                  <Td>
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: SCENARIO_COLORS[s.scenario] }} />
                      {s.scenario}
                    </span>
                  </Td>
                  <Td>{formatCurrency(s.revenue, { compact: true })}</Td>
                  <Td>{formatCurrency(s.cost, { compact: true })}</Td>
                  <Td className={s.profit >= 0 ? "text-success" : "text-danger"}>
                    {formatCurrency(s.profit, { compact: true })}
                  </Td>
                  <Td>{((s.profit / s.revenue) * 100).toFixed(1)}%</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Waterfall Summary &mdash; Profit Spread vs. Base Case</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {scenarios.map((s) => {
            const delta = base ? s.profit - base.profit : 0;
            const widthPct = (Math.abs(s.profit) / maxAbsProfit) * 100;
            return (
              <div key={s.scenario} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-sans text-text-secondary flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: SCENARIO_COLORS[s.scenario] }} />
                    {s.scenario}
                  </span>
                  <span className="font-data text-text-primary">{formatCurrency(s.profit, { compact: true })}</span>
                </div>
                <div className="h-6 bg-surface-raised rounded-sm overflow-hidden">
                  <div
                    className="h-full rounded-sm transition-all"
                    style={{ width: `${widthPct}%`, backgroundColor: SCENARIO_COLORS[s.scenario], opacity: 0.85 }}
                  />
                </div>
                {s.scenario !== "Base Case" && (
                  <div className="flex items-center gap-1 text-2xs text-text-tertiary">
                    {delta >= 0 ? <TrendingUp size={11} className="text-success" /> : <TrendingDown size={11} className="text-danger" />}
                    {delta >= 0 ? "+" : ""}
                    {formatCurrency(delta, { compact: true })} vs. Base Case
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
