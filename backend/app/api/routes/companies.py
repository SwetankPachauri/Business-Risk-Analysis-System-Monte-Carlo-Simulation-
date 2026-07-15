from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Company, AnalysisRun
from app.schemas.business_input import BusinessInputRequest
from app.services.analysis_service import run_analysis

router = APIRouter()


@router.get("/companies")
def list_companies(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    companies = db.query(Company).order_by(Company.created_at.desc()).all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "created_at": c.created_at.isoformat(),
            "analysis_count": len(c.analyses),
        }
        for c in companies
    ]


@router.post("/companies/{company_name}/analyses")
def create_company_analysis(company_name: str, payload: BusinessInputRequest, db: Session = Depends(get_db)):
    """
    Runs the engine against the supplied inputs AND persists the result
    under the named company (creating the company if it doesn't exist yet).
    """
    company = db.query(Company).filter(Company.name == company_name).first()
    if not company:
        company = Company(name=company_name)
        db.add(company)
        db.commit()
        db.refresh(company)

    result = run_analysis(payload)

    run = AnalysisRun(
        company_id=company.id,
        revenue=payload.revenue,
        cost=payload.cost,
        debt=payload.debt,
        assets=payload.assets,
        cash=payload.cash,
        growth_rate=payload.growth_rate,
        inflation_rate=payload.inflation_rate,
        industry_risk_factor=payload.industry_risk_factor,
        forecast_years=payload.forecast_years,
        risk_score=result["risk_analysis"]["risk_score"],
        risk_category=result["risk_analysis"]["risk_category"],
        verdict=result["investment_decision"]["verdict"],
        expected_profit=result["monte_carlo"]["mean_profit"],
        expected_revenue=result["monte_carlo"]["mean_revenue"],
        prob_loss=result["monte_carlo"]["prob_loss"],
        full_result=result,
    )
    db.add(run)
    db.commit()
    db.refresh(run)

    return {"company_id": company.id, "analysis_id": run.id, "result": result}


@router.get("/companies/{company_id}/analyses")
def list_company_analyses(company_id: int, db: Session = Depends(get_db)):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return [
        {
            "id": run.id,
            "created_at": run.created_at.isoformat(),
            "risk_score": run.risk_score,
            "risk_category": run.risk_category,
            "verdict": run.verdict,
            "expected_profit": run.expected_profit,
            "expected_revenue": run.expected_revenue,
            "prob_loss": run.prob_loss,
        }
        for run in sorted(company.analyses, key=lambda r: r.created_at, reverse=True)
    ]


@router.get("/companies/analyses/{analysis_id}")
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return run.full_result
