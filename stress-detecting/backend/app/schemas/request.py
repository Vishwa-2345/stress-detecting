from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class RequestTypeEnum(str, Enum):
    RESOURCE_REQUEST = "resource_request"
    STUDENT_SUPPORT = "student_support"
    POLICY_CHANGE = "policy_change"
    FACILITY_REQUEST = "facility_request"
    TRAINING_REQUEST = "training_request"
    OTHER = "other"

class RequestStatusEnum(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    IN_REVIEW = "in_review"

class PriorityEnum(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"

class RequestBase(BaseModel):
    title: str = Field(..., max_length=255)
    description: str = Field(..., max_length=2000)
    request_type: RequestTypeEnum
    priority: PriorityEnum = PriorityEnum.MEDIUM
    department: Optional[str] = Field(None, max_length=100)
    estimated_cost: Optional[str] = Field(None, max_length=50)
    deadline: Optional[datetime] = None

class RequestCreate(RequestBase):
    pass

class RequestUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = Field(None, max_length=2000)
    request_type: Optional[RequestTypeEnum] = None
    priority: Optional[PriorityEnum] = None
    department: Optional[str] = Field(None, max_length=100)
    estimated_cost: Optional[str] = Field(None, max_length=50)
    deadline: Optional[datetime] = None
    status: Optional[RequestStatusEnum] = None
    admin_response: Optional[str] = Field(None, max_length=2000)
    rejection_reason: Optional[str] = Field(None, max_length=2000)

class RequestResponse(RequestBase):
    id: int
    status: RequestStatusEnum
    requester_id: int
    assigned_to_id: Optional[int]
    submitted_at: datetime
    reviewed_at: Optional[datetime]
    completed_at: Optional[datetime]
    admin_response: Optional[str]
    rejection_reason: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class RequestWithUser(RequestResponse):
    requester: dict
    assigned_to: Optional[dict] = None

class RequestSummary(BaseModel):
    total_requests: int
    pending_requests: int
    approved_requests: int
    rejected_requests: int
    in_review_requests: int
    urgent_requests: int
    avg_response_time_hours: Optional[float]

class RequestCommentBase(BaseModel):
    comment: str = Field(..., max_length=1000)
    is_internal: bool = False

class RequestCommentCreate(RequestCommentBase):
    request_id: int

class RequestCommentResponse(RequestCommentBase):
    id: int
    request_id: int
    user_id: int
    user: dict
    created_at: datetime

    class Config:
        from_attributes = True

class RequestStatusUpdate(BaseModel):
    status: RequestStatusEnum
    admin_response: Optional[str] = Field(None, max_length=2000)
    rejection_reason: Optional[str] = Field(None, max_length=2000)
    assigned_to_id: Optional[int] = None

class RequestStats(BaseModel):
    total_requests: int
    by_status: dict
    by_type: dict
    by_priority: dict
    by_department: dict
    recent_requests: List[dict]
    overdue_requests: int