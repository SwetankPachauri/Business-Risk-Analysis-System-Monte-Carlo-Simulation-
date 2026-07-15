from pydantic import BaseModel, Field, model_validator


class BusinessInputRequest(BaseModel):
    """
    Mirrors engine.business_engine.BusinessInput field-for-field. Pydantic
    enforces type coercion and range bounds at the API boundary; the engine's
    own __post_init__ validation still runs afterward as a second guarantee,
    so a malformed object can never reach the math layer either way.
    """
    company_name: str = Field(default="Unnamed Company", max_length=200)
    revenue: float = Field(..., gt=0, description="Annual revenue (USD)")
    cost: float = Field(..., gt=0, description="Annual operating cost (USD)")
    debt: float = Field(..., ge=0, description="Total debt (USD)")
    assets: float = Field(..., gt=0, description="Total assets (USD)")
    cash: float = Field(..., ge=0, description="Cash and cash equivalents (USD)")
    growth_rate: float = Field(..., ge=0, le=2, description="Annual revenue growth, 0-2 (0%-200%)")
    inflation_rate: float = Field(..., ge=0, le=1, description="Annual inflation rate, 0-1")
    industry_risk_factor: float = Field(..., ge=0, le=2, description="Industry risk multiplier, 0-2")
    forecast_years: int = Field(..., ge=1, le=30, description="Forecast horizon in years")

    @model_validator(mode="after")
    def cash_not_above_assets(self) -> "BusinessInputRequest":
        if self.cash > self.assets:
            raise ValueError("Cash cannot exceed total assets.")
        return self

    class Config:
        json_schema_extra = {
            "example": {
                "company_name": "Sample Business Inc.",
                "revenue": 12_500_000,
                "cost": 9_200_000,
                "debt": 4_800_000,
                "assets": 18_000_000,
                "cash": 2_100_000,
                "growth_rate": 0.14,
                "inflation_rate": 0.045,
                "industry_risk_factor": 1.2,
                "forecast_years": 7,
            }
        }
