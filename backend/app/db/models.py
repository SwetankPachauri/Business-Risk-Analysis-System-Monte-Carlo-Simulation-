"""
Database schema for persisting companies and the analyses run against them.
Each call to POST /api/analyze can optionally persist its inputs + full
JSON result here, which is what backs the "Companies" sidebar section and
historical comparisons -- the engine itself stays completely stateless.
"""
from datetime import datetime

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    analyses = relationship("AnalysisRun", back_populates="company", cascade="all, delete-orphan")


class AnalysisRun(Base):
    __tablename__ = "analysis_runs"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # Raw inputs, stored individually for querying/filtering
    revenue = Column(Float, nullable=False)
    cost = Column(Float, nullable=False)
    debt = Column(Float, nullable=False)
    assets = Column(Float, nullable=False)
    cash = Column(Float, nullable=False)
    growth_rate = Column(Float, nullable=False)
    inflation_rate = Column(Float, nullable=False)
    industry_risk_factor = Column(Float, nullable=False)
    forecast_years = Column(Integer, nullable=False)

    # Headline outputs, stored individually for fast dashboard queries
    risk_score = Column(Float, nullable=False)
    risk_category = Column(String(20), nullable=False)
    verdict = Column(String(20), nullable=False)
    expected_profit = Column(Float, nullable=False)
    expected_revenue = Column(Float, nullable=False)
    prob_loss = Column(Float, nullable=False)

    # Full structured result (financial_metrics, monte_carlo, scenarios,
    # sensitivity, charts) kept as JSON so the report/export pages never
    # need to re-run the engine for a past analysis.
    full_result = Column(JSON, nullable=False)

    company = relationship("Company", back_populates="analyses")
