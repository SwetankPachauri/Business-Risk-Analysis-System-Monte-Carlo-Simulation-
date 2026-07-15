import os
from typing import List


class Settings:
    APP_NAME: str = "Business Intelligence & Quantitative Forecasting Platform API"
    API_PREFIX: str = "/api"
    CORS_ORIGINS: List[str] = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg2://postgres:postgres@localhost:5432/bi_quant_platform",
    )


settings = Settings()
