from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, EmailStr, Field


# --- Auth ---
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- AI Analysis ---
class AnalyzeRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000)
    platform: Optional[str] = "Unknown"


class SafetyGuidance(BaseModel):
    immediate_actions: List[str]
    block_vs_restrict_advice: str
    account_security_tips: List[str]
    support_resources: List[Dict[str, str]]


class AnalyzeResponse(BaseModel):
    category: str
    risk_level: str
    confidence: float
    class_probabilities: Dict[str, float]
    flagged_phrases: List[str]
    explanation: str
    disclaimer: str
    safety_guidance: SafetyGuidance


# --- Incidents & Evidence ---
class IncidentCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    perpetrator_handle: Optional[str] = None
    platform: str = "Other"
    description: Optional[str] = None


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    perpetrator_handle: Optional[str] = None
    platform: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


class EvidenceOut(BaseModel):
    id: int
    incident_id: int
    platform: str
    source_url: Optional[str]
    message_text: Optional[str]
    notes: Optional[str]
    ai_category: Optional[str]
    ai_risk_level: Optional[str]
    ai_confidence: Optional[float]
    ai_flagged_terms: Optional[List[str]]
    file_name: Optional[str]
    file_mime_type: Optional[str]
    file_sha256: Optional[str]
    record_sha256: str
    occurred_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True


class IncidentOut(BaseModel):
    id: int
    title: str
    perpetrator_handle: Optional[str]
    platform: str
    description: Optional[str]
    status: str
    highest_risk: str
    created_at: datetime
    updated_at: datetime
    evidence_items: List[EvidenceOut] = []

    class Config:
        from_attributes = True