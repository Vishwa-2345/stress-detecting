from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, date
from app.core.database import get_db
from app.models.user import User
from app.schemas.stress_data import (
    StressDataCreate, 
    StressDataResponse, 
    StressDataUpdate,
    StressDataSummary,
    StressAlertResponse
)
from app.api.deps import get_current_active_user, get_current_admin_user
from app.services.stress_analysis_service import StressAnalysisService

router = APIRouter()

@router.post("/", response_model=StressDataResponse)
async def create_stress_data(
    stress_data: StressDataCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create new stress data entry"""
    stress_service = StressAnalysisService(db)
    return await stress_service.create_stress_data(current_user.id, stress_data)

@router.get("/", response_model=List[StressDataResponse])
async def get_stress_data(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get user's stress data"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_user_stress_data(
        current_user.id, 
        skip=skip, 
        limit=limit,
        start_date=start_date,
        end_date=end_date
    )

@router.get("/summary", response_model=StressDataSummary)
async def get_stress_summary(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get stress data summary for specified days"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_stress_summary(current_user.id, days)

@router.get("/{entry_id}", response_model=StressDataResponse)
async def get_stress_entry(
    entry_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get specific stress data entry"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_stress_entry(entry_id, current_user.id)

@router.put("/{entry_id}", response_model=StressDataResponse)
async def update_stress_entry(
    entry_id: int,
    stress_update: StressDataUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update stress data entry"""
    stress_service = StressAnalysisService(db)
    return await stress_service.update_stress_entry(entry_id, current_user.id, stress_update)

@router.delete("/{entry_id}")
async def delete_stress_entry(
    entry_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete stress data entry"""
    stress_service = StressAnalysisService(db)
    return await stress_service.delete_stress_entry(entry_id, current_user.id)

@router.get("/alerts/", response_model=List[StressAlertResponse])
async def get_stress_alerts(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    is_acknowledged: Optional[bool] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get user's stress alerts"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_user_alerts(
        current_user.id,
        skip=skip,
        limit=limit,
        is_acknowledged=is_acknowledged
    )

@router.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Acknowledge stress alert"""
    stress_service = StressAnalysisService(db)
    return await stress_service.acknowledge_alert(alert_id, current_user.id)

@router.get("/analysis/trends")
async def get_stress_trends(
    days: int = Query(30, ge=7, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get stress trend analysis"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_stress_trends(current_user.id, days)

@router.get("/analysis/patterns")
async def get_stress_patterns(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get stress pattern analysis"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_stress_patterns(current_user.id)

# Admin endpoints
@router.get("/admin/all", response_model=List[StressDataResponse])
async def get_all_stress_data(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    user_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get all users' stress data (Admin only)"""
    stress_service = StressAnalysisService(db)
    return await stress_service.get_all_stress_data(
        skip=skip,
        limit=limit,
        user_id=user_id,
        start_date=start_date,
        end_date=end_date
    )