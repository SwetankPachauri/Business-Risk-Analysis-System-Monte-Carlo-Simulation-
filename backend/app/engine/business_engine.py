"""
Business Analytics & Quantitative Forecasting Engine
------------------------------------------------------
Refactored from Business_Analytics_Quant_Model_V1.ipynb into an importable,
side-effect-free library.

REFACTOR NOTES (vs. original notebook export):
  1. All module-level execution (sample runs, print() calls, plt.show()) was
     removed. The original script ran a full Monte Carlo simulation and
     rendered matplotlib charts on import — fatal for a module that gets
     imported by a request-serving API process.
  2. VisualizationEngine (matplotlib PNG rendering) is intentionally NOT
     ported here. The web platform renders charts client-side with Recharts
     from raw JSON arrays instead of server-rendered images. No analytical
     logic was lost — see backend/app/services/chart_builder.py for the
     JSON-shaping equivalent of each chart.
  3. Hardcoded presentation colors (ACCENT/GREEN/ORANGE/RED/PURPLE/YELLOW,
     and the `risk_color`/`color_code` fields they fed) were removed from
     business-logic outputs. Color is a presentation concern; the frontend
     maps semantic strings (risk_category, verdict) to the platform design
     system instead.
  4. Every numerical formula below (profit, ratios, risk weights/thresholds,
     Monte Carlo distributions, scenario multipliers, sensitivity
     perturbations, decision thresholds) is unchanged from the source file.
"""

import numpy as np
import pandas as pd
from scipy import stats
from dataclasses import dataclass
from typing import Dict, List, Tuple, Optional, Any


# ====================================================
# BUSINESS INPUT MODEL
# ====================================================

@dataclass
class BusinessInput:
    """Validated data container for all business inputs (USD unless noted)."""
    revenue:               float   # Annual revenue
    cost:                  float   # Annual operating cost
    debt:                  float   # Total debt
    assets:                float   # Total assets
    cash:                  float   # Cash and cash equivalents
    growth_rate:           float   # Expected annual revenue growth (0-1)
    inflation_rate:        float   # Expected annual inflation rate (0-1)
    industry_risk_factor:  float   # Industry risk multiplier (0-2)
    forecast_years:        int     # Number of years to forecast

    def __post_init__(self) -> None:
        self._validate()

    def _validate(self) -> None:
        if self.revenue <= 0:
            raise ValueError("Revenue must be positive.")
        if self.cost <= 0:
            raise ValueError("Cost must be positive.")
        if self.debt < 0:
            raise ValueError("Debt cannot be negative.")
        if self.assets <= 0:
            raise ValueError("Assets must be positive.")
        if self.cash < 0:
            raise ValueError("Cash cannot be negative.")
        if not (0 <= self.growth_rate <= 2):
            raise ValueError("Growth rate must be between 0 and 2 (0%-200%).")
        if not (0 <= self.inflation_rate <= 1):
            raise ValueError("Inflation rate must be between 0 and 1.")
        if not (0 <= self.industry_risk_factor <= 2):
            raise ValueError("Industry risk factor must be between 0 and 2.")
        if not (1 <= self.forecast_years <= 30):
            raise ValueError("Forecast years must be between 1 and 30.")
        if self.cash > self.assets:
            raise ValueError("Cash cannot exceed total assets.")


SAMPLE_BUSINESS = BusinessInput(
    revenue=12_500_000,
    cost=9_200_000,
    debt=4_800_000,
    assets=18_000_000,
    cash=2_100_000,
    growth_rate=0.14,
    inflation_rate=0.045,
    industry_risk_factor=1.2,
    forecast_years=7,
)


# ====================================================
# FINANCIAL ANALYSIS ENGINE
# ====================================================

class FinancialAnalyzer:
    """Core financial metrics calculator. Static KPIs + multi-year forecasts."""

    def __init__(self, business: BusinessInput) -> None:
        self.b = business

    def profit(self) -> float:
        return self.b.revenue - self.b.cost

    def profit_margin(self) -> float:
        return self.profit() / self.b.revenue

    def debt_ratio(self) -> float:
        return self.b.debt / self.b.assets

    def asset_utilization(self) -> float:
        return self.b.revenue / self.b.assets

    def cash_coverage_ratio(self) -> float:
        return self.b.cash / self.b.cost

    def revenue_forecast(self) -> np.ndarray:
        years = np.arange(1, self.b.forecast_years + 1)
        real_growth = (1 + self.b.growth_rate) / (1 + self.b.inflation_rate) - 1
        return self.b.revenue * (1 + real_growth) ** years

    def cost_forecast(self) -> np.ndarray:
        years = np.arange(1, self.b.forecast_years + 1)
        return self.b.cost * (1 + self.b.inflation_rate) ** years

    def profit_forecast(self) -> np.ndarray:
        return self.revenue_forecast() - self.cost_forecast()

    def analyze(self) -> Dict[str, Any]:
        return {
            "profit": self.profit(),
            "profit_margin": self.profit_margin(),
            "debt_ratio": self.debt_ratio(),
            "asset_utilization": self.asset_utilization(),
            "cash_coverage_ratio": self.cash_coverage_ratio(),
            "revenue_forecast": self.revenue_forecast(),
            "cost_forecast": self.cost_forecast(),
            "profit_forecast": self.profit_forecast(),
        }


# ====================================================
# BUSINESS RISK ENGINE
# ====================================================

class RiskEngine:
    """Weighted multi-factor risk scoring system (0-100, higher = riskier)."""

    _WEIGHTS: Dict[str, float] = {
        "debt_ratio": 0.30,
        "profit_margin": 0.25,
        "cash_position": 0.20,
        "inflation_exposure": 0.10,
        "industry_risk": 0.15,
    }

    def __init__(self, business: BusinessInput, financials: Dict[str, Any]) -> None:
        self.b = business
        self.f = financials

    def _score_debt_ratio(self) -> Tuple[float, str]:
        dr = self.f["debt_ratio"]
        if dr < 0.20:   return 10, "Very low leverage"
        elif dr < 0.40: return 30, "Conservative leverage"
        elif dr < 0.60: return 55, "Moderate leverage"
        elif dr < 0.80: return 75, "High leverage"
        else:           return 95, "Dangerous leverage"

    def _score_profit_margin(self) -> Tuple[float, str]:
        pm = self.f["profit_margin"]
        if pm > 0.30:   return 10, "Excellent profitability"
        elif pm > 0.15: return 25, "Good profitability"
        elif pm > 0.05: return 50, "Thin margins"
        elif pm > 0.00: return 75, "Near break-even"
        else:           return 95, "Operating at a loss"

    def _score_cash_position(self) -> Tuple[float, str]:
        months_cash = (self.b.cash / self.b.cost) * 12
        if months_cash > 6:   return 10, "Strong cash runway"
        elif months_cash > 3: return 30, "Adequate liquidity"
        elif months_cash > 1: return 60, "Limited runway"
        else:                  return 90, "Critical cash shortage"

    def _score_inflation_exposure(self) -> Tuple[float, str]:
        ir = self.b.inflation_rate
        if ir < 0.02:   return 10, "Low inflation environment"
        elif ir < 0.04: return 30, "Manageable inflation"
        elif ir < 0.07: return 60, "Elevated inflation pressure"
        else:           return 85, "High inflation headwind"

    def _score_industry_risk(self) -> Tuple[float, str]:
        irf = self.b.industry_risk_factor
        if irf < 0.6:   return 10, "Defensive sector"
        elif irf < 1.0: return 30, "Stable sector"
        elif irf < 1.4: return 60, "Moderately risky sector"
        else:           return 85, "High-risk sector"

    def score(self) -> Dict[str, Any]:
        components = {
            "debt_ratio": self._score_debt_ratio(),
            "profit_margin": self._score_profit_margin(),
            "cash_position": self._score_cash_position(),
            "inflation_exposure": self._score_inflation_exposure(),
            "industry_risk": self._score_industry_risk(),
        }
        total_score = sum(components[k][0] * self._WEIGHTS[k] for k in components)

        if total_score <= 30:
            category = "LOW RISK"
        elif total_score <= 60:
            category = "MEDIUM RISK"
        else:
            category = "HIGH RISK"

        explanation = {k: components[k][1] for k in components}

        return {
            "risk_score": round(total_score, 2),
            "risk_category": category,
            "breakdown": {k: components[k][0] for k in components},
            "explanation": explanation,
        }


# ====================================================
# MONTE CARLO SIMULATION ENGINE
# ====================================================

class MonteCarloEngine:
    """
    Vectorized Monte Carlo simulation engine. Runs N_SIMS simulations across
    the full forecast horizon. Log-normal growth, truncated-normal inflation,
    normal cost shocks. Seeded for reproducibility (np.random.seed(42)).
    """

    N_SIMS: int = 10_000

    def __init__(self, business: BusinessInput) -> None:
        self.b = business
        np.random.seed(42)

    def _sample_growth_rates(self) -> np.ndarray:
        mu = np.log(1 + self.b.growth_rate)
        sigma = mu * 0.35
        return np.random.lognormal(mean=mu, sigma=sigma,
                                    size=(self.N_SIMS, self.b.forecast_years)) - 1

    def _sample_inflation_rates(self) -> np.ndarray:
        mu, sigma = self.b.inflation_rate, self.b.inflation_rate * 0.5
        raw = np.random.normal(mu, sigma, size=(self.N_SIMS, self.b.forecast_years))
        return np.clip(raw, 0.0, 0.30)

    def _sample_cost_shocks(self) -> np.ndarray:
        return np.random.normal(1.0, 0.10, size=(self.N_SIMS, self.b.forecast_years))

    def run(self) -> Dict[str, Any]:
        g = self._sample_growth_rates()
        inf = self._sample_inflation_rates()
        cs = self._sample_cost_shocks()

        rev_growth = np.cumprod(1 + g, axis=1)
        cost_infl = np.cumprod(1 + inf, axis=1)

        rev_sim = self.b.revenue * rev_growth
        cost_sim = self.b.cost * cost_infl * cs
        profit_sim = rev_sim - cost_sim

        final_profit: np.ndarray = profit_sim[:, -1]
        final_revenue: np.ndarray = rev_sim[:, -1]

        prob_loss = float(np.mean(final_profit < 0))

        return {
            "revenue_sim": rev_sim,
            "cost_sim": cost_sim,
            "profit_sim": profit_sim,
            "final_profit": final_profit,
            "mean_profit": float(np.mean(final_profit)),
            "median_profit": float(np.median(final_profit)),
            "std_profit": float(np.std(final_profit)),
            "max_profit": float(np.max(final_profit)),
            "min_profit": float(np.min(final_profit)),
            "p5_profit": float(np.percentile(final_profit, 5)),
            "p95_profit": float(np.percentile(final_profit, 95)),
            "prob_loss": prob_loss,
            "mean_revenue": float(np.mean(final_revenue)),
        }


# ====================================================
# SCENARIO ANALYSIS
# ====================================================

class ScenarioAnalyzer:
    """Bull / Base / Bear scenarios for the final forecast year."""

    SCENARIOS: Dict[str, Dict[str, float]] = {
        "Bull Case": {"growth_multiplier": 1.50, "inflation_multiplier": 0.60, "cost_multiplier": 0.92},
        "Base Case": {"growth_multiplier": 1.00, "inflation_multiplier": 1.00, "cost_multiplier": 1.00},
        "Bear Case": {"growth_multiplier": 0.45, "inflation_multiplier": 1.65, "cost_multiplier": 1.18},
    }

    def __init__(self, business: BusinessInput) -> None:
        self.b = business
        self.n = business.forecast_years

    def _project(self, growth: float, inflation: float, cost_mult: float) -> Dict[str, float]:
        real_g = (1 + growth) / (1 + inflation) - 1
        rev = self.b.revenue * (1 + real_g) ** self.n
        cost = self.b.cost * (1 + inflation) ** self.n * cost_mult
        return {"revenue": rev, "cost": cost, "profit": rev - cost}

    def analyze(self) -> pd.DataFrame:
        rows: List[Dict[str, Any]] = []
        for name, params in self.SCENARIOS.items():
            g = self.b.growth_rate * params["growth_multiplier"]
            inf = self.b.inflation_rate * params["inflation_multiplier"]
            cm = params["cost_multiplier"]
            res = self._project(g, inf, cm)
            rows.append({
                "Scenario": name,
                "Revenue ($M)": res["revenue"] / 1e6,
                "Cost ($M)": res["cost"] / 1e6,
                "Profit ($M)": res["profit"] / 1e6,
            })
        return pd.DataFrame(rows).set_index("Scenario")


# ====================================================
# SENSITIVITY ANALYSIS
# ====================================================

class SensitivityAnalyzer:
    """One-at-a-time (OAT) sensitivity analysis, +/-10/20/30% perturbations."""

    PERTURBATIONS: np.ndarray = np.array([-0.30, -0.20, -0.10, 0.10, 0.20, 0.30])
    VARIABLES: List[str] = ["growth_rate", "inflation_rate", "cost"]

    def __init__(self, business: BusinessInput) -> None:
        self.b = business

    def _base_profit(self, growth: float, inflation: float, cost: float) -> float:
        n = self.b.forecast_years
        real_g = (1 + growth) / (1 + inflation) - 1
        rev = self.b.revenue * (1 + real_g) ** n
        c = cost * (1 + inflation) ** n
        return rev - c

    def analyze(self) -> pd.DataFrame:
        base = self._base_profit(self.b.growth_rate, self.b.inflation_rate, self.b.cost)
        rows: List[Dict[str, Any]] = []

        for var in self.VARIABLES:
            base_val = getattr(self.b, var) if var != "cost" else self.b.cost
            for pct in self.PERTURBATIONS:
                new_val = base_val * (1 + pct)
                if var == "growth_rate":
                    p = self._base_profit(new_val, self.b.inflation_rate, self.b.cost)
                elif var == "inflation_rate":
                    p = self._base_profit(self.b.growth_rate, new_val, self.b.cost)
                else:
                    p = self._base_profit(self.b.growth_rate, self.b.inflation_rate, new_val)
                rows.append({
                    "Variable": var.replace("_", " ").title(),
                    "Perturbation (%)": round(pct * 100, 0),
                    "Profit ($M)": round(p / 1e6, 4),
                    "Delta ($M)": round((p - base) / 1e6, 4),
                    "Delta (%)": round((p - base) / abs(base) * 100, 2) if base != 0 else 0,
                })

        df = pd.DataFrame(rows)
        rank = (
            df.groupby("Variable")["Delta ($M)"]
            .apply(lambda x: x.abs().max())
            .sort_values(ascending=False)
        )
        df["Impact Rank"] = df["Variable"].map({v: i + 1 for i, v in enumerate(rank.index)})
        return df.sort_values(["Impact Rank", "Perturbation (%)"])


# ====================================================
# INVESTMENT DECISION ENGINE
# ====================================================

class InvestmentDecisionEngine:
    """Synthesizes risk score, profitability, and simulation output into a verdict."""

    def __init__(
        self,
        risk_score: float,
        expected_profit: float,
        prob_loss: float,
        expected_revenue: float,
    ) -> None:
        self.risk_score = risk_score
        self.expected_profit = expected_profit
        self.prob_loss = prob_loss
        self.expected_revenue = expected_revenue

    def _profit_margin_expected(self) -> float:
        return (self.expected_profit / self.expected_revenue
                if self.expected_revenue else 0)

    def decide(self) -> Dict[str, Any]:
        margin = self._profit_margin_expected()

        if self.risk_score < 45 and self.prob_loss < 0.20 and margin > 0.08:
            verdict = "ATTRACTIVE"
            explanation = (
                f"Risk score of {self.risk_score:.1f}/100 indicates manageable exposure. "
                f"Only {self.prob_loss*100:.1f}% simulated probability of loss. "
                f"Expected long-run profit margin of {margin*100:.1f}% is solid. "
                "Recommend further due diligence with intent to invest."
            )
        elif self.risk_score > 65 or self.prob_loss > 0.40 or margin < 0.00:
            verdict = "RISKY"
            explanation = (
                "Material concerns identified. "
                f"Risk score: {self.risk_score:.1f}/100. "
                f"Simulated loss probability: {self.prob_loss*100:.1f}%. "
                f"Expected long-run profit margin: {margin*100:.1f}%. "
                "One or more critical thresholds breached. "
                "Not recommended without structural improvements."
            )
        else:
            verdict = "NEUTRAL"
            explanation = (
                "The business shows mixed indicators. "
                f"Risk score of {self.risk_score:.1f}/100 is moderate. "
                f"Loss probability of {self.prob_loss*100:.1f}% is manageable but non-trivial. "
                f"Expected margin of {margin*100:.1f}% is acceptable. "
                "Recommend monitoring with conditional investment thesis."
            )

        return {
            "verdict": verdict,
            "explanation": explanation,
            "risk_score": self.risk_score,
            "prob_loss": self.prob_loss,
            "exp_margin": margin,
        }


# ====================================================
# FULL PIPELINE ORCHESTRATION
# ====================================================

def run_full_analysis(business: BusinessInput) -> Dict[str, Any]:
    """
    Runs the complete engine pipeline in the correct dependency order and
    returns every raw result object (including numpy arrays / DataFrames).
    This is the single entry point the API service layer calls; it performs
    no JSON shaping itself — see services/analysis_service.py for that.
    """
    financials = FinancialAnalyzer(business).analyze()
    risk = RiskEngine(business, financials).score()
    mc_results = MonteCarloEngine(business).run()
    scenarios = ScenarioAnalyzer(business).analyze()
    sensitivity = SensitivityAnalyzer(business).analyze()
    decision = InvestmentDecisionEngine(
        risk_score=risk["risk_score"],
        expected_profit=mc_results["mean_profit"],
        prob_loss=mc_results["prob_loss"],
        expected_revenue=mc_results["mean_revenue"],
    ).decide()

    return {
        "business": business,
        "financials": financials,
        "risk": risk,
        "mc_results": mc_results,
        "scenarios": scenarios,
        "sensitivity": sensitivity,
        "decision": decision,
    }
