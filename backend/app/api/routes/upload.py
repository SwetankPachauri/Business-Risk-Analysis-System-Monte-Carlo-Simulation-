from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.file_parser import parse_business_file

router = APIRouter()


@router.post("/upload/business-input")
async def upload_business_input(file: UploadFile = File(...)):
    """
    Parses an uploaded CSV/XLSX file into the 9 BusinessInputRequest fields
    and returns them so the Business Input form (Page 2) can be prefilled.
    Does NOT run the analysis -- the user still reviews/edits before
    submitting to POST /api/analyze.
    """
    content = await file.read()
    try:
        parsed = parse_business_file(file.filename or "upload.csv", content)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not parse the uploaded file. Please check the format.")
    return {"parsed_fields": parsed}
