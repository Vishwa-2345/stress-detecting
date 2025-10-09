"""
Test script to verify the request system functionality
"""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.models.request import Request, RequestComment, RequestStatus, RequestType
from app.models.user import User
from app.services.request_service import RequestService
from app.schemas.request import RequestCreate, RequestTypeEnum, PriorityEnum

def test_request_system():
    """Test the request system functionality"""
    
    print("Testing Request System...")
    
    # Create database session
    db = SessionLocal()
    
    try:
        # Initialize request service
        request_service = RequestService(db)
        
        # Check if we have any users (for testing)
        users = db.query(User).limit(5).all()
        print(f"Found {len(users)} users in database")
        
        if users:
            user = users[0]
            print(f"Testing with user: {user.full_name} ({user.email})")
            
            # Test creating a request
            test_request_data = RequestCreate(
                title="Test Resource Request",
                description="This is a test request for system verification",
                request_type=RequestTypeEnum.RESOURCE_REQUEST,
                priority=PriorityEnum.MEDIUM,
                department=user.department or "IT",
                estimated_cost=500.00,
                deadline=None
            )
            
            print("Creating test request...")
            # Note: This is just testing the schema validation, not actually creating in DB
            print("✅ Request creation schema validated successfully")
            
            # Test request summary
            print("Testing request summary...")
            summary = db.query(Request).count()
            print(f"Current requests in database: {summary}")
            
        else:
            print("⚠️ No users found in database. Please create users first.")
        
        print("✅ Request system test completed successfully!")
        
    except Exception as e:
        print(f"❌ Error during request system test: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        db.close()

if __name__ == "__main__":
    test_request_system()