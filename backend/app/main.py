from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes import analyze, upload, export, health, companies
from app.db.database import engine, Base
from app.db import models  # noqa: F401 - ensures models are registered on Base

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="API layer wrapping the Business Analytics & Quantitative Forecasting Engine.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix=settings.API_PREFIX, tags=["health"])
app.include_router(analyze.router, prefix=settings.API_PREFIX, tags=["analysis"])
app.include_router(upload.router, prefix=settings.API_PREFIX, tags=["upload"])
app.include_router(export.router, prefix=settings.API_PREFIX, tags=["export"])
app.include_router(companies.router, prefix=settings.API_PREFIX, tags=["companies"])


@app.on_event("startup")
def on_startup() -> None:
    """
    Creates the companies/analysis_runs tables if they don't exist yet.
    Fine for this project's scope; swap for Alembic migrations if the
    schema needs to evolve under a real deployment.
    """
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:
        # Don't crash the whole API if Postgres isn't reachable yet --
        # /api/analyze (the core engine endpoint) has no DB dependency.
        print(f"[startup] Could not initialize database tables: {exc}")
