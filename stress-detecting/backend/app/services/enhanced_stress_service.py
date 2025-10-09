from sqlalchemy.orm import Session
from sqlalchemy import func, and_, desc
from fastapi import HTTPException, status
from typing import List, Optional, Dict, Any
from datetime import datetime, date, timedelta
import json
import uuid

from app.models.stress_data import StressData, StressAlert
from app.models.user import User
from app.schemas.stress_data import (
    StressDataCreate, 
    StressDataUpdate, 
    StressDataSummary
)
from app.services.firebase_service import firebase_service
from app.utils.stress_analysis import analyze_image_for_stress

class EnhancedStressAnalysisService:
    def __init__(self, db: Session):
        self.db = db
        self.firebase = firebase_service

    async def analyze_camera_stress(self, image_data: bytes, user_id: str, location: str = None) -> Dict[str, Any]:
        """Analyze stress from camera image and store results"""
        try:
            # Analyze stress from image
            analysis_result = analyze_image_for_stress(image_data)
            
            if not analysis_result:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Could not analyze image for stress detection"
                )
            
            # Prepare data for storage
            stress_data = {
                'user_id': user_id,
                'analysis_id': str(uuid.uuid4()),
                'stress_level': analysis_result.get('stress_level', 0),
                'emotions': analysis_result.get('emotions', {}),
                'dominant_emotion': analysis_result.get('dominant_emotion', 'neutral'),
                'confidence': analysis_result.get('confidence', 0),
                'stress_category': self._categorize_stress(analysis_result.get('stress_level', 0)),
                'recommendations': self._generate_recommendations(analysis_result.get('stress_level', 0)),
                'analysis_source': 'camera',
                'location': location,
                'timestamp': datetime.utcnow(),
                'face_detected': analysis_result.get('face_detected', False),
                'image_quality': analysis_result.get('image_quality', 'unknown')
            }
            
            # Store in Firebase
            firebase_id = self.firebase.store_stress_data(user_id, stress_data)
            
            # Also store in local SQLAlchemy DB for backup
            await self._store_local_backup(stress_data)
            
            # Check for high stress alerts
            if stress_data['stress_level'] > 75:
                await self._create_stress_alert(user_id, stress_data)
            
            # Add Firebase ID to response
            stress_data['firebase_id'] = firebase_id
            
            return stress_data
            
        except Exception as e:
            print(f"Error in camera stress analysis: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error analyzing stress: {str(e)}"
            )
    
    async def get_user_stress_history(self, user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get user's stress analysis history from Firebase"""
        try:
            return self.firebase.get_user_stress_history(user_id, limit)
        except Exception as e:
            print(f"Error getting stress history: {e}")
            return []
    
    async def get_staff_analytics(self, date_from: datetime = None, date_to: datetime = None) -> Dict[str, Any]:
        """Get comprehensive analytics for staff dashboard"""
        try:
            # Get data from Firebase
            all_data = self.firebase.get_all_stress_analytics(date_from, date_to)
            
            if not all_data:
                return {
                    'total_students': 0,
                    'high_stress_count': 0,
                    'average_stress': 0,
                    'stress_distribution': {},
                    'emotion_distribution': {},
                    'recent_alerts': [],
                    'hourly_data': []
                }
            
            # Process analytics
            total_students = len(set(item.get('user_id') for item in all_data))
            high_stress_count = len([item for item in all_data if item.get('stress_level', 0) > 75])
            average_stress = sum(item.get('stress_level', 0) for item in all_data) / len(all_data)
            
            # Stress distribution
            stress_distribution = {
                'low': len([item for item in all_data if item.get('stress_level', 0) < 30]),
                'medium': len([item for item in all_data if 30 <= item.get('stress_level', 0) <= 75]),
                'high': len([item for item in all_data if item.get('stress_level', 0) > 75])
            }
            
            # Emotion distribution
            emotion_counts = {}
            for item in all_data:
                emotion = item.get('dominant_emotion', 'unknown')
                emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
            
            # Recent high stress alerts
            recent_alerts = self.firebase.get_high_stress_alerts()
            
            # Hourly data for charts
            hourly_data = self._process_hourly_data(all_data)
            
            return {
                'total_students': total_students,
                'high_stress_count': high_stress_count,
                'average_stress': round(average_stress, 2),
                'stress_distribution': stress_distribution,
                'emotion_distribution': emotion_counts,
                'recent_alerts': recent_alerts[:10],  # Last 10 alerts
                'hourly_data': hourly_data,
                'last_updated': datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error getting staff analytics: {e}")
            return {}
    
    async def get_admin_dashboard_data(self) -> Dict[str, Any]:
        """Get comprehensive data for admin dashboard"""
        try:
            # Get overall statistics
            stats = self.firebase.get_stress_statistics()
            
            # Get recent analytics
            analytics = await self.get_staff_analytics()
            
            # Get high stress alerts
            alerts = self.firebase.get_high_stress_alerts()
            
            return {
                'statistics': stats,
                'analytics': analytics,
                'high_stress_alerts': alerts,
                'system_status': 'operational',
                'last_updated': datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error getting admin dashboard data: {e}")
            return {}
    
    def _categorize_stress(self, stress_level: float) -> str:
        """Categorize stress level"""
        if stress_level < 30:
            return "low"
        elif stress_level <= 75:
            return "medium"
        else:
            return "high"
    
    def _generate_recommendations(self, stress_level: float) -> List[str]:
        """Generate stress management recommendations"""
        if stress_level < 30:
            return [
                "Keep up the good work!",
                "Continue your current stress management practices",
                "Consider maintaining regular exercise routine"
            ]
        elif stress_level <= 75:
            return [
                "Practice deep breathing exercises",
                "Take short breaks during work",
                "Consider mindfulness or meditation",
                "Ensure adequate sleep (7-9 hours)"
            ]
        else:
            return [
                "Immediate stress relief needed - take a break",
                "Practice progressive muscle relaxation",
                "Consider speaking with a counselor",
                "Remove yourself from stressful environment if possible",
                "Contact support services if stress persists"
            ]
    
    async def _store_local_backup(self, stress_data: Dict[str, Any]):
        """Store stress data in local SQLAlchemy database as backup"""
        try:
            # Convert to SQLAlchemy model format
            db_stress_data = StressData(
                user_id=int(stress_data.get('user_id', 0)),  # Convert to int for SQLAlchemy
                stress_level=stress_data.get('stress_level', 0),
                analysis_source=stress_data.get('analysis_source', 'camera'),
                emotions=json.dumps(stress_data.get('emotions', {})),
                recommendations=json.dumps(stress_data.get('recommendations', [])),
                location=stress_data.get('location'),
                recorded_at=stress_data.get('timestamp', datetime.utcnow())
            )
            
            self.db.add(db_stress_data)
            self.db.commit()
            
        except Exception as e:
            print(f"Error storing local backup: {e}")
    
    async def _create_stress_alert(self, user_id: str, stress_data: Dict[str, Any]):
        """Create stress alert for high stress levels"""
        try:
            alert_data = {
                'user_id': user_id,
                'stress_level': stress_data.get('stress_level'),
                'alert_type': 'high_stress',
                'message': f"High stress level detected: {stress_data.get('stress_level')}%",
                'recommendations': stress_data.get('recommendations', []),
                'location': stress_data.get('location'),
                'timestamp': datetime.utcnow(),
                'resolved': False
            }
            
            # Store alert in Firebase
            self.firebase.db.collection('stress_alerts').add(alert_data)
            
        except Exception as e:
            print(f"Error creating stress alert: {e}")
    
    def _process_hourly_data(self, data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process data for hourly stress level charts"""
        hourly_data = {}
        
        for item in data:
            timestamp = item.get('timestamp')
            if isinstance(timestamp, datetime):
                hour = timestamp.hour
                if hour not in hourly_data:
                    hourly_data[hour] = {'total': 0, 'count': 0}
                
                hourly_data[hour]['total'] += item.get('stress_level', 0)
                hourly_data[hour]['count'] += 1
        
        # Convert to list format for charts
        result = []
        for hour in range(24):
            if hour in hourly_data:
                avg_stress = hourly_data[hour]['total'] / hourly_data[hour]['count']
                result.append({
                    'hour': hour,
                    'average_stress': round(avg_stress, 2),
                    'count': hourly_data[hour]['count']
                })
            else:
                result.append({
                    'hour': hour,
                    'average_stress': 0,
                    'count': 0
                })
        
        return result

def get_enhanced_stress_service(db: Session) -> EnhancedStressAnalysisService:
    """Dependency to get enhanced stress analysis service"""
    return EnhancedStressAnalysisService(db)