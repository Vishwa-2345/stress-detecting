from pydantic import BaseModel, ValidationError
from typing import Dict, Any, List
import re

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))

def validate_phone_number(phone: str) -> bool:
    """Validate phone number format"""
    # Remove spaces, dashes, and parentheses
    clean_phone = re.sub(r'[\s\-\(\)]', '', phone)
    # Check if it's a valid phone number (10-15 digits)
    return bool(re.match(r'^\+?[1-9]\d{9,14}$', clean_phone))

def validate_password_strength(password: str) -> Dict[str, Any]:
    """Validate password strength"""
    errors = []
    
    if len(password) < 8:
        errors.append("Password must be at least 8 characters long")
    
    if not re.search(r'[A-Z]', password):
        errors.append("Password must contain at least one uppercase letter")
    
    if not re.search(r'[a-z]', password):
        errors.append("Password must contain at least one lowercase letter")
    
    if not re.search(r'\d', password):
        errors.append("Password must contain at least one digit")
    
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        errors.append("Password must contain at least one special character")
    
    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "strength": "strong" if len(errors) == 0 else "weak"
    }

def validate_stress_level(level: float) -> bool:
    """Validate stress level is within acceptable range"""
    return 0.0 <= level <= 10.0

def validate_user_type(user_type: str) -> bool:
    """Validate user type"""
    return user_type in ["admin", "staff", "student"]

def validate_json_string(json_str: str) -> bool:
    """Validate if string is valid JSON"""
    try:
        import json
        json.loads(json_str)
        return True
    except (json.JSONDecodeError, TypeError):
        return False

class StressFactorsValidator:
    """Validator for stress factors"""
    
    VALID_FACTORS = [
        "work_pressure",
        "academic_pressure", 
        "financial_stress",
        "relationship_issues",
        "health_concerns",
        "family_issues",
        "social_pressure",
        "sleep_deprivation",
        "time_management",
        "other"
    ]
    
    @classmethod
    def validate(cls, factors: List[str]) -> Dict[str, Any]:
        """Validate stress factors list"""
        errors = []
        
        for factor in factors:
            if factor not in cls.VALID_FACTORS:
                errors.append(f"Invalid stress factor: {factor}")
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors,
            "valid_factors": [f for f in factors if f in cls.VALID_FACTORS]
        }

def sanitize_input(text: str, max_length: int = 1000) -> str:
    """Sanitize user input"""
    if not text:
        return ""
    
    # Remove potential XSS content
    sanitized = re.sub(r'<[^>]*>', '', text)
    
    # Limit length
    if len(sanitized) > max_length:
        sanitized = sanitized[:max_length]
    
    # Strip whitespace
    return sanitized.strip()

def validate_date_range(start_date, end_date) -> Dict[str, Any]:
    """Validate date range"""
    from datetime import datetime, date
    
    errors = []
    
    # Convert strings to date objects if needed
    if isinstance(start_date, str):
        try:
            start_date = datetime.strptime(start_date, '%Y-%m-%d').date()
        except ValueError:
            errors.append("Invalid start date format. Use YYYY-MM-DD")
    
    if isinstance(end_date, str):
        try:
            end_date = datetime.strptime(end_date, '%Y-%m-%d').date()
        except ValueError:
            errors.append("Invalid end date format. Use YYYY-MM-DD")
    
    # Check if start date is before end date
    if start_date and end_date and start_date > end_date:
        errors.append("Start date must be before end date")
    
    # Check if dates are not in the future
    today = date.today()
    if start_date and start_date > today:
        errors.append("Start date cannot be in the future")
    
    if end_date and end_date > today:
        errors.append("End date cannot be in the future")
    
    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "start_date": start_date,
        "end_date": end_date
    }