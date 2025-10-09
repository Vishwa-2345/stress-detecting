from sqlalchemy.orm import Session
from sqlalchemy import func, and_, desc
from fastapi import HTTPException, status
from typing import List, Optional
from datetime import datetime, date, timedelta
from app.models.stress_data import StressData, StressAlert
from app.models.user import User
from app.schemas.stress_data import (
    StressDataCreate, 
    StressDataUpdate, 
    StressDataSummary
)
import json

class StressAnalysisService:
    def __init__(self, db: Session):
        self.db = db

    async def create_stress_data(self, user_id: int, stress_data: StressDataCreate):
        """Create new stress data entry"""
        db_stress_data = StressData(
            user_id=user_id,
            stress_level=stress_data.stress_level,
            heart_rate=stress_data.heart_rate,
            blood_pressure_systolic=stress_data.blood_pressure_systolic,
            blood_pressure_diastolic=stress_data.blood_pressure_diastolic,
            sleep_hours=stress_data.sleep_hours,
            exercise_minutes=stress_data.exercise_minutes,
            mood_rating=stress_data.mood_rating,
            stress_factors=stress_data.stress_factors,
            notes=stress_data.notes,
            location=stress_data.location,
            weather_condition=stress_data.weather_condition,
            recorded_at=stress_data.recorded_at or datetime.utcnow()
        )
        
        self.db.add(db_stress_data)
        self.db.commit()
        self.db.refresh(db_stress_data)
        
        # Check for high stress levels and create alerts
        await self._check_stress_alerts(db_stress_data)
        
        return db_stress_data

    async def get_user_stress_data(
        self, 
        user_id: int, 
        skip: int = 0, 
        limit: int = 100,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ):
        """Get user's stress data with filters"""
        query = self.db.query(StressData).filter(StressData.user_id == user_id)
        
        if start_date:
            query = query.filter(StressData.recorded_at >= start_date)
        
        if end_date:
            end_datetime = datetime.combine(end_date, datetime.max.time())
            query = query.filter(StressData.recorded_at <= end_datetime)
        
        return query.order_by(desc(StressData.recorded_at)).offset(skip).limit(limit).all()

    async def get_stress_entry(self, entry_id: int, user_id: int):
        """Get specific stress data entry"""
        stress_entry = self.db.query(StressData).filter(
            StressData.id == entry_id,
            StressData.user_id == user_id
        ).first()
        
        if not stress_entry:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Stress data entry not found"
            )
        
        return stress_entry

    async def update_stress_entry(self, entry_id: int, user_id: int, stress_update: StressDataUpdate):
        """Update stress data entry"""
        stress_entry = await self.get_stress_entry(entry_id, user_id)
        
        update_data = stress_update.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            setattr(stress_entry, field, value)
        
        self.db.commit()
        self.db.refresh(stress_entry)
        
        return stress_entry

    async def delete_stress_entry(self, entry_id: int, user_id: int):
        """Delete stress data entry"""
        stress_entry = await self.get_stress_entry(entry_id, user_id)
        
        self.db.delete(stress_entry)
        self.db.commit()
        
        return {"message": "Stress data entry deleted successfully"}

    async def get_stress_summary(self, user_id: int, days: int = 30) -> StressDataSummary:
        """Get stress data summary for specified days"""
        start_date = datetime.utcnow() - timedelta(days=days)
        
        stress_data = self.db.query(StressData).filter(
            StressData.user_id == user_id,
            StressData.recorded_at >= start_date
        ).all()
        
        if not stress_data:
            return StressDataSummary(
                total_entries=0,
                avg_stress_level=0.0,
                max_stress_level=0.0,
                min_stress_level=0.0,
                last_entry_date=None
            )
        
        stress_levels = [entry.stress_level for entry in stress_data]
        
        return StressDataSummary(
            total_entries=len(stress_data),
            avg_stress_level=sum(stress_levels) / len(stress_levels),
            max_stress_level=max(stress_levels),
            min_stress_level=min(stress_levels),
            last_entry_date=max(entry.recorded_at for entry in stress_data)
        )

    async def get_user_alerts(
        self, 
        user_id: int, 
        skip: int = 0, 
        limit: int = 50,
        is_acknowledged: Optional[bool] = None
    ):
        """Get user's stress alerts"""
        query = self.db.query(StressAlert).filter(StressAlert.user_id == user_id)
        
        if is_acknowledged is not None:
            query = query.filter(StressAlert.is_acknowledged == is_acknowledged)
        
        return query.order_by(desc(StressAlert.created_at)).offset(skip).limit(limit).all()

    async def acknowledge_alert(self, alert_id: int, user_id: int):
        """Acknowledge stress alert"""
        alert = self.db.query(StressAlert).filter(
            StressAlert.id == alert_id,
            StressAlert.user_id == user_id
        ).first()
        
        if not alert:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Alert not found"
            )
        
        alert.is_acknowledged = True
        alert.acknowledged_by = user_id
        alert.acknowledged_at = datetime.utcnow()
        
        self.db.commit()
        
        return {"message": "Alert acknowledged successfully"}

    async def get_stress_trends(self, user_id: int, days: int = 30):
        """Get stress trend analysis"""
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # Get daily average stress levels
        daily_stress = self.db.query(
            func.date(StressData.recorded_at).label('date'),
            func.avg(StressData.stress_level).label('avg_stress')
        ).filter(
            StressData.user_id == user_id,
            StressData.recorded_at >= start_date
        ).group_by(func.date(StressData.recorded_at)).all()
        
        trends = [
            {
                "date": str(item.date),
                "avg_stress": round(float(item.avg_stress), 2)
            }
            for item in daily_stress
        ]
        
        return {"trends": trends}

    async def get_stress_patterns(self, user_id: int):
        """Get stress pattern analysis"""
        # Get stress data for pattern analysis
        stress_data = self.db.query(StressData).filter(
            StressData.user_id == user_id
        ).all()
        
        if not stress_data:
            return {"patterns": []}
        
        # Analyze patterns (simplified version)
        patterns = []
        
        # Time-based patterns
        hourly_stress = {}
        for entry in stress_data:
            hour = entry.recorded_at.hour
            if hour not in hourly_stress:
                hourly_stress[hour] = []
            hourly_stress[hour].append(entry.stress_level)
        
        # Find peak stress hours
        peak_hours = []
        for hour, levels in hourly_stress.items():
            if levels and sum(levels) / len(levels) > 7:  # High stress threshold
                peak_hours.append(hour)
        
        if peak_hours:
            patterns.append({
                "type": "time_pattern",
                "description": f"High stress typically occurs at hours: {', '.join(map(str, peak_hours))}",
                "data": peak_hours
            })
        
        return {"patterns": patterns}

    async def get_all_stress_data(
        self,
        skip: int = 0,
        limit: int = 100,
        user_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ):
        """Get all users' stress data (Admin only)"""
        query = self.db.query(StressData)
        
        if user_id:
            query = query.filter(StressData.user_id == user_id)
        
        if start_date:
            query = query.filter(StressData.recorded_at >= start_date)
        
        if end_date:
            end_datetime = datetime.combine(end_date, datetime.max.time())
            query = query.filter(StressData.recorded_at <= end_datetime)
        
        return query.order_by(desc(StressData.recorded_at)).offset(skip).limit(limit).all()

    async def _check_stress_alerts(self, stress_data: StressData):
        """Check for stress alerts and create them if necessary"""
        alert_level = None
        alert_type = None
        message = ""
        
        if stress_data.stress_level >= 9:
            alert_level = "critical"
            alert_type = "critical_stress"
            message = f"Critical stress level detected: {stress_data.stress_level}/10"
        elif stress_data.stress_level >= 7:
            alert_level = "high"
            alert_type = "high_stress"
            message = f"High stress level detected: {stress_data.stress_level}/10"
        
        if alert_level:
            alert = StressAlert(
                user_id=stress_data.user_id,
                stress_data_id=stress_data.id,
                alert_type=alert_type,
                alert_level=alert_level,
                message=message
            )
            
            self.db.add(alert)
            self.db.commit()