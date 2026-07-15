# Business Intelligence & Quantitative Forecasting Platform

An institutional-grade web platform wrapping the existing Business Analytics
& Quantitative Forecasting Engine (`business_analytics_quant_model_v1.py`).
The engine's math is untouched -- verified numerically identical to the
original script (see `backend/app/engine/business_engine.py` header for the
refactor notes).

## Structure

```
backend/   FastAPI service wrapping the engine, PostgreSQL persistence
frontend/  React + TypeScript + Vite + Tailwind + Recharts UI
```

## Running locally

### Backend

```bash
cd backend
pip install -r requirements.txt
# Optional: set DATABASE_URL if not using the default local Postgres
export DATABASE_URL="postgresql+psycopg2://user:pass@localhost:5432/bi_quant_platform"
uvicorn app.main:app --reload --port 8000
```

The core `/api/analyze` endpoint has no database dependency and works even
without Postgres running. Only the `Companies` persistence endpoints
(`/api/companies/...`) require a live database -- on startup the app
auto-creates the `companies` / `analysis_runs` tables if they don't exist.

API docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens on `http://localhost:5173`. The Vite dev server proxies `/api/*` to
`http://localhost:8000` (see `vite.config.ts`) -- no `.env` needed locally.

For production, build the frontend (`npm run build`) and serve `dist/`
behind a reverse proxy that forwards `/api` to the FastAPI service.

## API surface

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/analyze` | POST | Runs the full engine pipeline, returns financial metrics, risk analysis, Monte Carlo results, scenario analysis, sensitivity analysis, investment decision, and chart-ready data |
| `/api/upload/business-input` | POST | Parses an uploaded CSV/XLSX into form fields |
| `/api/export/{json,csv,pdf}` | POST | Generates a downloadable investment report from an analysis result |
| `/api/companies` | GET | Lists saved companies |
| `/api/companies/{name}/analyses` | POST | Runs + persists an analysis under a company |
| `/api/companies/{id}/analyses` | GET | Lists a company's saved analysis history |

## What was verified

- `backend/app/engine/business_engine.py` was cross-checked against the
  original uploaded script: identical profit, risk score, Monte Carlo
  statistics, scenario figures, sensitivity ranking, and verdict for the
  sample business (see conversation for the side-by-side run).
- `npx tsc -b` and `npm run build` both pass cleanly on the frontend.
- A live end-to-end request was sent through `vite` &rarr; `/api` proxy
  &rarr; FastAPI &rarr; engine, confirming the full chain returns valid,
  correctly-shaped JSON.
