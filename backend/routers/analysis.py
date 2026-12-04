from fastapi import APIRouter, Depends
from models import User
from schemas import AnalyzeRequest, AnalyzeResponse
from auth import get_current_user
from ml.detector import detector
from services.safety_advisor import get_safety_guidance

router = APIRouter(prefix="/api/analysis", tags=["AI Harassment Detection"])


@router.post("/detect", response_model=AnalyzeResponse)
def analyze_message(
    payload: AnalyzeRequest,
    current_user: User = Depends(get_current_user),
):
    result = detector.analyze(payload.message)
    guidance = get_safety_guidance(result["category"], result["risk_level"])
    return {**result, "safety_guidance": guidance}