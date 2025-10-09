from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_token
from app.models.user import User

security = HTTPBearer()

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_token
from app.models.user import User
import json
import base64

security = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user"""
    token = credentials.credentials
    
    # First try to verify as JWT token
    payload = verify_token(token)
    
    # If JWT verification fails, try to decode as mock token (base64 encoded JSON)
    if payload is None:
        try:
            decoded_bytes = base64.b64decode(token)
            mock_payload = json.loads(decoded_bytes.decode('utf-8'))
            
            # Check if it's a valid mock token structure
            if 'userId' in mock_payload and 'role' in mock_payload:
                user_id = mock_payload['userId']
                
                # Try to find user in database
                user = db.query(User).filter(User.id == user_id).first()
                if user:
                    return user
                    
                # If user not found in database, create a mock user object for development
                mock_user = User(
                    id=user_id,
                    email=mock_payload.get('email', 'mock@example.com'),
                    full_name=mock_payload.get('name', 'Mock User'),
                    role=mock_payload.get('role', 'student'),
                    is_active=True
                )
                return mock_user
        except Exception:
            pass
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id: int = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials", 
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user

def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Get current active user"""
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

def get_current_admin_user(current_user: User = Depends(get_current_active_user)) -> User:
    """Get current admin user"""
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    return current_user