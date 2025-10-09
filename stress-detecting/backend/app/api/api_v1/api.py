from fastapi import APIRouter
from app.api.api_v1.endpoints import auth, users, stress_data, dashboard, request, stress_analysis, messages, counselling

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(stress_data.router, prefix="/stress", tags=["Stress Data"])
api_router.include_router(stress_analysis.router, prefix="/stress-analysis", tags=["Stress Analysis"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(request.router, prefix="/requests", tags=["Requests"])
api_router.include_router(messages.router, prefix="/messages", tags=["Anonymous Messages"])
api_router.include_router(counselling.router, prefix="/counselling", tags=["Counselling Requests"])