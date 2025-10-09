from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_, or_
from fastapi import HTTPException, status
from typing import List, Optional
from datetime import datetime, timedelta
from app.models.request import Request, RequestComment, RequestStatus, RequestType
from app.models.user import User
from app.schemas.request import (
    RequestCreate, 
    RequestUpdate, 
    RequestCommentCreate,
    RequestStatusUpdate,
    RequestSummary,
    RequestStatusEnum,
    RequestTypeEnum,
    PriorityEnum
)

class RequestService:
    def __init__(self, db: Session):
        self.db = db

    async def create_request(self, user_id: int, request_data: RequestCreate):
        """Create a new request"""
        db_request = Request(
            title=request_data.title,
            description=request_data.description,
            request_type=RequestType(request_data.request_type.value),
            priority=request_data.priority.value,
            department=request_data.department,
            estimated_cost=request_data.estimated_cost,
            deadline=request_data.deadline,
            requester_id=user_id
        )
        
        self.db.add(db_request)
        self.db.commit()
        self.db.refresh(db_request)
        
        return db_request

    async def get_all_requests(
        self, 
        status_filter: Optional[RequestStatusEnum] = None,
        request_type: Optional[RequestTypeEnum] = None,
        priority: Optional[PriorityEnum] = None,
        skip: int = 0, 
        limit: int = 100
    ):
        """Get all requests with filters"""
        query = self.db.query(Request).join(User, Request.requester_id == User.id)
        
        if status_filter:
            query = query.filter(Request.status == RequestStatus(status_filter.value))
        
        if request_type:
            query = query.filter(Request.request_type == RequestType(request_type.value))
        
        if priority:
            query = query.filter(Request.priority == priority.value)
        
        requests = query.order_by(desc(Request.created_at)).offset(skip).limit(limit).all()
        
        # Add user data
        result = []
        for request in requests:
            request_dict = {
                **request.__dict__,
                "requester": {
                    "id": request.requester.id,
                    "full_name": request.requester.full_name,
                    "email": request.requester.email,
                    "department": request.requester.department
                }
            }
            if request.assigned_to:
                request_dict["assigned_to"] = {
                    "id": request.assigned_to.id,
                    "full_name": request.assigned_to.full_name,
                    "email": request.assigned_to.email
                }
            result.append(request_dict)
        
        return result

    async def get_user_requests(
        self, 
        user_id: int,
        status_filter: Optional[RequestStatusEnum] = None,
        request_type: Optional[RequestTypeEnum] = None,
        priority: Optional[PriorityEnum] = None,
        skip: int = 0, 
        limit: int = 100
    ):
        """Get requests for a specific user"""
        query = self.db.query(Request).filter(Request.requester_id == user_id)
        
        if status_filter:
            query = query.filter(Request.status == RequestStatus(status_filter.value))
        
        if request_type:
            query = query.filter(Request.request_type == RequestType(request_type.value))
        
        if priority:
            query = query.filter(Request.priority == priority.value)
        
        return query.order_by(desc(Request.created_at)).offset(skip).limit(limit).all()

    async def get_request_by_id(self, request_id: int):
        """Get a request by ID"""
        request = self.db.query(Request).filter(Request.id == request_id).first()
        
        if not request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Request not found"
            )
        
        # Add user data
        result = {
            **request.__dict__,
            "requester": {
                "id": request.requester.id,
                "full_name": request.requester.full_name,
                "email": request.requester.email,
                "department": request.requester.department
            }
        }
        if request.assigned_to:
            result["assigned_to"] = {
                "id": request.assigned_to.id,
                "full_name": request.assigned_to.full_name,
                "email": request.assigned_to.email
            }
        
        return result

    async def update_request(self, request_id: int, request_update: RequestUpdate):
        """Update a request"""
        request = self.db.query(Request).filter(Request.id == request_id).first()
        
        if not request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Request not found"
            )
        
        update_data = request_update.dict(exclude_unset=True)
        
        # Convert enum values
        if "request_type" in update_data:
            update_data["request_type"] = RequestType(update_data["request_type"].value)
        
        if "status" in update_data:
            update_data["status"] = RequestStatus(update_data["status"].value)
        
        for field, value in update_data.items():
            setattr(request, field, value)
        
        self.db.commit()
        self.db.refresh(request)
        
        return request

    async def update_request_status(
        self, 
        request_id: int, 
        status_update: RequestStatusUpdate, 
        admin_id: int
    ):
        """Update request status (admin only)"""
        request = self.db.query(Request).filter(Request.id == request_id).first()
        
        if not request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Request not found"
            )
        
        request.status = RequestStatus(status_update.status.value)
        request.admin_response = status_update.admin_response
        request.rejection_reason = status_update.rejection_reason
        request.reviewed_at = datetime.utcnow()
        
        if status_update.assigned_to_id:
            request.assigned_to_id = status_update.assigned_to_id
        
        if status_update.status in [RequestStatusEnum.APPROVED, RequestStatusEnum.REJECTED]:
            request.completed_at = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(request)
        
        return request

    async def delete_request(self, request_id: int):
        """Delete a request"""
        request = self.db.query(Request).filter(Request.id == request_id).first()
        
        if not request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Request not found"
            )
        
        self.db.delete(request)
        self.db.commit()
        
        return {"message": "Request deleted successfully"}

    async def add_comment(self, request_id: int, user_id: int, comment_data: RequestCommentCreate):
        """Add a comment to a request"""
        comment = RequestComment(
            request_id=request_id,
            user_id=user_id,
            comment=comment_data.comment,
            is_internal=comment_data.is_internal
        )
        
        self.db.add(comment)
        self.db.commit()
        self.db.refresh(comment)
        
        # Add user data
        result = {
            **comment.__dict__,
            "user": {
                "id": comment.user.id,
                "full_name": comment.user.full_name,
                "email": comment.user.email
            }
        }
        
        return result

    async def get_request_comments(self, request_id: int, include_internal: bool = False):
        """Get comments for a request"""
        query = self.db.query(RequestComment).filter(RequestComment.request_id == request_id)
        
        if not include_internal:
            query = query.filter(RequestComment.is_internal == False)
        
        comments = query.order_by(RequestComment.created_at).all()
        
        # Add user data
        result = []
        for comment in comments:
            result.append({
                **comment.__dict__,
                "user": {
                    "id": comment.user.id,
                    "full_name": comment.user.full_name,
                    "email": comment.user.email
                }
            })
        
        return result

    async def get_request_summary(self):
        """Get request summary statistics"""
        total_requests = self.db.query(Request).count()
        pending_requests = self.db.query(Request).filter(
            Request.status == RequestStatus.PENDING
        ).count()
        approved_requests = self.db.query(Request).filter(
            Request.status == RequestStatus.APPROVED
        ).count()
        rejected_requests = self.db.query(Request).filter(
            Request.status == RequestStatus.REJECTED
        ).count()
        in_review_requests = self.db.query(Request).filter(
            Request.status == RequestStatus.IN_REVIEW
        ).count()
        urgent_requests = self.db.query(Request).filter(
            Request.priority == "urgent"
        ).count()
        
        # Calculate average response time
        completed_requests = self.db.query(Request).filter(
            Request.reviewed_at.isnot(None)
        ).all()
        
        avg_response_time_hours = None
        if completed_requests:
            total_hours = 0
            for req in completed_requests:
                delta = req.reviewed_at - req.submitted_at
                total_hours += delta.total_seconds() / 3600
            avg_response_time_hours = total_hours / len(completed_requests)
        
        return RequestSummary(
            total_requests=total_requests,
            pending_requests=pending_requests,
            approved_requests=approved_requests,
            rejected_requests=rejected_requests,
            in_review_requests=in_review_requests,
            urgent_requests=urgent_requests,
            avg_response_time_hours=avg_response_time_hours
        )

    async def assign_request(self, request_id: int, assigned_to_id: int):
        """Assign a request to an admin"""
        request = self.db.query(Request).filter(Request.id == request_id).first()
        
        if not request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Request not found"
            )
        
        # Verify assigned user is admin
        assigned_user = self.db.query(User).filter(User.id == assigned_to_id).first()
        if not assigned_user or assigned_user.user_type != "admin":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Can only assign requests to admin users"
            )
        
        request.assigned_to_id = assigned_to_id
        if request.status == RequestStatus.PENDING:
            request.status = RequestStatus.IN_REVIEW
        
        self.db.commit()
        
        return {"message": f"Request assigned to {assigned_user.full_name}"}