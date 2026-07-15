from typing import Any, Dict

from fastapi import APIRouter
from fastapi.responses import Response

from app.services import export_service

router = APIRouter()


@router.post("/export/json")
def export_json(analysis: Dict[str, Any]):
    data = export_service.to_json_bytes(analysis)
    return Response(content=data, media_type="application/json",
                     headers={"Content-Disposition": "attachment; filename=investment_report.json"})


@router.post("/export/csv")
def export_csv(analysis: Dict[str, Any]):
    data = export_service.to_csv_bytes(analysis)
    return Response(content=data, media_type="text/csv",
                     headers={"Content-Disposition": "attachment; filename=investment_report.csv"})


@router.post("/export/pdf")
def export_pdf(analysis: Dict[str, Any]):
    data = export_service.to_pdf_bytes(analysis)
    return Response(content=data, media_type="application/pdf",
                     headers={"Content-Disposition": "attachment; filename=investment_report.pdf"})
