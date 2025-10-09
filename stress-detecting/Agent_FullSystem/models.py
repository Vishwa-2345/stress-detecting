from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(Enum("student", "teacher", "admin", name="role_enum"))

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    reg_no = Column(String, unique=True, index=True)
    class_ = Column(String)  # 'class' is keyword
    section = Column(String)
    mentor_id = Column(Integer, ForeignKey("users.id"))
    stress_level = Column(Float, default=0.0)
    stress_category = Column(Enum("positive", "neutral", "negative", name="stress_category_enum"))
    key_points = Column(Text)  # JSON string
    phone = Column(String)
    photo_path = Column(String)

    user = relationship("User", foreign_keys=[user_id], back_populates="student_profile")
    mentor = relationship("User", foreign_keys=[mentor_id], back_populates="mentees")

class Staff(Base):
    __tablename__ = "staff"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    subjects = Column(Text)  # JSON string
    mentees = Column(Text)  # JSON string of student IDs

    user = relationship("User", foreign_keys=[user_id], back_populates="staff_profile")

class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    feedback = Column(Text)
    stress_level = Column(Float)
    stress_category = Column(Enum("positive", "neutral", "negative"))
    key_points = Column(Text)  # JSON string
    date = Column(DateTime, default=datetime.datetime.utcnow)

class AnonymousMessage(Base):
    __tablename__ = "anonymous_messages"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    message = Column(Text)
    date = Column(DateTime, default=datetime.datetime.utcnow)

class CounselingRequest(Base):
    __tablename__ = "counseling_requests"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    staff_id = Column(Integer, ForeignKey("users.id"))
    status = Column(Enum("pending", "approved", "completed", name="counseling_status_enum"))
    counsellor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    date = Column(DateTime, default=datetime.datetime.utcnow)

class AdminRequest(Base):
    __tablename__ = "admin_requests"

    id = Column(Integer, primary_key=True, index=True)
    staff_id = Column(Integer, ForeignKey("users.id"))
    student_id = Column(Integer, ForeignKey("students.id"))
    reason = Column(Text)
    date = Column(DateTime, default=datetime.datetime.utcnow)

class StressHistory(Base):
    __tablename__ = "stress_histories"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    stress_level = Column(Float)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    source = Column(String)  # 'camera', 'feedback', etc.

# Back references
User.student_profile = relationship("Student", back_populates="user", uselist=False)
User.staff_profile = relationship("Staff", back_populates="user", uselist=False)
User.mentees = relationship("Student", back_populates="mentor")
