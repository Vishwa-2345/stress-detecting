from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class StressData(Base):
    __tablename__ = "stress_data"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    stress_level = Column(Float, nullable=False)  # 0.0 to 100.0 (percentage)
    stress_category = Column(String(20), nullable=True)  # positive, neutral, negative
    source = Column(String(20), nullable=False, default="manual")  # manual, camera, sensor
    heart_rate = Column(Integer, nullable=True)
    blood_pressure_systolic = Column(Integer, nullable=True)
    blood_pressure_diastolic = Column(Integer, nullable=True)
    sleep_hours = Column(Float, nullable=True)
    exercise_minutes = Column(Integer, nullable=True)
    mood_rating = Column(Integer, nullable=True)  # 1-10 scale
    stress_factors = Column(Text, nullable=True)  # JSON string of factors
    emotions = Column(JSON, nullable=True)  # Emotion analysis from camera
    recommendations = Column(JSON, nullable=True)  # AI-generated recommendations
    notes = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    weather_condition = Column(String(100), nullable=True)
    is_manual_entry = Column(Boolean, default=True)
    device_data = Column(Text, nullable=True)  # JSON string for device data
    recorded_at = Column(DateTime(timezone=True), nullable=False, default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationship
    user = relationship("User", backref="stress_data")

    def __repr__(self):
        return f"<StressData(id={self.id}, user_id={self.user_id}, stress_level={self.stress_level}, source={self.source})>"

class StressAlert(Base):
    __tablename__ = "stress_alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    stress_data_id = Column(Integer, ForeignKey("stress_data.id"), nullable=False)
    alert_type = Column(String(50), nullable=False)  # high_stress, critical_stress, pattern_detected
    alert_level = Column(String(20), nullable=False)  # low, medium, high, critical
    message = Column(Text, nullable=False)
    is_acknowledged = Column(Boolean, default=False)
    acknowledged_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", foreign_keys=[user_id], backref="stress_alerts")
    stress_data = relationship("StressData", backref="alerts")
    acknowledged_by_user = relationship("User", foreign_keys=[acknowledged_by])

    def __repr__(self):
        return f"<StressAlert(id={self.id}, user_id={self.user_id}, alert_type={self.alert_type})>"