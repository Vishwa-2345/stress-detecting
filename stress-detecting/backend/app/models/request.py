from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import enum

class RequestStatus(enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    IN_REVIEW = "in_review"

class RequestType(enum.Enum):
    RESOURCE_REQUEST = "resource_request"
    STUDENT_SUPPORT = "student_support"
    POLICY_CHANGE = "policy_change"
    FACILITY_REQUEST = "facility_request"
    TRAINING_REQUEST = "training_request"
    OTHER = "other"

class Request(Base):
    __tablename__ = "requests"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    request_type = Column(Enum(RequestType), nullable=False)
    status = Column(Enum(RequestStatus), default=RequestStatus.PENDING)
    priority = Column(String(20), default="medium")  # low, medium, high, urgent
    
    # Relationships
    requester_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Additional fields
    department = Column(String(100), nullable=True)
    estimated_cost = Column(String(50), nullable=True)
    deadline = Column(DateTime(timezone=True), nullable=True)
    
    # Status tracking
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Admin response
    admin_response = Column(Text, nullable=True)
    rejection_reason = Column(Text, nullable=True)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    requester = relationship("User", foreign_keys=[requester_id], backref="submitted_requests")
    assigned_to = relationship("User", foreign_keys=[assigned_to_id], backref="assigned_requests")

    def __repr__(self):
        return f"<Request(id={self.id}, title={self.title}, status={self.status})>"

class RequestComment(Base):
    __tablename__ = "request_comments"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    comment = Column(Text, nullable=False)
    is_internal = Column(Boolean, default=False)  # Internal admin notes
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    request = relationship("Request", backref="comments")
    user = relationship("User", backref="request_comments")

    def __repr__(self):
        return f"<RequestComment(id={self.id}, request_id={self.request_id})>"