"""
The single orchestration point between the API layer and the engine.
Calling code (routes) never touches business_engine classes directly --
everything funnels through here so the engine stays swappable/testable.
"""
from typing import Any, Dict

from app.engine.business_engine import BusinessInput, run_full_analysis
from app.schemas.business_input import BusinessInputRequest
from app.utils.serialization import to_jsonable
from app.services import chart_builder


def request_to_business_input(payload: BusinessInputRequest) -> BusinessInput:
    """Maps the validated API request into the engine's native dataclass."""
    return BusinessInput(
        revenue=payload.revenue,
        cost=payload.cost,
        debt=payload.debt,
        assets=payload.assets,
        cash=payload.cash,
        growth_rate=payload.growth_rate,
        inflation_rate=payload.inflation_rate,
        industry_risk_factor=payload.industry_risk_factor,
        forecast_years=payload.forecast_years,
    )


def run_analysis(payload: BusinessInputRequest) -> Dict[str, Any]:
    """
    Runs the complete engine pipeline for one BusinessInputRequest and
    returns a fully JSON-serializable response matching the contract the
    frontend expects: financial_metrics, risk_analysis, monte_carlo,
    scenario_analysis, sensitivity_analysis, investment_decision, charts.
    """
    business = request_to_business_input(payload)
    result = run_full_analysis(business)

    financials = result["financials"]
    risk = result["risk"]
    mc = result["mc_results"]
    scenarios_df = result["scenarios"]
    sensitivity_df = result["sensitivity"]
    decision = result["decision"]

    response = {
        "company_name": payload.company_name,
        "inputs": {
            "revenue": business.revenue,
            "cost": business.cost,
            "debt": business.debt,
            "assets": business.assets,
            "cash": business.cash,
            "growth_rate": business.growth_rate,
            "inflation_rate": business.inflation_rate,
            "industry_risk_factor": business.industry_risk_factor,
            "forecast_years": business.forecast_years,
        },
        "financial_metrics": {
            "profit": financials["profit"],
            "profit_margin": financials["profit_margin"],
            "debt_ratio": financials["debt_ratio"],
            "asset_utilization": financials["asset_utilization"],
            "cash_coverage_ratio": financials["cash_coverage_ratio"],
        },
        "risk_analysis": {
            "risk_score": risk["risk_score"],
            "risk_category": risk["risk_category"],
            "breakdown": risk["breakdown"],
            "explanation": risk["explanation"],
        },
        "monte_carlo": {
            "total_simulations": 10_000,
            "mean_profit": mc["mean_profit"],
            "median_profit": mc["median_profit"],
            "std_profit": mc["std_profit"],
            "max_profit": mc["max_profit"],
            "min_profit": mc["min_profit"],
            "p5_profit": mc["p5_profit"],
            "p95_profit": mc["p95_profit"],
            "prob_loss": mc["prob_loss"],
            "mean_revenue": mc["mean_revenue"],
        },
        "scenario_analysis": chart_builder.build_scenario_comparison(scenarios_df),
        "sensitivity_analysis": chart_builder.build_tornado_data(sensitivity_df),
        "investment_decision": {
            "verdict": decision["verdict"],
            "explanation": decision["explanation"],
            "risk_score": decision["risk_score"],
            "prob_loss": decision["prob_loss"],
            "exp_margin": decision["exp_margin"],
        },
        "charts": {
            "revenue_profit_forecast": chart_builder.build_revenue_profit_series(business, financials),
            "mc_histogram": chart_builder.build_mc_histogram(mc["final_profit"]),
            "mc_percentile_breakdown": chart_builder.build_percentile_breakdown(mc["final_profit"]),
            "mc_confidence_interval": chart_builder.build_confidence_interval(mc),
            "mc_fan_chart": chart_builder.build_fan_chart(business, mc["profit_sim"]),
            "scenario_comparison": chart_builder.build_scenario_comparison(scenarios_df),
            "tornado": chart_builder.build_tornado_data(sensitivity_df),
        },
    }

    return to_jsonable(response)
