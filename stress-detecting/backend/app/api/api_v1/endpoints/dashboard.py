from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date
from app.core.database import get_db
from app.models.user import User
from app.schemas.dashboard import (
    DashboardResponse,
    StudentDashboardResponse,
    StaffDashboardResponse,
    DashboardFilter
)
from app.api.deps import get_current_active_user, get_current_admin_user
from app.services.dashboard_service import DashboardService

router = APIRouter()

@router.get("/admin", response_model=DashboardResponse)
async def get_admin_dashboard(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get admin dashboard data"""
    dashboard_service = DashboardService(db)
    return await dashboard_service.get_admin_dashboard(start_date, end_date)

@router.get("/student", response_model=StudentDashboardResponse)
async def get_student_dashboard(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get student dashboard data"""
    if current_user.user_type != "student":
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Student role required."
        )
    
    dashboard_service = DashboardService(db)
    return await dashboard_service.get_student_dashboard(current_user.id)

@router.get("/staff", response_model=StaffDashboardResponse)
async def get_staff_dashboard(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get staff dashboard data"""
    if current_user.user_type not in ["staff", "admin"]:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Staff or admin role required."
        )
    
    dashboard_service = DashboardService(db)
    return await dashboard_service.get_staff_dashboard(current_user.id, current_user.department)

@router.get("/stats/overview")
async def get_dashboard_overview(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get dashboard overview based on user role"""
    dashboard_service = DashboardService(db)
    
    if current_user.user_type == "admin":
        return await dashboard_service.get_admin_overview()
    elif current_user.user_type == "staff":
        return await dashboard_service.get_staff_overview(current_user.department)
    else:  # student
        return await dashboard_service.get_student_overview(current_user.id)

@router.get("/charts/stress-trends")
async def get_stress_trends_chart(
    days: int = Query(30, ge=7, le=365),
    user_type: Optional[str] = Query(None, regex="^(admin|staff|student)$"),
    department: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get stress trends chart data"""
    dashboard_service = DashboardService(db)
    
    # Permission check
    if current_user.user_type == "student":
        # Students can only view their own data
        return await dashboard_service.get_user_stress_trends(current_user.id, days)
    elif current_user.user_type == "staff":
        # Staff can view department data
        return await dashboard_service.get_department_stress_trends(
            current_user.department, days
        )
    else:  # admin
        # Admin can view all data with filters
        return await dashboard_service.get_filtered_stress_trends(
            days, user_type, department
        )

@router.get("/charts/stress-distribution")
async def get_stress_distribution_chart(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get stress level distribution chart"""
    dashboard_service = DashboardService(db)
    
    if current_user.user_type == "admin":
        return await dashboard_service.get_overall_stress_distribution()
    elif current_user.user_type == "staff":
        return await dashboard_service.get_department_stress_distribution(
            current_user.department
        )
    else:  # student
        return await dashboard_service.get_user_stress_distribution(current_user.id)

@router.get("/alerts/recent")
async def get_recent_alerts(
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get recent stress alerts"""
    dashboard_service = DashboardService(db)
    
    if current_user.user_type == "admin":
        return await dashboard_service.get_all_recent_alerts(limit)
    elif current_user.user_type == "staff":
        return await dashboard_service.get_department_recent_alerts(
            current_user.department, limit
        )
    else:  # student
        return await dashboard_service.get_user_recent_alerts(current_user.id, limit)

@router.get("/recommendations")
async def get_recommendations(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get personalized recommendations"""
    dashboard_service = DashboardService(db)
    return await dashboard_service.get_recommendations(current_user.id)