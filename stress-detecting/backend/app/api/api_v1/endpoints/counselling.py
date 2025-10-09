from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.firebase_service import firebase_service
from app.api.deps import get_current_user
from app.models.user import User
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class CounsellingRequestCreate(BaseModel):
    reason: str
    urgency: str = "medium"  # low, medium, high
    preferred_time: Optional[str] = None

class CounsellingRequestResponse(BaseModel):
    id: str
    student_name: str
    student_id: str
    student_email: str
    reason: str
    urgency: str
    preferred_time: Optional[str] = None
    status: str = "pending"  # pending, approved, completed, cancelled
    timestamp: str
    assigned_counsellor: Optional[str] = None
    session_date: Optional[str] = None
    notes: Optional[str] = None

class CounsellingStatsResponse(BaseModel):
    total_requests: int
    pending_requests: int
    approved_requests: int
    completed_requests: int
    urgency_breakdown: dict

@router.post("/request", response_model=dict)
async def create_counselling_request(
    request_data: CounsellingRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a counselling request from student"""
    try:
        # Create request document for Firebase
        request_doc = {
            "student_name": current_user.full_name or current_user.email,
            "student_id": str(current_user.id),
            "student_email": current_user.email,
            "reason": request_data.reason,
            "urgency": request_data.urgency,
            "preferred_time": request_data.preferred_time,
            "status": "pending",
            "timestamp": datetime.utcnow().isoformat(),
            "assigned_counsellor": None,
            "session_date": None,
            "notes": None
        }
        
        # Store in Firebase
        doc_ref = firebase_service.db.collection("counselling_requests").add(request_doc)
        request_id = doc_ref[1].id
        
        return {
            "success": True,
            "request_id": request_id,
            "timestamp": request_doc["timestamp"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create request: {str(e)}")

@router.get("/request/my-requests", response_model=List[CounsellingRequestResponse])
async def get_my_counselling_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's counselling requests"""
    try:
        # Query Firebase for user's requests
        query = firebase_service.db.collection("counselling_requests").where("student_id", "==", str(current_user.id))
        query = query.order_by("timestamp", direction="DESCENDING")
        
        docs = query.stream()
        requests = []
        
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            requests.append(CounsellingRequestResponse(**data))
            
        return requests
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch requests: {str(e)}")

@router.get("/admin", response_model=List[CounsellingRequestResponse])
async def get_admin_counselling_requests(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    status: Optional[str] = Query(None),
    urgency: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all counselling requests for admin view"""
    # Check if user is admin or staff
    if current_user.role not in ["admin", "staff"]:
        raise HTTPException(status_code=403, detail="Not authorized to view requests")
    
    try:
        # Query Firebase for requests
        query = firebase_service.db.collection("counselling_requests")
        
        if status:
            query = query.where("status", "==", status)
        if urgency:
            query = query.where("urgency", "==", urgency)
            
        # Order by timestamp (newest first) and limit
        query = query.order_by("timestamp", direction="DESCENDING").limit(limit).offset(offset)
        
        docs = query.stream()
        requests = []
        
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            requests.append(CounsellingRequestResponse(**data))
            
        return requests
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch requests: {str(e)}")

@router.get("/stats", response_model=CounsellingStatsResponse)
async def get_counselling_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get counselling request statistics (admin only)"""
    if current_user.role not in ["admin", "staff"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        # Get all requests from Firebase
        docs = firebase_service.db.collection("counselling_requests").stream()
        
        total_requests = 0
        pending_requests = 0
        approved_requests = 0
        completed_requests = 0
        urgency_breakdown = {"high": 0, "medium": 0, "low": 0}
        
        for doc in docs:
            data = doc.to_dict()
            total_requests += 1
            
            status = data.get("status", "pending")
            if status == "pending":
                pending_requests += 1
            elif status == "approved":
                approved_requests += 1
            elif status == "completed":
                completed_requests += 1
            
            urgency = data.get("urgency", "medium")
            if urgency in urgency_breakdown:
                urgency_breakdown[urgency] += 1
        
        return CounsellingStatsResponse(
            total_requests=total_requests,
            pending_requests=pending_requests,
            approved_requests=approved_requests,
            completed_requests=completed_requests,
            urgency_breakdown=urgency_breakdown
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch stats: {str(e)}")

@router.patch("/admin/{request_id}/status")
async def update_request_status(
    request_id: str,
    status: str,
    assigned_counsellor: Optional[str] = None,
    session_date: Optional[str] = None,
    notes: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update counselling request status and details (admin only)"""
    if current_user.role not in ["admin", "staff"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        # Prepare update data
        update_data = {"status": status}
        if assigned_counsellor:
            update_data["assigned_counsellor"] = assigned_counsellor
        if session_date:
            update_data["session_date"] = session_date
        if notes:
            update_data["notes"] = notes
        
        # Update in Firebase
        firebase_service.db.collection("counselling_requests").document(request_id).update(update_data)
        
        return {"success": True, "message": "Request updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update request: {str(e)}")