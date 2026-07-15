"""
Parses uploaded CSV/Excel files into a BusinessInputRequest-shaped dict.
Expects either:
  (a) a single-row table with the 9 field names as column headers, or
  (b) a two-column "key,value" layout (field name / field value per row).
Both layouts are common in finance spreadsheets, so we support both rather
than forcing the user into one template.
"""
import io
from typing import Any, Dict, Optional

import pandas as pd

REQUIRED_FIELDS = [
    "revenue", "cost", "debt", "assets", "cash",
    "growth_rate", "inflation_rate", "industry_risk_factor", "forecast_years",
]

_ALIASES = {
    "revenue": ["revenue", "annual revenue"],
    "cost": ["cost", "operating cost", "annual cost"],
    "debt": ["debt", "total debt"],
    "assets": ["assets", "total assets"],
    "cash": ["cash", "cash and cash equivalents"],
    "growth_rate": ["growth_rate", "growth rate"],
    "inflation_rate": ["inflation_rate", "inflation rate", "inflation"],
    "industry_risk_factor": ["industry_risk_factor", "industry risk factor", "industry risk"],
    "forecast_years": ["forecast_years", "forecast years", "forecast horizon"],
}


def _normalize_key(raw: str) -> str:
    return raw.strip().lower().replace("-", " ").replace("_", " ")


def _match_field(raw_key: str) -> Optional[str]:
    norm = _normalize_key(raw_key)
    for field, aliases in _ALIASES.items():
        if norm in [_normalize_key(a) for a in aliases]:
            return field
    return None


def parse_business_file(filename: str, content: bytes) -> Dict[str, Any]:
    if filename.lower().endswith((".xlsx", ".xls")):
        df = pd.read_excel(io.BytesIO(content))
    else:
        df = pd.read_csv(io.BytesIO(content))

    df.columns = [str(c) for c in df.columns]
    parsed: Dict[str, Any] = {}

    # Layout (a): single row, field names as columns
    col_matches = {col: _match_field(col) for col in df.columns}
    if any(col_matches.values()) and len(df) >= 1:
        row = df.iloc[0]
        for col, field in col_matches.items():
            if field:
                parsed[field] = row[col]

    # Layout (b): two-column key/value rows -- fills in anything still missing
    if len(df.columns) >= 2 and len(parsed) < len(REQUIRED_FIELDS):
        key_col, val_col = df.columns[0], df.columns[1]
        for _, row in df.iterrows():
            field = _match_field(str(row[key_col]))
            if field and field not in parsed:
                parsed[field] = row[val_col]

    missing = [f for f in REQUIRED_FIELDS if f not in parsed]
    if missing:
        raise ValueError(
            f"Could not find required field(s) in uploaded file: {', '.join(missing)}. "
            "Expected either a single row with these as column headers, or a "
            "two-column field/value table."
        )

    parsed["forecast_years"] = int(parsed["forecast_years"])
    for f in REQUIRED_FIELDS:
        if f != "forecast_years":
            parsed[f] = float(parsed[f])

    return parsed
