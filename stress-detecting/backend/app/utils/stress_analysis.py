"""
Stress analysis utilities for camera-based stress detection
Adapted from Agent_FullSystem
"""
import cv2
import numpy as np
from mtcnn import MTCNN
from PIL import Image
import io
import json
from datetime import datetime
from typing import Dict, List, Optional

# Initialize face detector
detector = MTCNN()

def calculate_stress(emotions: Dict[str, float]) -> float:
    """
    Calculate stress percentage from emotions.
    """
    if not emotions:
        return 0.0
    
    total = sum(emotions.values())
    if total == 0:
        return 0.0
    
    # Weighted stress calculation based on negative emotions
    fear = emotions.get('fear', 0)
    angry = emotions.get('angry', 0)
    disgust = emotions.get('disgust', 0)
    sad = emotions.get('sad', 0)
    
    stress_score = 0.3 * fear + 0.3 * angry + 0.2 * disgust + 0.2 * sad
    return (stress_score / total) * 100

def analyze_image_for_stress(image_bytes: bytes) -> float:
    """
    Take image bytes, detect face, analyze for stress.
    Returns stress percentage.
    """
    try:
        # Convert bytes to image
        image = Image.open(io.BytesIO(image_bytes))
        image_np = np.array(image)
        
        # Handle RGBA images
        if len(image_np.shape) == 3 and image_np.shape[2] == 4:
            image_np = cv2.cvtColor(image_np, cv2.COLOR_RGBA2RGB)
        
        # Convert to BGR for OpenCV
        rgb_image = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
    except Exception as e:
        print(f"Error processing image: {e}")
        return 0.0

    # Detect faces
    rgb_for_detection = cv2.cvtColor(rgb_image, cv2.COLOR_BGR2RGB)
    faces = detector.detect_faces(rgb_for_detection)
    
    if not faces:
        print("No faces detected")
        return 0.0

    # Take the largest face
    face = sorted(faces, key=lambda x: x['box'][2] * x['box'][3], reverse=True)[0]
    x, y, w, h = face['box']
    x, y = abs(x), abs(y)
    
    # Crop face
    face_crop = rgb_image[y:y+h, x:x+w]
    if face_crop.size == 0:
        return 0.0

    try:
        # Import DeepFace here to avoid startup issues if not installed
        from deepface import DeepFace
        
        # Analyze emotions
        analysis = DeepFace.analyze(
            face_crop, 
            actions=['emotion'], 
            enforce_detection=False, 
            silent=True
        )
        
        # Extract emotions
        if isinstance(analysis, list) and analysis:
            emotions = analysis[0]['emotion']
        elif isinstance(analysis, dict):
            emotions = analysis['emotion']
        else:
            emotions = {}
            
        stress_level = calculate_stress(emotions)
        print(f"Detected emotions: {emotions}")
        print(f"Calculated stress level: {stress_level}")
        
        return stress_level
        
    except Exception as e:
        print(f"Error analyzing emotions: {e}")
        return 0.0

def get_stress_category(stress_level: float) -> str:
    """
    Categorize stress level into positive/neutral/negative
    """
    if stress_level < 40:
        return "positive"
    elif stress_level < 70:
        return "neutral"
    else:
        return "negative"

def extract_keypoints(text: str) -> List[str]:
    """
    Simple keyword extraction for feedback analysis
    """
    keywords = [
        'exam', 'pressure', 'family', 'study', 'tired', 'bullying', 
        'project', 'stress', 'anxiety', 'worried', 'overwhelmed',
        'deadline', 'assignment', 'test', 'nervous', 'frustrated'
    ]
    
    text_lower = text.lower()
    found_keywords = [keyword for keyword in keywords if keyword in text_lower]
    return found_keywords

def process_stress_data(stress_level: float, emotions: Optional[Dict] = None) -> Dict:
    """
    Process stress data and return comprehensive analysis
    """
    category = get_stress_category(stress_level)
    
    # Determine severity and recommendations
    if stress_level < 30:
        severity = "low"
        recommendations = [
            "Maintain good study habits",
            "Continue regular exercise",
            "Keep balanced lifestyle"
        ]
    elif stress_level < 50:
        severity = "moderate"
        recommendations = [
            "Take regular breaks during study",
            "Practice relaxation techniques",
            "Maintain social connections"
        ]
    elif stress_level < 75:
        severity = "high"
        recommendations = [
            "Consider counseling support",
            "Practice stress management techniques",
            "Reduce workload if possible",
            "Speak with academic advisor"
        ]
    else:
        severity = "critical"
        recommendations = [
            "Seek immediate counseling support",
            "Contact mental health services",
            "Consider reducing academic load",
            "Inform academic advisor and family"
        ]
    
    return {
        "stress_level": stress_level,
        "category": category,
        "severity": severity,
        "recommendations": recommendations,
        "emotions": emotions or {},
        "timestamp": datetime.utcnow().isoformat()
    }

def save_stress_analysis_result(user_id: int, analysis_result: Dict, source: str = "camera"):
    """
    Save stress analysis result to a simple JSON file for demo purposes
    In production, this would save to the database
    """
    try:
        # Load existing results
        try:
            with open('stress_analysis_results.json', 'r') as f:
                results = json.load(f)
        except FileNotFoundError:
            results = []
        
        # Add new result
        result_entry = {
            "id": len(results) + 1,
            "user_id": user_id,
            "source": source,
            "timestamp": datetime.utcnow().isoformat(),
            **analysis_result
        }
        
        results.append(result_entry)
        
        # Save back to file
        with open('stress_analysis_results.json', 'w') as f:
            json.dump(results, f, indent=2, default=str)
            
        return result_entry
        
    except Exception as e:
        print(f"Error saving stress analysis result: {e}")
        return None

def get_stress_history(user_id: Optional[int] = None) -> List[Dict]:
    """
    Get stress analysis history for a user or all users
    """
    try:
        with open('stress_analysis_results.json', 'r') as f:
            results = json.load(f)
        
        if user_id:
            results = [r for r in results if r.get('user_id') == user_id]
        
        # Sort by timestamp (newest first)
        results.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
        
        return results
        
    except FileNotFoundError:
        return []
    except Exception as e:
        print(f"Error loading stress history: {e}")
        return []