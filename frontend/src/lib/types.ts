export interface BusinessInputForm {
  company_name: string;
  revenue: number;
  cost: number;
  debt: number;
  assets: number;
  cash: number;
  growth_rate: number;
  inflation_rate: number;
  industry_risk_factor: number;
  forecast_years: number;
}

export interface FinancialMetrics {
  profit: number;
  profit_margin: number;
  debt_ratio: number;
  asset_utilization: number;
  cash_coverage_ratio: number;
}

export interface RiskAnalysis {
  risk_score: number;
  risk_category: "LOW RISK" | "MEDIUM RISK" | "HIGH RISK";
  breakdown: Record<string, number>;
  explanation: Record<string, string>;
}

export interface MonteCarloResult {
  total_simulations: number;
  mean_profit: number;
  median_profit: number;
  std_profit: number;
  max_profit: number;
  min_profit: number;
  p5_profit: number;
  p95_profit: number;
  prob_loss: number;
  mean_revenue: number;
}

export interface ScenarioRow {
  scenario: "Bull Case" | "Base Case" | "Bear Case";
  revenue: number;
  cost: number;
  profit: number;
}

export interface TornadoRow {
  variable: string;
  impact_rank: number;
  negative_delta: number;
  positive_delta: number;
  range: number;
}

export interface InvestmentDecision {
  verdict: "ATTRACTIVE" | "NEUTRAL" | "RISKY";
  explanation: string;
  risk_score: number;
  prob_loss: number;
  exp_margin: number;
}

export interface RevenueProfitPoint {
  year: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface HistogramBin {
  bin_start: number;
  bin_end: number;
  bin_mid: number;
  count: number;
  density: number;
  kde: number;
}

export interface PercentilePoint {
  percentile: number;
  value: number;
}

export interface ConfidenceInterval {
  mean: number;
  median: number;
  std: number;
  p5: number;
  p95: number;
  min: number;
  max: number;
  ci_90_lower: number;
  ci_90_upper: number;
}

export interface FanBand {
  year: number;
  p5: number;
  p25: number;
  median: number;
  p75: number;
  p95: number;
}

export interface FanChartData {
  bands: FanBand[];
  sample_paths: { path_id: number; values: number[] }[];
}

export interface ChartsBundle {
  revenue_profit_forecast: RevenueProfitPoint[];
  mc_histogram: HistogramBin[];
  mc_percentile_breakdown: PercentilePoint[];
  mc_confidence_interval: ConfidenceInterval;
  mc_fan_chart: FanChartData;
  scenario_comparison: ScenarioRow[];
  tornado: TornadoRow[];
}

export interface AnalysisResult {
  company_name: string;
  inputs: BusinessInputForm;
  financial_metrics: FinancialMetrics;
  risk_analysis: RiskAnalysis;
  monte_carlo: MonteCarloResult;
  scenario_analysis: ScenarioRow[];
  sensitivity_analysis: TornadoRow[];
  investment_decision: InvestmentDecision;
  charts: ChartsBundle;
}
