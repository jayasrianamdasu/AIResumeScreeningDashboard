from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    company_name = Column(String)
    role = Column(String, default="recruiter")
    created_at = Column(DateTime, default=datetime.utcnow)
    jobs = relationship("JobPosting", back_populates="owner")

class JobPosting(Base):
    __tablename__ = "job_postings"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    required_skills = Column(JSON)
    experience_required = Column(String)
    location = Column(String)
    job_type = Column(String)
    salary_range = Column(String)
    status = Column(String, default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    owner = relationship("User", back_populates="jobs")
    resumes = relationship("Resume", back_populates="job")

class Resume(Base):
    __tablename__ = "resumes"
    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_postings.id"))
    candidate_name = Column(String)
    candidate_email = Column(String)
    candidate_phone = Column(String)
    file_path = Column(String)
    extracted_text = Column(Text)
    skills = Column(JSON)
    experience_years = Column(Float)
    education = Column(JSON)
    certifications = Column(JSON)
    match_score = Column(Float, default=0)
    skill_match_percentage = Column(Float, default=0)
    ai_summary = Column(Text)
    strengths = Column(JSON)
    weaknesses = Column(JSON)
    bias_score = Column(Float, default=0)
    bias_flags = Column(JSON)
    status = Column(String, default="pending")
    rank = Column(Integer)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    job = relationship("JobPosting", back_populates="resumes")