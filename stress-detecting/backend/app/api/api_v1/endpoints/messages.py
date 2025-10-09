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

class AnonymousMessageCreate(BaseModel):
    message: str
    category: str = "general"

class AnonymousMessageResponse(BaseModel):
    id: str
    student_name: str
    student_id: str
    student_email: str
    message: str
    category: str
    timestamp: str
    status: str = "unread"

@router.post("/anonymous", response_model=dict)
async def send_anonymous_message(
    message_data: AnonymousMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send an anonymous message from student to admin"""
    try:
        # Create message document for Firebase
        message_doc = {
            "student_name": current_user.full_name or current_user.email,
            "student_id": str(current_user.id),
            "student_email": current_user.email,
            "message": message_data.message,
            "category": message_data.category,
            "timestamp": datetime.utcnow().isoformat(),
            "status": "unread"
        }
        
        # Store in Firebase
        doc_ref = firebase_service.db.collection("anonymous_messages").add(message_doc)
        message_id = doc_ref[1].id
        
        return {
            "success": True,
            "message_id": message_id,
            "timestamp": message_doc["timestamp"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send message: {str(e)}")

@router.get("/admin", response_model=List[AnonymousMessageResponse])
async def get_admin_messages(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all anonymous messages for admin view"""
    # Check if user is admin or staff
    if current_user.role not in ["admin", "staff"]:
        raise HTTPException(status_code=403, detail="Not authorized to view messages")
    
    try:
        # Query Firebase for messages
        query = firebase_service.db.collection("anonymous_messages")
        
        if status:
            query = query.where("status", "==", status)
            
        # Order by timestamp (newest first) and limit
        query = query.order_by("timestamp", direction="DESCENDING").limit(limit).offset(offset)
        
        docs = query.stream()
        messages = []
        
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            messages.append(AnonymousMessageResponse(**data))
            
        return messages
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch messages: {str(e)}")

@router.patch("/admin/{message_id}/status")
async def update_message_status(
    message_id: str,
    status: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update message status (admin only)"""
    if current_user.role not in ["admin", "staff"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        # Update status in Firebase
        firebase_service.db.collection("anonymous_messages").document(message_id).update({
            "status": status
        })
        
        return {"success": True, "message": "Status updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update status: {str(e)}")