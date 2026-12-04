from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    incidents = relationship("Incident", back_populates="owner", cascade="all, delete-orphan")
    evidence_items = relationship("Evidence", back_populates="owner", cascade="all, delete-orphan")


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    perpetrator_handle = Column(String(255), nullable=True)
    platform = Column(String(100), nullable=False, default="Other")
    description = Column(Text, nullable=True)
    status = Column(String(50), nullable=False, default="Active")  # Active, Escalated, Resolved
    highest_risk = Column(String(50), nullable=False, default="Low")
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    owner = relationship("User", back_populates="incidents")
    evidence_items = relationship(
        "Evidence",
        back_populates="incident",
        cascade="all, delete-orphan",
        order_by="Evidence.occurred_at.asc()",
    )


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False, index=True)

    platform = Column(String(100), nullable=False)
    source_url = Column(Text, nullable=True)
    message_text = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)

    # AI Analysis metadata
    ai_category = Column(String(100), nullable=True)
    ai_risk_level = Column(String(50), nullable=True)
    ai_confidence = Column(Float, nullable=True)
    ai_flagged_terms = Column(JSON, nullable=True)

    # File & Cryptographic Integrity metadata
    file_name = Column(String(255), nullable=True)
    file_path = Column(String(500), nullable=True)
    file_mime_type = Column(String(100), nullable=True)
    file_sha256 = Column(String(64), nullable=True)
    record_sha256 = Column(String(64), nullable=False)

    occurred_at = Column(DateTime(timezone=True), default=utc_now)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    owner = relationship("User", back_populates="evidence_items")
    incident = relationship("Incident", back_populates="evidence_items")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50), nullable=False)
    resource_id = Column(Integer, nullable=True)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)