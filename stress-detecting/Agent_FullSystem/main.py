from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from auth import get_current_user
from database import get_db, students_db, commit_changes
from agent_utils import analyze_image_for_stress, get_stress_category
from models import StressHistory
from schemas import StressUpdate
import json
from datetime import datetime
from typing import Any

app = FastAPI(title="Stress Analysis API")

@app.on_event("startup")
def startup_event():
    # Load sample data (for demo)
    pass  # JSON loaded in database.py

@app.post("/realtime/update_stress")
async def update_stress_from_image(
    student_id: int,
    image: UploadFile = File(...),
    current_user: Any = Depends(get_current_user)
):
    """
    Receives live camera image, analyzes stress, updates student's stress level.
    Expected: Send POST with multipart image file, student_id.
    """
    if current_user['role'] != 'student':  # Assuming current_user is dict with role
        raise HTTPException(status_code=403, detail="Access denied")

    # Read image
    image_bytes = await image.read()

    # Analyze stress
    stress_level = analyze_image_for_stress(image_bytes)
    stress_category = get_stress_category(stress_level)

    # Update student
    student = next((s for s in students_db if s['id'] == student_id), None)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student['stress_level'] = stress_level
    student['stress_category'] = stress_category

    # Add to history
    history_entry = {
        'id': len(stress_histories_db) + 1,
        'student_id': student_id,
        'stress_level': stress_level,
        'date': datetime.utcnow().isoformat(),
        'source': 'camera'
    }
    stress_histories_db.append(history_entry)
    commit_changes()

    return {"message": "Stress updated", "stress_level": stress_level, "category": stress_category}
