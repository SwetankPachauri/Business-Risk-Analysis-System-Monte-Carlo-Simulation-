"""
Shapes raw engine output (numpy arrays, pandas DataFrames) into the exact
array-of-objects format Recharts components expect. This is the JSON
equivalent of VisualizationEngine's five matplotlib charts -- same
underlying numbers, no PNG rendering.
"""
from typing import Any, Dict, List
import numpy as np
from scipy import stats

from app.engine.business_engine import BusinessInput


def build_revenue_profit_series(business: BusinessInput, financials: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Powers RevenueForecastChart / ProfitForecastChart (Page 3)."""
    years = np.arange(1, business.forecast_years + 1)
    rev = financials["revenue_forecast"]
    cost = financials["cost_forecast"]
    profit = financials["profit_forecast"]
    return [
        {
            "year": int(y),
            "revenue": float(rev[i]),
            "cost": float(cost[i]),
            "profit": float(profit[i]),
        }
        for i, y in enumerate(years)
    ]


def build_mc_histogram(final_profit: np.ndarray, bins: int = 48) -> List[Dict[str, Any]]:
    """Powers MonteCarloHistogram (Page 4, chart 1 + 2 distribution curve overlay)."""
    counts, edges = np.histogram(final_profit, bins=bins)
    density_counts, _ = np.histogram(final_profit, bins=edges, density=True)

    kde = stats.gaussian_kde(final_profit)
    out: List[Dict[str, Any]] = []
    for i in range(len(counts)):
        mid = float((edges[i] + edges[i + 1]) / 2)
        out.append({
            "bin_start": float(edges[i]),
            "bin_end": float(edges[i + 1]),
            "bin_mid": mid,
            "count": int(counts[i]),
            "density": float(density_counts[i]),
            "kde": float(kde(mid)[0]),
        })
    return out


def build_percentile_breakdown(final_profit: np.ndarray) -> List[Dict[str, Any]]:
    """Powers the Percentile Breakdown chart (Page 4, chart 4)."""
    percentiles = [5, 10, 25, 50, 75, 90, 95]
    return [
        {"percentile": p, "value": float(np.percentile(final_profit, p))}
        for p in percentiles
    ]


def build_confidence_interval(mc_results: Dict[str, Any]) -> Dict[str, Any]:
    """Powers the Confidence Interval Visualization (Page 4, chart 3)."""
    return {
        "mean": mc_results["mean_profit"],
        "median": mc_results["median_profit"],
        "std": mc_results["std_profit"],
        "p5": mc_results["p5_profit"],
        "p95": mc_results["p95_profit"],
        "min": mc_results["min_profit"],
        "max": mc_results["max_profit"],
        "ci_90_lower": mc_results["p5_profit"],
        "ci_90_upper": mc_results["p95_profit"],
    }


def build_fan_chart(business: BusinessInput, profit_sim: np.ndarray, n_paths: int = 60) -> Dict[str, Any]:
    """
    Powers SimulationFanChart (Page 4, chart 5). Returns per-year percentile
    bands across the full N_SIMS x forecast_years matrix, plus a sample of
    individual simulation paths for the "spaghetti" overlay.
    """
    years = np.arange(1, business.forecast_years + 1)
    p5 = np.percentile(profit_sim, 5, axis=0)
    p25 = np.percentile(profit_sim, 25, axis=0)
    p75 = np.percentile(profit_sim, 75, axis=0)
    p95 = np.percentile(profit_sim, 95, axis=0)
    median = np.median(profit_sim, axis=0)

    bands = [
        {
            "year": int(years[i]),
            "p5": float(p5[i]),
            "p25": float(p25[i]),
            "median": float(median[i]),
            "p75": float(p75[i]),
            "p95": float(p95[i]),
        }
        for i in range(len(years))
    ]

    rng = np.random.default_rng(7)
    n_paths = min(n_paths, profit_sim.shape[0])
    idx = rng.choice(profit_sim.shape[0], size=n_paths, replace=False)
    sample_paths = [
        {"path_id": int(pid), "values": [float(v) for v in profit_sim[sim_idx]]}
        for pid, sim_idx in enumerate(idx)
    ]

    return {"bands": bands, "sample_paths": sample_paths}


def build_scenario_comparison(scenarios_df) -> List[Dict[str, Any]]:
    """Powers ScenarioComparisonChart + comparison table (Page 5)."""
    out = []
    for scenario, row in scenarios_df.iterrows():
        out.append({
            "scenario": scenario,
            "revenue": float(row["Revenue ($M)"]) * 1e6,
            "cost": float(row["Cost ($M)"]) * 1e6,
            "profit": float(row["Profit ($M)"]) * 1e6,
        })
    return out


def build_tornado_data(sensitivity_df) -> List[Dict[str, Any]]:
    """
    Powers TornadoChart + SensitivityChart + Variable Importance Ranking
    (Page 6). Reduces the full perturbation grid to a +/-30% representative
    spread per variable, symmetric around zero for tornado-style rendering.
    """
    sub = sensitivity_df[sensitivity_df["Perturbation (%)"].isin([-30, 30])]
    ranked_vars = (
        sensitivity_df.drop_duplicates("Variable")
        .sort_values("Impact Rank")["Variable"]
        .tolist()
    )

    out = []
    for var in ranked_vars:
        rows = sub[sub["Variable"] == var]
        neg_row = rows[rows["Perturbation (%)"] == -30]
        pos_row = rows[rows["Perturbation (%)"] == 30]
        impact_rank = int(rows["Impact Rank"].iloc[0])
        negative_delta = float(neg_row["Delta ($M)"].iloc[0]) if len(neg_row) else 0.0
        positive_delta = float(pos_row["Delta ($M)"].iloc[0]) if len(pos_row) else 0.0
        out.append({
            "variable": var,
            "impact_rank": impact_rank,
            "negative_delta": negative_delta,
            "positive_delta": positive_delta,
            "range": abs(positive_delta - negative_delta),
        })
    return sorted(out, key=lambda r: r["impact_rank"])
