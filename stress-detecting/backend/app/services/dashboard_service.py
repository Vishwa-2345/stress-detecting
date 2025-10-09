from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from typing import Optional, List, Dict, Any
from datetime import datetime, date, timedelta
from app.models.user import User
from app.models.stress_data import StressData, StressAlert
from app.models.request import Request, RequestStatus, RequestType
from app.schemas.dashboard import (
    DashboardStats,
    BarChartData,
    LineChartData,
    PieChartData,
    DashboardResponse,
    StudentDashboardResponse,
    StaffDashboardResponse
)

class DashboardService:
    def __init__(self, db: Session):
        self.db = db

    async def get_admin_dashboard(
        self, 
        start_date: Optional[date] = None, 
        end_date: Optional[date] = None
    ) -> DashboardResponse:
        """Get admin dashboard data"""
        # Default to last 30 days if no date range provided
        if not start_date:
            start_date = datetime.utcnow().date() - timedelta(days=30)
        if not end_date:
            end_date = datetime.utcnow().date()
        
        # Get basic stats
        stats = await self._get_admin_stats(start_date, end_date)
        
        # Get chart data
        bar_chart = await self._get_stress_by_department_chart()
        line_chart = await self._get_stress_trends_chart(start_date, end_date)
        pie_chart = await self._get_stress_distribution_chart()
        
        # Get recent alerts
        recent_alerts = await self._get_recent_alerts_data(limit=10)
        
        # Get top stress factors
        top_stress_factors = await self._get_top_stress_factors()
        
        # Get recent requests
        recent_requests = await self._get_recent_requests_data(limit=10)
        
        # Get request summary
        request_summary = await self._get_request_summary_data()
        
        return DashboardResponse(
            stats=stats,
            bar_chart=bar_chart,
            line_chart=line_chart,
            pie_chart=pie_chart,
            recent_alerts=recent_alerts,
            top_stress_factors=top_stress_factors,
            recent_requests=recent_requests,
            request_summary=request_summary
        )

    async def get_student_dashboard(self, user_id: int) -> StudentDashboardResponse:
        """Get student dashboard data"""
        # Get personal stats
        personal_stats = await self._get_student_personal_stats(user_id)
        
        # Get stress history
        stress_history = await self._get_student_stress_history(user_id)
        
        # Get monthly summary
        monthly_summary = await self._get_student_monthly_summary(user_id)
        
        # Get recommendations
        recommendations = await self._get_student_recommendations(user_id)
        
        # Get recent entries
        recent_entries = await self._get_student_recent_entries(user_id)
        
        return StudentDashboardResponse(
            personal_stats=personal_stats,
            stress_history=stress_history,
            monthly_summary=monthly_summary,
            recommendations=recommendations,
            recent_entries=recent_entries
        )

    async def get_staff_dashboard(self, user_id: int, department: Optional[str]) -> StaffDashboardResponse:
        """Get staff dashboard data"""
        # Get department stats
        department_stats = await self._get_department_stats(department)
        
        # Get student alerts in department
        student_alerts = await self._get_department_alerts(department)
        
        # Get stress trends for department
        stress_trends = await self._get_department_stress_trends(department)
        
        # Get department comparison
        department_comparison = await self._get_department_comparison()
        
        # Get action items
        action_items = await self._get_staff_action_items(department)
        
        return StaffDashboardResponse(
            department_stats=department_stats,
            student_alerts=student_alerts,
            stress_trends=stress_trends,
            department_comparison=department_comparison,
            action_items=action_items
        )

    async def _get_admin_stats(self, start_date: date, end_date: date) -> DashboardStats:
        """Get admin dashboard statistics"""
        # Total users
        total_users = self.db.query(User).count()
        total_students = self.db.query(User).filter(User.user_type == "student").count()
        total_staff = self.db.query(User).filter(User.user_type == "staff").count()
        active_users = self.db.query(User).filter(User.is_active == True).count()
        
        # Stress data stats
        start_datetime = datetime.combine(start_date, datetime.min.time())
        end_datetime = datetime.combine(end_date, datetime.max.time())
        
        total_stress_entries = self.db.query(StressData).filter(
            StressData.recorded_at >= start_datetime,
            StressData.recorded_at <= end_datetime
        ).count()
        
        high_stress_alerts = self.db.query(StressAlert).filter(
            StressAlert.alert_level.in_(["high", "critical"]),
            StressAlert.created_at >= start_datetime,
            StressAlert.created_at <= end_datetime
        ).count()
        
        # Average stress level
        avg_stress_result = self.db.query(func.avg(StressData.stress_level)).filter(
            StressData.recorded_at >= start_datetime,
            StressData.recorded_at <= end_datetime
        ).scalar()
        avg_stress_level = float(avg_stress_result) if avg_stress_result else 0.0
        
        # Stress trend (simplified)
        stress_trend = "stable"  # This would need more complex calculation
        
        return DashboardStats(
            total_users=total_users,
            total_students=total_students,
            total_staff=total_staff,
            active_users=active_users,
            total_stress_entries=total_stress_entries,
            high_stress_alerts=high_stress_alerts,
            avg_stress_level=round(avg_stress_level, 2),
            stress_trend=stress_trend
        )

    async def _get_stress_by_department_chart(self) -> BarChartData:
        """Get stress levels by department chart"""
        # Get average stress by department
        dept_stress = self.db.query(
            User.department,
            func.avg(StressData.stress_level).label('avg_stress')
        ).join(StressData).filter(
            User.department.isnot(None)
        ).group_by(User.department).all()
        
        labels = [item.department for item in dept_stress]
        data = [round(float(item.avg_stress), 2) for item in dept_stress]
        
        return BarChartData(
            labels=labels,
            datasets=[
                {
                    "label": "Average Stress Level",
                    "data": data,
                    "backgroundColor": ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"]
                }
            ],
            title="Average Stress Levels by Department"
        )

    async def _get_stress_trends_chart(self, start_date: date, end_date: date) -> LineChartData:
        """Get stress trends over time chart"""
        start_datetime = datetime.combine(start_date, datetime.min.time())
        end_datetime = datetime.combine(end_date, datetime.max.time())
        
        # Get daily average stress levels
        daily_stress = self.db.query(
            func.date(StressData.recorded_at).label('date'),
            func.avg(StressData.stress_level).label('avg_stress')
        ).filter(
            StressData.recorded_at >= start_datetime,
            StressData.recorded_at <= end_datetime
        ).group_by(func.date(StressData.recorded_at)).order_by('date').all()
        
        labels = [str(item.date) for item in daily_stress]
        data = [round(float(item.avg_stress), 2) for item in daily_stress]
        
        return LineChartData(
            labels=labels,
            datasets=[
                {
                    "label": "Average Stress Level",
                    "data": data,
                    "borderColor": "#FF6384",
                    "backgroundColor": "rgba(255, 99, 132, 0.2)",
                    "fill": True
                }
            ],
            title="Stress Trends Over Time"
        )

    async def _get_stress_distribution_chart(self) -> PieChartData:
        """Get stress level distribution chart"""
        # Define stress level ranges
        low_stress = self.db.query(StressData).filter(StressData.stress_level < 4).count()
        medium_stress = self.db.query(StressData).filter(
            and_(StressData.stress_level >= 4, StressData.stress_level < 7)
        ).count()
        high_stress = self.db.query(StressData).filter(StressData.stress_level >= 7).count()
        
        return PieChartData(
            labels=["Low Stress (0-3)", "Medium Stress (4-6)", "High Stress (7-10)"],
            data=[low_stress, medium_stress, high_stress],
            title="Stress Level Distribution"
        )

    async def _get_recent_alerts_data(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get recent alerts data"""
        alerts = self.db.query(StressAlert).join(User).order_by(
            desc(StressAlert.created_at)
        ).limit(limit).all()
        
        return [
            {
                "id": alert.id,
                "user_name": alert.user.full_name,
                "alert_type": alert.alert_type,
                "alert_level": alert.alert_level,
                "message": alert.message,
                "created_at": alert.created_at.isoformat(),
                "is_acknowledged": alert.is_acknowledged
            }
            for alert in alerts
        ]

    async def _get_top_stress_factors(self) -> List[Dict[str, Any]]:
        """Get top stress factors"""
        # This is a simplified version - in reality, you'd parse JSON stress_factors
        return [
            {"factor": "Academic Pressure", "count": 45, "percentage": 35.2},
            {"factor": "Work Load", "count": 38, "percentage": 29.7},
            {"factor": "Time Management", "count": 32, "percentage": 25.0},
            {"factor": "Financial Stress", "count": 13, "percentage": 10.1}
        ]

    async def _get_student_personal_stats(self, user_id: int) -> Dict[str, Any]:
        """Get student personal statistics"""
        # Get stress data for last 30 days
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        recent_entries = self.db.query(StressData).filter(
            StressData.user_id == user_id,
            StressData.recorded_at >= thirty_days_ago
        ).all()
        
        if not recent_entries:
            return {
                "total_entries": 0,
                "avg_stress_level": 0,
                "trend": "no_data",
                "last_entry": None
            }
        
        stress_levels = [entry.stress_level for entry in recent_entries]
        
        return {
            "total_entries": len(recent_entries),
            "avg_stress_level": round(sum(stress_levels) / len(stress_levels), 2),
            "max_stress": max(stress_levels),
            "min_stress": min(stress_levels),
            "trend": "stable",  # Simplified
            "last_entry": max(entry.recorded_at for entry in recent_entries).isoformat()
        }

    async def _get_student_stress_history(self, user_id: int) -> LineChartData:
        """Get student stress history chart"""
        # Get last 30 days of data
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        daily_stress = self.db.query(
            func.date(StressData.recorded_at).label('date'),
            func.avg(StressData.stress_level).label('avg_stress')
        ).filter(
            StressData.user_id == user_id,
            StressData.recorded_at >= thirty_days_ago
        ).group_by(func.date(StressData.recorded_at)).order_by('date').all()
        
        labels = [str(item.date) for item in daily_stress]
        data = [round(float(item.avg_stress), 2) for item in daily_stress]
        
        return LineChartData(
            labels=labels,
            datasets=[
                {
                    "label": "Your Stress Level",
                    "data": data,
                    "borderColor": "#36A2EB",
                    "backgroundColor": "rgba(54, 162, 235, 0.2)",
                    "fill": True
                }
            ],
            title="Your Stress History (Last 30 Days)"
        )

    async def _get_student_monthly_summary(self, user_id: int) -> Dict[str, Any]:
        """Get student monthly summary"""
        # This is a placeholder - implement based on requirements
        return {
            "current_month": "October 2025",
            "entries_this_month": 15,
            "avg_stress_this_month": 5.2,
            "improvement_from_last_month": 0.8
        }

    async def _get_student_recommendations(self, user_id: int) -> List[str]:
        """Get personalized recommendations for student"""
        # This would be based on AI/ML analysis of stress patterns
        return [
            "Consider taking short breaks every 2 hours during study sessions",
            "Your stress levels are higher on weekdays - try stress-relief activities",
            "Regular sleep schedule could help reduce stress levels",
            "Physical exercise 3 times a week may improve your stress management"
        ]

    async def _get_student_recent_entries(self, user_id: int) -> List[Dict[str, Any]]:
        """Get student's recent stress entries"""
        entries = self.db.query(StressData).filter(
            StressData.user_id == user_id
        ).order_by(desc(StressData.recorded_at)).limit(5).all()
        
        return [
            {
                "id": entry.id,
                "stress_level": entry.stress_level,
                "recorded_at": entry.recorded_at.isoformat(),
                "mood_rating": entry.mood_rating,
                "notes": entry.notes
            }
            for entry in entries
        ]

    # Additional methods for staff dashboard would be implemented here
    async def _get_department_stats(self, department: Optional[str]) -> Dict[str, Any]:
        """Get department statistics"""
        # Placeholder implementation
        return {"department": department, "student_count": 0, "avg_stress": 0}

    async def _get_department_alerts(self, department: Optional[str]) -> List[Dict[str, Any]]:
        """Get department alerts"""
        # Placeholder implementation
        return []

    async def _get_department_stress_trends(self, department: Optional[str]) -> LineChartData:
        """Get department stress trends"""
        # Placeholder implementation
        return LineChartData(labels=[], datasets=[], title="Department Stress Trends")

    async def _get_department_comparison(self) -> BarChartData:
        """Get department comparison chart"""
        # Placeholder implementation
        return BarChartData(labels=[], datasets=[], title="Department Comparison")

    async def _get_staff_action_items(self, department: Optional[str]) -> List[Dict[str, Any]]:
        """Get staff action items"""
        # Placeholder implementation
        return []

    async def _get_recent_requests_data(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get recent requests for admin dashboard"""
        requests = self.db.query(Request).join(User, Request.requester_id == User.id)\
            .order_by(desc(Request.created_at))\
            .limit(limit)\
            .all()
        
        return [
            {
                "id": request.id,
                "title": request.title,
                "status": request.status.value,
                "request_type": request.request_type.value,
                "priority": request.priority,
                "requester_name": request.requester.full_name,
                "requester_department": request.requester.department,
                "created_at": request.created_at,
                "deadline": request.deadline
            }
            for request in requests
        ]

    async def _get_request_summary_data(self) -> Dict[str, Any]:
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
        
        # Get requests by type
        resource_requests = self.db.query(Request).filter(
            Request.request_type == RequestType.RESOURCE_REQUEST
        ).count()
        
        # Get urgent requests
        urgent_requests = self.db.query(Request).filter(
            Request.priority == "urgent"
        ).count()
        
        return {
            "total_requests": total_requests,
            "pending_requests": pending_requests,
            "approved_requests": approved_requests,
            "rejected_requests": rejected_requests,
            "in_review_requests": in_review_requests,
            "urgent_requests": urgent_requests,
            "resource_requests": resource_requests
        }