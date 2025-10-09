from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    password: str

class UserCreate(UserBase):
    name: str
    role: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

class StudentCreate(BaseModel):
    user_id: int
    reg_no: str
    class_: str
    section: str
    mentor_id: int
    phone: str
    photo_path: Optional[str]

class StudentOut(BaseModel):
    id: int
    user: UserOut
    reg_no: str
    class_: str
    section: str
    mentor: UserOut
    stress_level: float
    stress_category: str
    key_points: List[str]
    phone: str
    photo_path: Optional[str]

class FeedbackCreate(BaseModel):
    feedback: str

class FeedbackOut(BaseModel):
    id: int
    feedback: str
    stress_level: Optional[float]
    stress_category: Optional[str]
    key_points: List[str]
    date: datetime

class AnonymousMessageCreate(BaseModel):
    message: str

class AnonymousMessageOut(BaseModel):
    id: int
    message: str
    date: datetime

class CounselingRequestCreate(BaseModel):
    staff_id: int  # initial mentor

class CounselingRequestOut(BaseModel):
    id: int
    student_id: int
    staff_id: int
    status: str
    counsellor_id: Optional[int]
    date: datetime

class AdminRequestOut(BaseModel):
    id: int
    staff_id: int
    student_id: int
    reason: str
    date: datetime

class Analytics(BaseModel):
    overall: dict  # {positive: count, neutral: count, negative: count}
    trends: List[dict]  # [{date: str, count: int}]
    camera_analysis: List[dict]  # [{hour: str, stress: float}]
    key_points: List[dict]  # [{keyword: str, count: int}]

class Login(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class StressUpdate(BaseModel):
    stress_level: float
    source: str = "camera"
