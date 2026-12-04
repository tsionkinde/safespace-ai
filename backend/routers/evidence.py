import hashlib
import json
import os
import re
import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import get_db
from models import User, Incident, Evidence, AuditLog
from schemas import EvidenceOut
from auth import get_current_user

router = APIRouter(prefix="/api/evidence", tags=["EvidenceVault"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

RISK_RANK = {"Low": 1, "Medium": 2, "High": 3, "Critical": 4}


def sanitize_filename(filename: str) -> str:
    return re.sub(r"[^a-zA-Z0-9._-]", "_", filename)


@router.post("", response_model=EvidenceOut, status_code=status.HTTP_201_CREATED)
async def preserve_evidence(
    incident_id: int = Form(...),
    platform: str = Form(...),
    source_url: Optional[str] = Form(None),
    message_text: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
    occurred_at: Optional[str] = Form(None),
    ai_category: Optional[str] = Form(None),
    ai_risk_level: Optional[str] = Form(None),
    ai_confidence: Optional[float] = Form(None),
    ai_flagged_terms: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id, Incident.user_id == current_user.id)
        .first()
    )
    if not incident:
        raise HTTPException(status_code=404, detail="Target incident not found.")

    if not message_text and not source_url and not file:
        raise HTTPException(
            status_code=400,
            detail="Provide at least a message text, a URL, or a screenshot/file attachment.",
        )

    # Parse occurred_at timestamp or default to current UTC
    parsed_occurred_at = datetime.now(timezone.utc)
    if occurred_at:
        try:
            parsed_occurred_at = datetime.fromisoformat(occurred_at.replace("Z", "+00:00"))
        except ValueError:
            parsed_occurred_at = datetime.now(timezone.utc)

    file_name = None
    file_path = None
    file_mime = None
    file_sha256 = None

    if file and file.filename:
        raw_bytes = await file.read()
        file_sha256 = hashlib.sha256(raw_bytes).hexdigest()
        file_name = sanitize_filename(file.filename)
        file_mime = file.content_type

        user_folder = os.path.join(UPLOAD_DIR, f"user_{current_user.id}")
        os.makedirs(user_folder, exist_ok=True)
        unique_name = f"{uuid.uuid4().hex}_{file_name}"
        file_path = os.path.join(user_folder, unique_name)

        with open(file_path, "wb") as f:
            f.write(raw_bytes)

    # Compute tamper-evident record hash
    canonical_payload = json.dumps(
        {
            "user_id": current_user.id,
            "incident_id": incident.id,
            "platform": platform,
            "source_url": source_url or "",
            "message_text": message_text or "",
            "file_sha256": file_sha256 or "",
            "occurred_at": parsed_occurred_at.isoformat(),
        },
        sort_keys=True,
    )
    record_sha256 = hashlib.sha256(canonical_payload.encode("utf-8")).hexdigest()

    parsed_terms = None
    if ai_flagged_terms:
        try:
            parsed_terms = json.loads(ai_flagged_terms)
        except json.JSONDecodeError:
            parsed_terms = [t.strip() for t in ai_flagged_terms.split(",") if t.strip()]

    evidence = Evidence(
        user_id=current_user.id,
        incident_id=incident.id,
        platform=platform.strip(),
        source_url=source_url.strip() if source_url else None,
        message_text=message_text.strip() if message_text else None,
        notes=notes.strip() if notes else None,
        ai_category=ai_category,
        ai_risk_level=ai_risk_level,
        ai_confidence=ai_confidence,
        ai_flagged_terms=parsed_terms,
        file_name=file_name,
        file_path=file_path,
        file_mime_type=file_mime,
        file_sha256=file_sha256,
        record_sha256=record_sha256,
        occurred_at=parsed_occurred_at,
    )
    db.add(evidence)

    # Escalate incident highest_risk if applicable
    if ai_risk_level and RISK_RANK.get(ai_risk_level, 0) > RISK_RANK.get(incident.highest_risk, 0):
        incident.highest_risk = ai_risk_level

    db.commit()
    db.refresh(evidence)

    db.add(
        AuditLog(
            user_id=current_user.id,
            action="EVIDENCE_PRESERVED",
            resource_type="evidence",
            resource_id=evidence.id,
            details=f"SHA-256={record_sha256}",
        )
    )
    db.commit()
    return evidence


@router.get("/{evidence_id}/file")
def download_evidence_file(
    evidence_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    evidence = (
        db.query(Evidence)
        .filter(Evidence.id == evidence_id, Evidence.user_id == current_user.id)
        .first()
    )
    if not evidence or not evidence.file_path or not os.path.exists(evidence.file_path):
        raise HTTPException(status_code=404, detail="Attached evidence file not found.")

    return FileResponse(
        path=evidence.file_path,
        media_type=evidence.file_mime_type or "application/octet-stream",
        filename=evidence.file_name,
    )