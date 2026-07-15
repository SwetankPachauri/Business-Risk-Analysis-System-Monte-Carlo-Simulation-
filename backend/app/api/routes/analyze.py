from fastapi import APIRouter, HTTPException

from app.schemas.business_input import BusinessInputRequest
from app.services.analysis_service import run_analysis

router = APIRouter()


@router.post("/analyze")
def analyze(payload: BusinessInputRequest):
    """
    Runs the full engine pipeline (FinancialAnalyzer -> RiskEngine ->
    MonteCarloEngine -> ScenarioAnalyzer -> SensitivityAnalyzer ->
    InvestmentDecisionEngine) against the supplied business inputs and
    returns every section the frontend needs in one response: financial
    metrics, risk analysis, Monte Carlo results, scenario analysis,
    sensitivity analysis, investment decision, and pre-shaped chart data.

    This endpoint is stateless -- nothing is persisted. Use
    POST /api/companies/{id}/analyses to save a result against a company.
    """
    try:
        return run_analysis(payload)
    except ValueError as exc:
        # Raised by BusinessInput.__post_init__ if engine-level validation
        # catches something Pydantic's field bounds didn't (e.g. cash > assets
        # is also enforced at the schema level, but this is a safety net).
        raise HTTPException(status_code=422, detail=str(exc))
