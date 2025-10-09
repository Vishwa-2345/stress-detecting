# API Response Messages
API_MESSAGES = {
    "USER_CREATED": "User created successfully",
    "USER_UPDATED": "User updated successfully",
    "USER_DELETED": "User deleted successfully",
    "USER_NOT_FOUND": "User not found",
    "USER_ALREADY_EXISTS": "User already exists",
    "USER_ACTIVATED": "User activated successfully",
    "USER_DEACTIVATED": "User deactivated successfully",
    
    "LOGIN_SUCCESS": "Login successful",
    "LOGIN_FAILED": "Invalid credentials",
    "LOGOUT_SUCCESS": "Logout successful",
    "PASSWORD_CHANGED": "Password changed successfully",
    "PASSWORD_RESET_SENT": "Password reset link sent",
    "PASSWORD_RESET_SUCCESS": "Password reset successfully",
    "TOKEN_EXPIRED": "Token has expired",
    "INVALID_TOKEN": "Invalid token",
    
    "STRESS_DATA_CREATED": "Stress data entry created successfully",
    "STRESS_DATA_UPDATED": "Stress data entry updated successfully",
    "STRESS_DATA_DELETED": "Stress data entry deleted successfully",
    "STRESS_DATA_NOT_FOUND": "Stress data entry not found",
    
    "ALERT_ACKNOWLEDGED": "Alert acknowledged successfully",
    "ALERT_NOT_FOUND": "Alert not found",
    
    "ACCESS_DENIED": "Access denied",
    "INSUFFICIENT_PERMISSIONS": "Insufficient permissions",
    "VALIDATION_ERROR": "Validation error",
    "INTERNAL_ERROR": "Internal server error"
}

# User Types
USER_TYPES = {
    "ADMIN": "admin",
    "STAFF": "staff",
    "STUDENT": "student"
}

# Stress Levels
STRESS_LEVELS = {
    "LOW": {"min": 0, "max": 3, "label": "Low", "color": "#4CAF50"},
    "MODERATE": {"min": 3, "max": 6, "label": "Moderate", "color": "#FFC107"},
    "HIGH": {"min": 6, "max": 8, "label": "High", "color": "#FF9800"},
    "CRITICAL": {"min": 8, "max": 10, "label": "Critical", "color": "#F44336"}
}

# Alert Types
ALERT_TYPES = {
    "HIGH_STRESS": "high_stress",
    "CRITICAL_STRESS": "critical_stress",
    "PATTERN_DETECTED": "pattern_detected",
    "HEALTH_CONCERN": "health_concern"
}

# Alert Levels
ALERT_LEVELS = {
    "LOW": "low",
    "MEDIUM": "medium", 
    "HIGH": "high",
    "CRITICAL": "critical"
}

# Dashboard Chart Types
CHART_TYPES = {
    "LINE": "line",
    "BAR": "bar",
    "PIE": "pie",
    "DOUGHNUT": "doughnut",
    "AREA": "area"
}

# Time Periods
TIME_PERIODS = {
    "LAST_7_DAYS": 7,
    "LAST_30_DAYS": 30,
    "LAST_90_DAYS": 90,
    "LAST_YEAR": 365
}

# Stress Factors
STRESS_FACTORS = [
    "work_pressure",
    "academic_pressure",
    "financial_stress", 
    "relationship_issues",
    "health_concerns",
    "family_issues",
    "social_pressure",
    "sleep_deprivation",
    "time_management",
    "exam_stress",
    "job_search",
    "social_media",
    "news_anxiety",
    "weather",
    "traffic",
    "technology_issues",
    "isolation",
    "workload",
    "deadline_pressure",
    "other"
]

# Departments (Example - adjust based on your institution)
DEPARTMENTS = [
    "Computer Science",
    "Engineering",
    "Business Administration",
    "Medicine",
    "Law",
    "Arts and Sciences",
    "Psychology",
    "Education",
    "Nursing",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Other"
]

# File Upload Constants
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
ALLOWED_DOCUMENT_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"]

# Pagination Constants
DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 100
MIN_PAGE_SIZE = 1

# Rate Limiting
RATE_LIMIT_REQUESTS = 100
RATE_LIMIT_WINDOW = 3600  # 1 hour in seconds

# JWT Constants
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

# Password Requirements
PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_LENGTH = 128
PASSWORD_REQUIRE_UPPERCASE = True
PASSWORD_REQUIRE_LOWERCASE = True
PASSWORD_REQUIRE_DIGITS = True
PASSWORD_REQUIRE_SPECIAL_CHARS = True

# Email Templates
EMAIL_TEMPLATES = {
    "WELCOME": "welcome_email",
    "PASSWORD_RESET": "password_reset_email",
    "ALERT_NOTIFICATION": "alert_notification_email",
    "WEEKLY_REPORT": "weekly_report_email"
}

# Notification Types
NOTIFICATION_TYPES = {
    "EMAIL": "email",
    "SMS": "sms",
    "PUSH": "push",
    "IN_APP": "in_app"
}

# Chart Colors
CHART_COLORS = [
    "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF",
    "#FF9F40", "#FF6384", "#C9CBCF", "#4BC0C0", "#FF6384",
    "#8B5CF6", "#06D6A0", "#F59E0B", "#EF4444", "#3B82F6"
]

# Regular Expressions
REGEX_PATTERNS = {
    "EMAIL": r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
    "PHONE": r'^\+?[1-9]\d{9,14}$',
    "USERNAME": r'^[a-zA-Z0-9_]{3,20}$',
    "PASSWORD": r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]',
}

# Database Configuration
DATABASE_POOL_SIZE = 10
DATABASE_MAX_OVERFLOW = 20
DATABASE_POOL_TIMEOUT = 30

# Cache Configuration  
CACHE_TTL = 300  # 5 minutes
CACHE_PREFIX = "stress_detection:"

# Logging Configuration
LOG_LEVELS = {
    "DEBUG": "DEBUG",
    "INFO": "INFO", 
    "WARNING": "WARNING",
    "ERROR": "ERROR",
    "CRITICAL": "CRITICAL"
}

# API Versioning
API_VERSION = "v1"
API_PREFIX = f"/api/{API_VERSION}"

# Health Check
HEALTH_CHECK_TIMEOUT = 30