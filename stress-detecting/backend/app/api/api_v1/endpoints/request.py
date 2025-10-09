from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.core.database import get_db
from app.models.user import User
from app.schemas.request import (
    RequestCreate, 
    RequestResponse, 
    RequestUpdate,
    RequestWithUser,
    RequestCommentCreate,
    RequestCommentResponse,
    RequestStatusUpdate,
    RequestSummary,
    RequestStatusEnum,
    RequestTypeEnum,
    PriorityEnum
)
from app.api.deps import get_current_active_user, get_current_admin_user
from app.services.request_service import RequestService

router = APIRouter()

@router.post("/", response_model=RequestResponse)
async def create_request(
    request_data: RequestCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new request (Staff only)"""
    if current_user.user_type not in ["staff", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only staff and admin users can create requests"
        )
    
    request_service = RequestService(db)
    return await request_service.create_request(current_user.id, request_data)

@router.get("/", response_model=List[RequestWithUser])
async def get_requests(
    status_filter: Optional[RequestStatusEnum] = None,
    request_type: Optional[RequestTypeEnum] = None,
    priority: Optional[PriorityEnum] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get requests based on user role"""
    request_service = RequestService(db)
    
    if current_user.user_type == "admin":
        # Admin can see all requests
        return await request_service.get_all_requests(
            status_filter=status_filter,
            request_type=request_type,
            priority=priority,
            skip=skip,
            limit=limit
        )
    elif current_user.user_type == "staff":
        # Staff can only see their own requests
        return await request_service.get_user_requests(
            user_id=current_user.id,
            status_filter=status_filter,
            request_type=request_type,
            priority=priority,
            skip=skip,
            limit=limit
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Students cannot access requests"
        )

@router.get("/my-requests", response_model=List[RequestResponse])
async def get_my_requests(
    status_filter: Optional[RequestStatusEnum] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's requests"""
    request_service = RequestService(db)
    return await request_service.get_user_requests(
        user_id=current_user.id,
        status_filter=status_filter,
        skip=skip,
        limit=limit
    )

@router.get("/summary", response_model=RequestSummary)
async def get_request_summary(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get request summary (Admin only)"""
    request_service = RequestService(db)
    return await request_service.get_request_summary()

@router.get("/{request_id}", response_model=RequestWithUser)
async def get_request(
    request_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get a specific request"""
    request_service = RequestService(db)
    request = await request_service.get_request_by_id(request_id)
    
    # Check permissions
    if current_user.user_type == "admin" or request.requester_id == current_user.id:
        return request
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this request"
        )

@router.put("/{request_id}", response_model=RequestResponse)
async def update_request(
    request_id: int,
    request_update: RequestUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update a request"""
    request_service = RequestService(db)
    request = await request_service.get_request_by_id(request_id)
    
    # Check permissions
    is_owner = request.requester_id == current_user.id
    is_admin = current_user.user_type == "admin"
    
    if not (is_owner or is_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this request"
        )
    
    # Staff can only update their own requests and only certain fields
    if current_user.user_type == "staff" and is_owner:
        # Staff cannot change status, admin_response, etc.
        restricted_update = RequestUpdate(
            title=request_update.title,
            description=request_update.description,
            request_type=request_update.request_type,
            priority=request_update.priority,
            department=request_update.department,
            estimated_cost=request_update.estimated_cost,
            deadline=request_update.deadline
        )
        return await request_service.update_request(request_id, restricted_update)
    
    # Admin can update everything
    return await request_service.update_request(request_id, request_update)

@router.patch("/{request_id}/status", response_model=RequestResponse)
async def update_request_status(
    request_id: int,
    status_update: RequestStatusUpdate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Update request status (Admin only)"""
    request_service = RequestService(db)
    return await request_service.update_request_status(request_id, status_update, current_user.id)

@router.delete("/{request_id}")
async def delete_request(
    request_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete a request"""
    request_service = RequestService(db)
    request = await request_service.get_request_by_id(request_id)
    
    # Only request owner or admin can delete
    if request.requester_id != current_user.id and current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this request"
        )
    
    return await request_service.delete_request(request_id)

@router.post("/{request_id}/comments", response_model=RequestCommentResponse)
async def add_comment(
    request_id: int,
    comment_data: RequestCommentCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Add a comment to a request"""
    request_service = RequestService(db)
    
    # Verify user can access this request
    request = await request_service.get_request_by_id(request_id)
    if request.requester_id != current_user.id and current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to comment on this request"
        )
    
    return await request_service.add_comment(request_id, current_user.id, comment_data)

@router.get("/{request_id}/comments", response_model=List[RequestCommentResponse])
async def get_request_comments(
    request_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get comments for a request"""
    request_service = RequestService(db)
    
    # Verify user can access this request
    request = await request_service.get_request_by_id(request_id)
    if request.requester_id != current_user.id and current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view comments for this request"
        )
    
    return await request_service.get_request_comments(request_id, current_user.user_type == "admin")

# Admin-specific endpoints
@router.get("/admin/pending", response_model=List[RequestWithUser])
async def get_pending_requests(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get all pending requests (Admin only)"""
    request_service = RequestService(db)
    return await request_service.get_all_requests(
        status_filter=RequestStatusEnum.PENDING,
        skip=skip,
        limit=limit
    )

@router.get("/admin/urgent", response_model=List[RequestWithUser])
async def get_urgent_requests(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get all urgent requests (Admin only)"""
    request_service = RequestService(db)
    return await request_service.get_all_requests(priority=PriorityEnum.URGENT)

@router.post("/{request_id}/assign")
async def assign_request(
    request_id: int,
    assigned_to_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Assign request to an admin user"""
    request_service = RequestService(db)
    return await request_service.assign_request(request_id, assigned_to_id)