from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import shutil, os
from database import get_db, engine
import models, auth, schemas
from resume_parser import parse_resume
from ai_matcher import generate_match_score
from bias_detector import detect_bias

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Resume Screener API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploaded_resumes"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/")
def home():
    return {"message": "AI Resume Screener API is running!"}

@app.post("/auth/register")
def register(email: str, password: str, full_name: str, company: str, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(400, "Email already registered")
    user = models.User(
        email=email,
        hashed_password=auth.hash_password(password),
        full_name=full_name,
        company_name=company
    )
    db.add(user)
    db.commit()
    return {"message": "Registered successfully"}

@app.post("/auth/login")
def login(email: str, password: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not auth.verify_password(password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
    token = auth.create_token({"sub": user.email, "id": user.id})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/jobs/")
def create_job(job_in: schemas.JobCreate, db: Session = Depends(get_db)):
    skills_list = [s.strip() for s in job_in.skills.split(",")]
    job = models.JobPosting(
        user_id=1,
        title=job_in.title,
        description=job_in.description,
        required_skills=skills_list,
        experience_required=job_in.experience,
        location=job_in.location
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@app.get("/jobs/")
def get_jobs(db: Session = Depends(get_db)):
    jobs = db.query(models.JobPosting).all()
    result = []
    for job in jobs:
        candidate_count = db.query(models.Resume).filter(models.Resume.job_id == job.id).count()
        result.append({
            "id": job.id,
            "title": job.title,
            "description": job.description,
            "location": job.location,
            "experience_required": job.experience_required,
            "required_skills": job.required_skills,
            "status": job.status,
            "candidates_count": candidate_count,
            "created_at": job.created_at
        })
    return result

@app.post("/resumes/upload")
async def upload_resume(job_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    job = db.query(models.JobPosting).filter(models.JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    file_path = f"{UPLOAD_DIR}/{job_id}_{file.filename}"
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    parsed = parse_resume(file_path)
    job_data = {
        "description": job.description,
        "required_skills": job.required_skills or [],
        "experience_required": job.experience_required or "0-2"
    }
    match = generate_match_score(parsed, job_data)
    bias = detect_bias(parsed.get("text", ""))
    resume = models.Resume(
        job_id=job_id,
        candidate_name=parsed.get("name"),
        candidate_email=parsed.get("email"),
        candidate_phone=parsed.get("phone"),
        file_path=file_path,
        extracted_text=parsed.get("text", "")[:5000],
        skills=parsed.get("skills"),
        experience_years=parsed.get("experience_years"),
        education=parsed.get("education"),
        match_score=match["overall_score"],
        skill_match_percentage=match["skill_match"],
        ai_summary=match["ai_summary"],
        strengths=match["strengths"],
        weaknesses=match["weaknesses"],
        bias_score=bias["bias_score"],
        bias_flags=bias["bias_flags"]
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return {
        "message": "Resume processed",
        "resume_id": resume.id,
        "candidate_name": resume.candidate_name,
        "candidate_email": resume.candidate_email,
        "candidate_phone": resume.candidate_phone,
        "match_score": resume.match_score,
        "skill_match_percentage": resume.skill_match_percentage,
        "experience_years": resume.experience_years,
        "skills": resume.skills,
        "strengths": resume.strengths,
        "weaknesses": resume.weaknesses,
        "bias_score": resume.bias_score,
        "bias_flags": resume.bias_flags,
        "ai_summary": resume.ai_summary
    }

@app.get("/resumes/{job_id}")
def get_resumes(job_id: int, db: Session = Depends(get_db)):
    return db.query(models.Resume).filter(
        models.Resume.job_id == job_id
    ).order_by(models.Resume.match_score.desc()).all()

@app.get("/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    from sqlalchemy import func
    total_jobs = db.query(models.JobPosting).count()
    total_resumes = db.query(models.Resume).count()
    shortlisted = db.query(models.Resume).filter(models.Resume.status == "shortlisted").count()
    
    # Calculate average match rate
    avg_match = db.query(func.avg(models.Resume.match_score)).scalar() or 0.0
    
    # Query recent resume uploads
    recent = db.query(models.Resume).order_by(models.Resume.uploaded_at.desc()).limit(5).all()
    recent_activity = []
    
    for r in recent:
        job = db.query(models.JobPosting).filter(models.JobPosting.id == r.job_id).first()
        job_title = job.title if job else "Unknown Role"
        
        recent_activity.append({
            "candidate_name": r.candidate_name or "Unknown Candidate",
            "job_title": job_title,
            "match_score": round(r.match_score) if r.match_score else 0,
            "uploaded_at": r.uploaded_at.isoformat() if r.uploaded_at else None
        })
        
    return {
        "total_jobs": total_jobs,
        "total_resumes": total_resumes,
        "shortlisted": shortlisted,
        "average_match_rate": round(avg_match),
        "recent_activity": recent_activity
    }
