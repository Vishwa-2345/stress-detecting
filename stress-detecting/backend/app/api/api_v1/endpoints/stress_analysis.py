"""
Stress Analysis API endpoints
Camera-based stress detection and analysis
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.stress_data import StressData
from app.services.enhanced_stress_service import get_enhanced_stress_service
from app.utils.stress_analysis import (
    analyze_image_for_stress,
    get_stress_category,
    process_stress_data,
    save_stress_analysis_result,
    get_stress_history
)

router = APIRouter()

@router.post("/analyze-image")
async def analyze_stress_from_image(
    image: UploadFile = File(...),
    location: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Analyze stress level from uploaded image (camera capture)
    Uses Firebase for storage and enhanced analysis
    """
    # Validate image file
    if not image.content_type or not image.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )
    
    try:
        # Read image bytes
        image_bytes = await image.read()
        
        # Get enhanced stress service
        stress_service = get_enhanced_stress_service(db)
        
        # Analyze stress using Firebase service
        analysis_result = await stress_service.analyze_camera_stress(
            image_bytes, 
            str(current_user.id), 
            location
        )
        
        return {
            "success": True,
            "message": "Stress analysis completed",
            "data": analysis_result
        }
        
    except Exception as e:
        print(f"Error analyzing stress: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing image: {str(e)}"
        )

@router.post("/manual-entry")
async def manual_stress_entry(
    stress_level: float = Form(...),
    notes: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Manual stress level entry (for testing or manual input)
    """
    if not 0 <= stress_level <= 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stress level must be between 0 and 100"
        )
    
    try:
        # Process the data
        analysis_result = process_stress_data(stress_level)
        
        # Save to database
        stress_entry = StressData(
            user_id=current_user.id,
            stress_level=stress_level,
            stress_category=analysis_result['category'],
            source="manual",
            notes=notes,
            recommendations=analysis_result.get('recommendations', []),
            recorded_at=datetime.utcnow()
        )
        
        db.add(stress_entry)
        db.commit()
        db.refresh(stress_entry)
        
        return {
            "success": True,
            "message": "Stress level recorded",
            "data": {
                "stress_level": stress_level,
                "category": analysis_result['category'],
                "severity": analysis_result['severity'],
                "recommendations": analysis_result['recommendations']
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error recording stress data: {str(e)}"
        )

@router.get("/history")
async def get_user_stress_history(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user's stress history for the past N days
    """
    try:
        # Calculate date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # Get from database
        stress_entries = db.query(StressData).filter(
            StressData.user_id == current_user.id,
            StressData.recorded_at >= start_date,
            StressData.recorded_at <= end_date
        ).order_by(StressData.recorded_at.desc()).all()
        
        # Format the data
        history = []
        for entry in stress_entries:
            history.append({
                "id": entry.id,
                "stress_level": entry.stress_level,
                "category": entry.stress_category,
                "source": entry.source,
                "recorded_at": entry.recorded_at.isoformat(),
                "notes": entry.notes,
                "recommendations": entry.recommendations
            })
        
        return {
            "success": True,
            "data": {
                "history": history,
                "total_entries": len(history),
                "date_range": {
                    "start": start_date.isoformat(),
                    "end": end_date.isoformat()
                }
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving stress history: {str(e)}"
        )

@router.get("/analytics")
async def get_stress_analytics(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get stress analytics for the user
    """
    try:
        # Calculate date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # Get stress data
        stress_entries = db.query(StressData).filter(
            StressData.user_id == current_user.id,
            StressData.recorded_at >= start_date,
            StressData.recorded_at <= end_date
        ).all()
        
        if not stress_entries:
            return {
                "success": True,
                "data": {
                    "average_stress": 0,
                    "category_distribution": {"positive": 0, "neutral": 0, "negative": 0},
                    "trend": "no_data",
                    "total_entries": 0
                }
            }
        
        # Calculate analytics
        stress_levels = [entry.stress_level for entry in stress_entries]
        average_stress = sum(stress_levels) / len(stress_levels)
        
        # Category distribution
        categories = [entry.stress_category for entry in stress_entries]
        category_counts = {
            "positive": categories.count("positive"),
            "neutral": categories.count("neutral"),
            "negative": categories.count("negative")
        }
        
        # Trend calculation (simple)
        if len(stress_levels) >= 2:
            recent_avg = sum(stress_levels[:len(stress_levels)//2]) / (len(stress_levels)//2)
            older_avg = sum(stress_levels[len(stress_levels)//2:]) / (len(stress_levels) - len(stress_levels)//2)
            
            if recent_avg > older_avg + 5:
                trend = "increasing"
            elif recent_avg < older_avg - 5:
                trend = "decreasing"
            else:
                trend = "stable"
        else:
            trend = "insufficient_data"
        
        return {
            "success": True,
            "data": {
                "average_stress": round(average_stress, 2),
                "category_distribution": category_counts,
                "trend": trend,
                "total_entries": len(stress_entries),
                "latest_entry": {
                    "stress_level": stress_entries[0].stress_level,
                    "category": stress_entries[0].stress_category,
                    "recorded_at": stress_entries[0].recorded_at.isoformat()
                } if stress_entries else None
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error calculating analytics: {str(e)}"
        )

@router.get("/staff/analytics")
async def get_staff_stress_analytics(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get stress analytics for all students (staff/admin view)
    """
    # Check if user is staff or admin
    if current_user.user_type not in ["staff", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Staff or admin role required."
        )
    
    try:
        # Calculate date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # Get all student stress data
        stress_entries = db.query(StressData).join(User).filter(
            User.user_type == "student",
            StressData.recorded_at >= start_date,
            StressData.recorded_at <= end_date
        ).all()
        
        if not stress_entries:
            return {
                "success": True,
                "data": {
                    "total_students": 0,
                    "average_stress": 0,
                    "high_stress_students": [],
                    "category_distribution": {"positive": 0, "neutral": 0, "negative": 0},
                    "daily_trends": []
                }
            }
        
        # Group by student
        student_data = {}
        for entry in stress_entries:
            user_id = entry.user_id
            if user_id not in student_data:
                student_data[user_id] = {
                    "user": entry.user,
                    "entries": []
                }
            student_data[user_id]["entries"].append(entry)
        
        # Calculate student averages
        student_averages = []
        high_stress_students = []
        
        for user_id, data in student_data.items():
            entries = data["entries"]
            user = data["user"]
            
            avg_stress = sum(e.stress_level for e in entries) / len(entries)
            latest_category = entries[0].stress_category  # Most recent
            
            student_info = {
                "id": user.id,
                "name": user.full_name,
                "email": user.email,
                "department": user.department,
                "average_stress": round(avg_stress, 2),
                "latest_category": latest_category,
                "total_entries": len(entries),
                "latest_update": entries[0].recorded_at.isoformat()
            }
            
            student_averages.append(student_info)
            
            # High stress threshold
            if avg_stress >= 70:
                high_stress_students.append(student_info)
        
        # Overall statistics
        all_stress_levels = [entry.stress_level for entry in stress_entries]
        overall_average = sum(all_stress_levels) / len(all_stress_levels)
        
        # Category distribution
        categories = [entry.stress_category for entry in stress_entries]
        category_counts = {
            "positive": categories.count("positive"),
            "neutral": categories.count("neutral"),
            "negative": categories.count("negative")
        }
        
        return {
            "success": True,
            "data": {
                "total_students": len(student_data),
                "overall_average_stress": round(overall_average, 2),
                "high_stress_students": high_stress_students,
                "category_distribution": category_counts,
                "student_list": sorted(student_averages, key=lambda x: x["average_stress"], reverse=True),
                "total_entries": len(stress_entries)
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving staff analytics: {str(e)}"
        )

# ================== NEW FIREBASE-POWERED ENDPOINTS ==================

@router.get("/firebase/user-history/{user_id}")
async def get_firebase_user_history(
    user_id: str,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user stress history from Firebase
    """
    try:
        stress_service = get_enhanced_stress_service(db)
        history = await stress_service.get_user_stress_history(user_id, limit)
        
        return {
            "success": True,
            "data": {
                "user_id": user_id,
                "history": history,
                "total_entries": len(history)
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving Firebase history: {str(e)}"
        )

@router.get("/firebase/staff-analytics")
async def get_firebase_staff_analytics(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive staff analytics from Firebase
    """
    try:
        # Parse dates if provided
        parsed_date_from = None
        parsed_date_to = None
        
        if date_from:
            parsed_date_from = datetime.fromisoformat(date_from.replace('Z', '+00:00'))
        if date_to:
            parsed_date_to = datetime.fromisoformat(date_to.replace('Z', '+00:00'))
        
        stress_service = get_enhanced_stress_service(db)
        analytics = await stress_service.get_staff_analytics(parsed_date_from, parsed_date_to)
        
        return {
            "success": True,
            "data": analytics
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving Firebase analytics: {str(e)}"
        )

@router.get("/firebase/admin-dashboard")
async def get_firebase_admin_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive admin dashboard data from Firebase
    """
    try:
        stress_service = get_enhanced_stress_service(db)
        dashboard_data = await stress_service.get_admin_dashboard_data()
        
        return {
            "success": True,
            "data": dashboard_data
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving admin dashboard data: {str(e)}"
        )

@router.get("/firebase/real-time-monitoring")
async def get_real_time_monitoring(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get real-time stress monitoring data for live dashboard
    """
    try:
        stress_service = get_enhanced_stress_service(db)
        
        # Get recent data (last hour)
        from_time = datetime.utcnow() - timedelta(hours=1)
        recent_data = stress_service.firebase.get_all_stress_analytics(from_time)
        
        # Get high stress alerts
        alerts = stress_service.firebase.get_high_stress_alerts()
        
        # Get current statistics
        stats = stress_service.firebase.get_stress_statistics()
        
        return {
            "success": True,
            "data": {
                "recent_analyses": recent_data[:20],  # Last 20 analyses
                "active_alerts": alerts[:10],  # Top 10 alerts
                "statistics": stats,
                "timestamp": datetime.utcnow().isoformat()
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving real-time data: {str(e)}"
        )