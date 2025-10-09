from typing import Dict, Any, List, Optional
from datetime import datetime, date, timedelta
import secrets
import string

def generate_random_token(length: int = 32) -> str:
    """Generate a random token"""
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))

def format_datetime(dt: datetime) -> str:
    """Format datetime to string"""
    return dt.strftime("%Y-%m-%d %H:%M:%S")

def format_date(d: date) -> str:
    """Format date to string"""
    return d.strftime("%Y-%m-%d")

def parse_datetime(dt_str: str) -> Optional[datetime]:
    """Parse datetime string"""
    try:
        return datetime.strptime(dt_str, "%Y-%m-%d %H:%M:%S")
    except ValueError:
        try:
            return datetime.strptime(dt_str, "%Y-%m-%d")
        except ValueError:
            return None

def calculate_age(birth_date: date) -> int:
    """Calculate age from birth date"""
    today = date.today()
    return today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))

def get_stress_level_category(stress_level: float) -> str:
    """Get stress level category"""
    if stress_level < 3:
        return "low"
    elif stress_level < 6:
        return "moderate"
    elif stress_level < 8:
        return "high"
    else:
        return "critical"

def get_stress_level_color(stress_level: float) -> str:
    """Get color for stress level visualization"""
    if stress_level < 3:
        return "#4CAF50"  # Green
    elif stress_level < 6:
        return "#FFC107"  # Amber
    elif stress_level < 8:
        return "#FF9800"  # Orange
    else:
        return "#F44336"  # Red

def calculate_stress_trend(stress_data: List[float]) -> str:
    """Calculate stress trend from list of stress levels"""
    if len(stress_data) < 2:
        return "insufficient_data"
    
    # Simple trend calculation
    first_half = stress_data[:len(stress_data)//2]
    second_half = stress_data[len(stress_data)//2:]
    
    first_avg = sum(first_half) / len(first_half)
    second_avg = sum(second_half) / len(second_half)
    
    difference = second_avg - first_avg
    
    if difference > 0.5:
        return "increasing"
    elif difference < -0.5:
        return "decreasing"
    else:
        return "stable"

def paginate_results(items: List[Any], page: int = 1, per_page: int = 10) -> Dict[str, Any]:
    """Paginate a list of items"""
    total_items = len(items)
    total_pages = (total_items + per_page - 1) // per_page
    
    start_index = (page - 1) * per_page
    end_index = start_index + per_page
    
    paginated_items = items[start_index:end_index]
    
    return {
        "items": paginated_items,
        "page": page,
        "per_page": per_page,
        "total_items": total_items,
        "total_pages": total_pages,
        "has_next": page < total_pages,
        "has_prev": page > 1
    }

def mask_sensitive_data(data: str, mask_char: str = "*", visible_chars: int = 4) -> str:
    """Mask sensitive data like email or phone"""
    if len(data) <= visible_chars:
        return mask_char * len(data)
    
    if "@" in data:  # Email
        local, domain = data.split("@", 1)
        masked_local = local[:2] + mask_char * (len(local) - 2)
        return f"{masked_local}@{domain}"
    else:  # Phone or other
        return data[:visible_chars] + mask_char * (len(data) - visible_chars)

def get_time_of_day(dt: datetime) -> str:
    """Get time of day category"""
    hour = dt.hour
    if 5 <= hour < 12:
        return "morning"
    elif 12 <= hour < 17:
        return "afternoon"
    elif 17 <= hour < 21:
        return "evening"
    else:
        return "night"

def calculate_percentile(value: float, values: List[float]) -> float:
    """Calculate percentile of a value in a list"""
    if not values:
        return 0.0
    
    sorted_values = sorted(values)
    position = sum(1 for v in sorted_values if v < value)
    percentile = (position / len(sorted_values)) * 100
    
    return round(percentile, 2)

def generate_color_palette(count: int) -> List[str]:
    """Generate a color palette for charts"""
    base_colors = [
        "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF",
        "#FF9F40", "#FF6384", "#C9CBCF", "#4BC0C0", "#FF6384"
    ]
    
    if count <= len(base_colors):
        return base_colors[:count]
    
    # If we need more colors, repeat the pattern
    colors = []
    for i in range(count):
        colors.append(base_colors[i % len(base_colors)])
    
    return colors

def safe_divide(numerator: float, denominator: float, default: float = 0.0) -> float:
    """Safely divide two numbers"""
    try:
        if denominator == 0:
            return default
        return numerator / denominator
    except (TypeError, ZeroDivisionError):
        return default

def truncate_text(text: str, max_length: int = 100, suffix: str = "...") -> str:
    """Truncate text to specified length"""
    if len(text) <= max_length:
        return text
    return text[:max_length - len(suffix)] + suffix