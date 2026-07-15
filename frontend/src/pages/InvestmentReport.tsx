import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Download, FileJson, FileSpreadsheet, FileText } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { exportReport, downloadBlob, getApiErrorMessage } from "@/lib/api";
import { formatCurrency, formatPercent, verdictColorClass } from "@/lib/utils";

export function InvestmentReport() {
  const { result } = useAnalysisStore();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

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

  async function handleExport(format: "json" | "csv" | "pdf") {
    setExporting(format);
    setExportError(null);
    try {
      const blob = await exportReport(result!, format);
      downloadBlob(blob, `investment_report_${result!.company_name.replace(/\s+/g, "_")}.${format}`);
    } catch (err) {
      setExportError(getApiErrorMessage(err));
    } finally {
      setExporting(null);
    }
  }

  const { financial_metrics: fm, risk_analysis: ra, monte_carlo: mc, investment_decision: idec, scenario_analysis, sensitivity_analysis } = result;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Investment Report</h1>
          <p className="text-sm text-text-secondary mt-0.5">{result.company_name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => handleExport("pdf")} disabled={exporting !== null}>
            <FileText size={14} /> {exporting === "pdf" ? "Generating..." : "PDF"}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => handleExport("csv")} disabled={exporting !== null}>
            <FileSpreadsheet size={14} /> {exporting === "csv" ? "Generating..." : "CSV"}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => handleExport("json")} disabled={exporting !== null}>
            <FileJson size={14} /> {exporting === "json" ? "Generating..." : "JSON"}
          </Button>
        </div>
      </div>

      {exportError && <p className="text-xs text-danger">{exportError}</p>}

      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <span className={`text-xl font-data font-semibold ${verdictColorClass(idec.verdict)}`}>{idec.verdict}</span>
            <Badge tone={idec.verdict === "ATTRACTIVE" ? "success" : idec.verdict === "RISKY" ? "danger" : "warning"}>
              Risk {ra.risk_score.toFixed(1)}/100
            </Badge>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{idec.explanation}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Risk Assessment</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {Object.entries(ra.breakdown).map(([key, score]) => (
            <div key={key}>
              <div className="label-eyebrow">{key.replace(/_/g, " ")}</div>
              <div className="font-data text-lg text-text-primary mt-1">{score.toFixed(0)}</div>
              <div className="text-2xs text-text-tertiary mt-0.5">{ra.explanation[key]}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monte Carlo Findings</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary leading-relaxed">
          {mc.total_simulations.toLocaleString()} simulations were run across the {result.inputs.forecast_years}-year
          horizon. Mean final-year profit came in at {formatCurrency(mc.mean_profit, { compact: true })}, with a
          median of {formatCurrency(mc.median_profit, { compact: true })} and a standard deviation of{" "}
          {formatCurrency(mc.std_profit, { compact: true })}. The simulated probability of a loss-making outcome is{" "}
          {formatPercent(mc.prob_loss)}.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scenario Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {scenario_analysis.map((s) => (
            <div key={s.scenario} className="flex justify-between font-data">
              <span className="text-text-secondary font-sans">{s.scenario}</span>
              <span className={s.profit >= 0 ? "text-success" : "text-danger"}>
                {formatCurrency(s.profit, { compact: true })} profit
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sensitivity Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-sm">
          {[...sensitivity_analysis].sort((a, b) => a.impact_rank - b.impact_rank).map((s) => (
            <div key={s.variable} className="flex justify-between font-data">
              <span className="text-text-secondary font-sans">#{s.impact_rank} {s.variable}</span>
              <span className="text-text-primary">${s.range.toFixed(2)}M range</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Investment Recommendation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-lg font-data font-semibold ${verdictColorClass(idec.verdict)}`}>{idec.verdict}</div>
          <p className="text-sm text-text-secondary mt-2">{idec.explanation}</p>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 text-2xs text-text-tertiary pt-2">
        <Download size={12} /> Exports are generated server-side from this exact analysis run.
      </div>
    </div>
  );
}
