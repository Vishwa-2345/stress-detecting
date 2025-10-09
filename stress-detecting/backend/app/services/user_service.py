from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from typing import List, Optional
from app.models.user import User
from app.schemas.user import UserUpdate
from app.core.security import get_password_hash

class UserService:
    def __init__(self, db: Session):
        self.db = db

    async def get_users(
        self, 
        skip: int = 0, 
        limit: int = 100, 
        user_type: Optional[str] = None,
        is_active: Optional[bool] = None
    ) -> List[User]:
        """Get users with filters"""
        query = self.db.query(User)
        
        if user_type:
            query = query.filter(User.user_type == user_type)
        
        if is_active is not None:
            query = query.filter(User.is_active == is_active)
        
        return query.offset(skip).limit(limit).all()

    async def get_user_by_id(self, user_id: int) -> User:
        """Get user by ID"""
        user = self.db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return user

    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email"""
        return self.db.query(User).filter(User.email == email).first()

    async def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username"""
        return self.db.query(User).filter(User.username == username).first()

    async def update_user(self, user_id: int, user_update: UserUpdate) -> User:
        """Update user"""
        user = await self.get_user_by_id(user_id)
        
        update_data = user_update.dict(exclude_unset=True)
        
        # Check for unique constraints if updating email or username
        if "email" in update_data:
            existing_user = self.db.query(User).filter(
                User.email == update_data["email"],
                User.id != user_id
            ).first()
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email already registered"
                )
        
        if "username" in update_data:
            existing_user = self.db.query(User).filter(
                User.username == update_data["username"],
                User.id != user_id
            ).first()
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Username already taken"
                )
        
        # Update user fields
        for field, value in update_data.items():
            setattr(user, field, value)
        
        self.db.commit()
        self.db.refresh(user)
        
        return user

    async def delete_user(self, user_id: int):
        """Delete user"""
        user = await self.get_user_by_id(user_id)
        
        self.db.delete(user)
        self.db.commit()
        
        return {"message": "User deleted successfully"}

    async def activate_user(self, user_id: int) -> User:
        """Activate user"""
        user = await self.get_user_by_id(user_id)
        
        user.is_active = True
        self.db.commit()
        self.db.refresh(user)
        
        return user

    async def deactivate_user(self, user_id: int) -> User:
        """Deactivate user"""
        user = await self.get_user_by_id(user_id)
        
        user.is_active = False
        self.db.commit()
        self.db.refresh(user)
        
        return user

    async def get_user_stats(self):
        """Get user statistics"""
        total_users = self.db.query(User).count()
        active_users = self.db.query(User).filter(User.is_active == True).count()
        inactive_users = total_users - active_users
        
        # Count by user type
        admin_count = self.db.query(User).filter(User.user_type == "admin").count()
        staff_count = self.db.query(User).filter(User.user_type == "staff").count()
        student_count = self.db.query(User).filter(User.user_type == "student").count()
        
        # Recent registrations (last 30 days)
        from datetime import datetime, timedelta
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_registrations = self.db.query(User).filter(
            User.created_at >= thirty_days_ago
        ).count()
        
        return {
            "total_users": total_users,
            "active_users": active_users,
            "inactive_users": inactive_users,
            "admin_count": admin_count,
            "staff_count": staff_count,
            "student_count": student_count,
            "recent_registrations": recent_registrations
        }