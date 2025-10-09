from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class StressDataBase(BaseModel):
    stress_level: float = Field(..., ge=0.0, le=10.0, description="Stress level from 0.0 to 10.0")
    heart_rate: Optional[int] = Field(None, ge=40, le=220, description="Heart rate in BPM")
    blood_pressure_systolic: Optional[int] = Field(None, ge=70, le=250)
    blood_pressure_diastolic: Optional[int] = Field(None, ge=40, le=150)
    sleep_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    exercise_minutes: Optional[int] = Field(None, ge=0, le=1440)
    mood_rating: Optional[int] = Field(None, ge=1, le=10, description="Mood rating 1-10")
    stress_factors: Optional[str] = Field(None, description="JSON string of stress factors")
    notes: Optional[str] = Field(None, max_length=1000)
    location: Optional[str] = Field(None, max_length=255)
    weather_condition: Optional[str] = Field(None, max_length=100)
    recorded_at: Optional[datetime] = None

class StressDataCreate(StressDataBase):
    pass

class StressDataUpdate(BaseModel):
    stress_level: Optional[float] = Field(None, ge=0.0, le=10.0)
    heart_rate: Optional[int] = Field(None, ge=40, le=220)
    blood_pressure_systolic: Optional[int] = Field(None, ge=70, le=250)
    blood_pressure_diastolic: Optional[int] = Field(None, ge=40, le=150)
    sleep_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    exercise_minutes: Optional[int] = Field(None, ge=0, le=1440)
    mood_rating: Optional[int] = Field(None, ge=1, le=10)
    stress_factors: Optional[str] = None
    notes: Optional[str] = Field(None, max_length=1000)
    location: Optional[str] = Field(None, max_length=255)
    weather_condition: Optional[str] = Field(None, max_length=100)

class StressDataResponse(StressDataBase):
    id: int
    user_id: int
    is_manual_entry: bool
    device_data: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class StressDataSummary(BaseModel):
    total_entries: int
    avg_stress_level: float
    max_stress_level: float
    min_stress_level: float
    last_entry_date: Optional[datetime]

class StressAlertBase(BaseModel):
    alert_type: str = Field(..., pattern="^(high_stress|critical_stress|pattern_detected)$")
    alert_level: str = Field(..., pattern="^(low|medium|high|critical)$")
    message: str = Field(..., max_length=1000)

class StressAlertCreate(StressAlertBase):
    user_id: int
    stress_data_id: int

class StressAlertResponse(StressAlertBase):
    id: int
    user_id: int
    stress_data_id: int
    is_acknowledged: bool
    acknowledged_by: Optional[int]
    acknowledged_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True

class StressFactors(BaseModel):
    work_pressure: Optional[bool] = False
    academic_pressure: Optional[bool] = False
    financial_stress: Optional[bool] = False
    relationship_issues: Optional[bool] = False
    health_concerns: Optional[bool] = False
    family_issues: Optional[bool] = False
    social_pressure: Optional[bool] = False
    sleep_deprivation: Optional[bool] = False
    time_management: Optional[bool] = False
    other: Optional[str] = None