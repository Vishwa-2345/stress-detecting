from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class DashboardStats(BaseModel):
    total_users: int
    total_students: int
    total_staff: int
    active_users: int
    total_stress_entries: int
    high_stress_alerts: int
    avg_stress_level: float
    stress_trend: str  # "increasing", "decreasing", "stable"

class ChartData(BaseModel):
    labels: List[str]
    datasets: List[Dict[str, Any]]

class BarChartData(ChartData):
    title: str = "Stress Levels by Category"

class LineChartData(ChartData):
    title: str = "Stress Trend Over Time"

class PieChartData(BaseModel):
    labels: List[str]
    data: List[float]
    title: str = "Stress Distribution"

class DashboardResponse(BaseModel):
    stats: DashboardStats
    bar_chart: BarChartData
    line_chart: LineChartData
    pie_chart: PieChartData
    recent_alerts: List[Dict[str, Any]]
    top_stress_factors: List[Dict[str, Any]]
    recent_requests: Optional[List[Dict[str, Any]]] = []
    request_summary: Optional[Dict[str, Any]] = {}

class StudentDashboardResponse(BaseModel):
    personal_stats: Dict[str, Any]
    stress_history: LineChartData
    monthly_summary: Dict[str, Any]
    recommendations: List[str]
    recent_entries: List[Dict[str, Any]]

class StaffDashboardResponse(BaseModel):
    department_stats: Dict[str, Any]
    student_alerts: List[Dict[str, Any]]
    stress_trends: LineChartData
    department_comparison: BarChartData
    action_items: List[Dict[str, Any]]

class DateRangeFilter(BaseModel):
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class DashboardFilter(BaseModel):
    date_range: Optional[DateRangeFilter] = None
    user_type: Optional[str] = None
    department: Optional[str] = None
    stress_level_min: Optional[float] = None
    stress_level_max: Optional[float] = None