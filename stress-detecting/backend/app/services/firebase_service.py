import os
import json
import firebase_admin
from firebase_admin import credentials, firestore
from typing import Dict, List, Optional, Any
from datetime import datetime
from app.core.config import settings

class FirebaseService:
    def __init__(self):
        self.db = None
        self._initialize_firebase()
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK"""
        try:
            # Check if Firebase is already initialized
            if not firebase_admin._apps:
                # Path to service account key
                service_account_path = os.path.join(
                    os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 
                    "serviceaccountkey.json"
                )
                
                if os.path.exists(service_account_path):
                    cred = credentials.Certificate(service_account_path)
                    firebase_admin.initialize_app(cred)
                    print("✅ Firebase initialized successfully")
                else:
                    print("❌ Service account key not found")
                    return
            
            # Initialize Firestore
            self.db = firestore.client()
            print("✅ Firestore client initialized")
            
        except Exception as e:
            print(f"❌ Error initializing Firebase: {e}")
            self.db = None
    
    def store_stress_data(self, user_id: str, stress_data: Dict[str, Any]) -> Optional[str]:
        """Store stress analysis data to Firestore"""
        if not self.db:
            return None
            
        try:
            # Add timestamp
            stress_data['timestamp'] = datetime.utcnow()
            stress_data['created_at'] = firestore.SERVER_TIMESTAMP
            
            # Store in 'stress_analysis' collection
            doc_ref = self.db.collection('stress_analysis').add(stress_data)
            
            # Also store in user's personal collection for quick access
            user_doc_ref = self.db.collection('users').document(user_id).collection('stress_data').add(stress_data)
            
            return doc_ref[1].id
            
        except Exception as e:
            print(f"❌ Error storing stress data: {e}")
            return None
    
    def get_user_stress_history(self, user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get stress analysis history for a user"""
        if not self.db:
            return []
            
        try:
            docs = (self.db.collection('users')
                   .document(user_id)
                   .collection('stress_data')
                   .order_by('timestamp', direction=firestore.Query.DESCENDING)
                   .limit(limit)
                   .stream())
            
            results = []
            for doc in docs:
                data = doc.to_dict()
                data['id'] = doc.id
                results.append(data)
                
            return results
            
        except Exception as e:
            print(f"❌ Error getting stress history: {e}")
            return []
    
    def get_all_stress_analytics(self, date_from: Optional[datetime] = None, 
                                date_to: Optional[datetime] = None) -> List[Dict[str, Any]]:
        """Get stress analytics for all users (for admin dashboard)"""
        if not self.db:
            return []
            
        try:
            query = self.db.collection('stress_analysis')
            
            if date_from:
                query = query.where('timestamp', '>=', date_from)
            if date_to:
                query = query.where('timestamp', '<=', date_to)
                
            query = query.order_by('timestamp', direction=firestore.Query.DESCENDING)
            
            docs = query.stream()
            
            results = []
            for doc in docs:
                data = doc.to_dict()
                data['id'] = doc.id
                results.append(data)
                
            return results
            
        except Exception as e:
            print(f"❌ Error getting analytics: {e}")
            return []
    
    def get_high_stress_alerts(self, threshold: float = 75.0) -> List[Dict[str, Any]]:
        """Get recent high stress alerts"""
        if not self.db:
            return []
            
        try:
            # Get stress data above threshold from last 24 hours
            yesterday = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
            
            docs = (self.db.collection('stress_analysis')
                   .where('stress_level', '>=', threshold)
                   .where('timestamp', '>=', yesterday)
                   .order_by('stress_level', direction=firestore.Query.DESCENDING)
                   .limit(20)
                   .stream())
            
            results = []
            for doc in docs:
                data = doc.to_dict()
                data['id'] = doc.id
                results.append(data)
                
            return results
            
        except Exception as e:
            print(f"❌ Error getting high stress alerts: {e}")
            return []
    
    def store_user_info(self, user_id: str, user_data: Dict[str, Any]) -> bool:
        """Store or update user information"""
        if not self.db:
            return False
            
        try:
            user_data['updated_at'] = firestore.SERVER_TIMESTAMP
            
            self.db.collection('users').document(user_id).set(user_data, merge=True)
            return True
            
        except Exception as e:
            print(f"❌ Error storing user info: {e}")
            return False
    
    def get_user_info(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user information"""
        if not self.db:
            return None
            
        try:
            doc = self.db.collection('users').document(user_id).get()
            
            if doc.exists:
                return doc.to_dict()
            return None
            
        except Exception as e:
            print(f"❌ Error getting user info: {e}")
            return None
    
    def get_stress_statistics(self) -> Dict[str, Any]:
        """Get overall stress statistics for dashboard"""
        if not self.db:
            return {}
            
        try:
            # Get total count
            total_docs = len(list(self.db.collection('stress_analysis').stream()))
            
            # Get today's count
            today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
            today_docs = len(list(
                self.db.collection('stress_analysis')
                .where('timestamp', '>=', today)
                .stream()
            ))
            
            # Get high stress count (above 75)
            high_stress_docs = len(list(
                self.db.collection('stress_analysis')
                .where('stress_level', '>=', 75.0)
                .where('timestamp', '>=', today)
                .stream()
            ))
            
            return {
                'total_analyses': total_docs,
                'today_analyses': today_docs,
                'high_stress_today': high_stress_docs,
                'last_updated': datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"❌ Error getting statistics: {e}")
            return {}

# Global Firebase service instance
firebase_service = FirebaseService()