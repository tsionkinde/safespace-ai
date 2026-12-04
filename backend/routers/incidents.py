import html
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from database import get_db
from models import User, Incident, AuditLog
from schemas import IncidentCreate, IncidentUpdate, IncidentOut
from auth import get_current_user

router = APIRouter(prefix="/api/incidents", tags=["Incident Management"])


@router.get("", response_model=List[IncidentOut])
def list_incidents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Incident)
        .filter(Incident.user_id == current_user.id)
        .order_by(Incident.updated_at.desc())
        .all()
    )


@router.post("", response_model=IncidentOut, status_code=status.HTTP_201_CREATED)
def create_incident(
    payload: IncidentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = Incident(
        user_id=current_user.id,
        title=payload.title.strip(),
        perpetrator_handle=payload.perpetrator_handle.strip() if payload.perpetrator_handle else None,
        platform=payload.platform.strip(),
        description=payload.description.strip() if payload.description else None,
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)

    db.add(
        AuditLog(
            user_id=current_user.id,
            action="INCIDENT_CREATED",
            resource_type="incident",
            resource_id=incident.id,
            details=f"Created incident '{incident.title}'",
        )
    )
    db.commit()
    return incident


@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id, Incident.user_id == current_user.id)
        .first()
    )
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")
    return incident


@router.patch("/{incident_id}", response_model=IncidentOut)
def update_incident(
    incident_id: int,
    payload: IncidentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id, Incident.user_id == current_user.id)
        .first()
    )
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(incident, field, value)

    db.commit()
    db.refresh(incident)
    return incident


@router.get("/{incident_id}/export", response_class=HTMLResponse)
def export_incident_report(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id, Incident.user_id == current_user.id)
        .first()
    )
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")

    db.add(
        AuditLog(
            user_id=current_user.id,
            action="INCIDENT_REPORT_EXPORTED",
            resource_type="incident",
            resource_id=incident.id,
        )
    )
    db.commit()

    rows_html = ""
    for idx, ev in enumerate(incident.evidence_items, start=1):
        rows_html += f"""
        <div style="border:1px solid #cbd5e1; border-radius:8px; padding:16px; margin-bottom:16px; background:#f8fafc;">
          <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <strong>Entry #{idx} — {html.escape(ev.platform)}</strong>
            <span style="color:#475569; font-size:13px;">Occurred (UTC): {ev.occurred_at.isoformat()}</span>
          </div>
          <p style="margin:4px 0;"><strong>AI Classification:</strong> {html.escape(ev.ai_category or 'Manual Record')}
             (Risk: {html.escape(ev.ai_risk_level or 'N/A')})</p>
          <p style="margin:4px 0;"><strong>Source URL:</strong> {html.escape(ev.source_url or 'N/A')}</p>
          <div style="background:#ffffff; border-left:4px solid #4f46e5; padding:10px; margin:8px 0; white-space:pre-wrap;">
            {html.escape(ev.message_text or '[No text content attached]')}
          </div>
          <p style="margin:4px 0; font-size:13px;"><strong>User Notes:</strong> {html.escape(ev.notes or 'None')}</p>
          <p style="margin:4px 0; font-size:12px; font-family:monospace; color:#334155;">
            Attachment: {html.escape(ev.file_name or 'None')} | File SHA-256: {ev.file_sha256 or 'N/A'}<br/>
            Record Integrity SHA-256: {ev.record_sha256}
          </p>
        </div>
        """

    report_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SafeSpace Evidence Report - Incident #{incident.id}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif; max-width:820px; margin:32px auto; color:#0f172a; line-height:1.5;">
  <div style="border-bottom:2px solid #4f46e5; padding-bottom:16px; margin-bottom:24px;">
    <h1 style="margin:0; color:#1e1b4b;">SafeSpace Digital Evidence Report</h1>
    <p style="margin:4px 0; color:#475569;">Your digital safety. Your evidence. Your control.</p>
  </div>
  <table style="width:100%; border-collapse:collapse; margin-bottom:24px;">
    <tr><td style="padding:6px 0;"><strong>Incident ID:</strong></td><td>#{incident.id}</td></tr>
    <tr><td style="padding:6px 0;"><strong>Title:</strong></td><td>{html.escape(incident.title)}</td></tr>
    <tr><td style="padding:6px 0;"><strong>Account / Handle:</strong></td><td>{html.escape(incident.perpetrator_handle or 'Unknown')}</td></tr>
    <tr><td style="padding:6px 0;"><strong>Primary Platform:</strong></td><td>{html.escape(incident.platform)}</td></tr>
    <tr><td style="padding:6px 0;"><strong>Status / Highest Risk:</strong></td><td>{html.escape(incident.status)} / {html.escape(incident.highest_risk)}</td></tr>
    <tr><td style="padding:6px 0;"><strong>Prepared By:</strong></td><td>{html.escape(current_user.full_name)} ({html.escape(current_user.email)})</td></tr>
  </table>
  <h2>Chronological Evidence Timeline ({len(incident.evidence_items)} Records)</h2>
  {rows_html if rows_html else '<p>No evidence entries attached yet.</p>'}
  <p style="font-size:12px; color:#64748b; margin-top:32px;">
    Integrity Notice: Each record SHA-256 digest is computed at ingestion from timestamps, content, and attachment hashes to verify tamper-evidence.
  </p>
</body>
</html>"""
    return HTMLResponse(content=report_html)