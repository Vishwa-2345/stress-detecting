from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    user_type: str = Field(..., pattern="^(admin|staff|student)$")
    is_active: bool = True

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    user_type: Optional[str] = Field(None, pattern="^(admin|staff|student)$")
    is_active: Optional[bool] = None

class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserInDB(UserBase):
    id: int
    hashed_password: str
    created_at: datetime
    updated_at: datetime

class UserProfile(BaseModel):
    id: int
    email: str
    full_name: str
    user_type: str
    is_active: bool
    created_at: datetime
    stress_entries_count: Optional[int] = 0
    avg_stress_level: Optional[float] = None
    last_stress_entry: Optional[datetime] = None

    class Config:
        from_attributes = True

class UserStats(BaseModel):
    total_users: int
    active_users: int
    admin_count: int
    staff_count: int
    student_count: int
    new_users_this_month: int