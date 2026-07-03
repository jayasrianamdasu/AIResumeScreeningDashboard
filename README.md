# 🤖 AI Resume Screening & Bias Detection Dashboard

An intelligent, enterprise-grade AI recruiting assistant designed to automate resume screening, calculate semantic role matches, and flag unconscious hiring biases. Built using **FastAPI**, **Next.js**, **PostgreSQL**, and **Llama 3 LLMs**.

---

## 🌟 Key Features

* **Smart PDF/Docx Resume Parser:** Extracts name, contacts, education, and skills. Utilizes **Llama 3.2 Vision** OCR for image-only or scanned PDFs.
* **Layout-Aware Parsing Heuristics:** Employs relative contact extraction patterns to correctly identify candidate names in complex multi-column sidebars.
* **Hybrid Matching Scoring Algorithm:** Computes a real-time matching score weighted on:
  * **Skill Matching (40%):** Validates presence of critical technical requirements.
  * **Semantic NLP Similarity (30%):** Runs a local Sentence-Transformers model (`all-MiniLM-L6-v2`) to compare resume context against the job description.
  * **Experience Fit (30%):** Verifies experience fits within the required range.
* **Anonymized Bias & Flag Detection:** Analyzes the resume text to call out indicators that might trigger unconscious bias (such as gender, age, ethnicity, or graduation dates).
* **Midnight Dark Mode UI:** Features a high-fidelity glassmorphic card design, a vector dot-grid background, and animated SVG circular **Score Rings**.
* **Vacancies Manager:** Track openings, view candidates count per job, and add new postings dynamically.

---

## 🛠️ Built With

* **Frontend:** Next.js (TypeScript), Tailwind CSS, Lucide Icons, SVG ScoreRing Component.
* **Backend:** FastAPI, Uvicorn, SQLAlchemy ORM, PyMuPDF (`fitz`), Python-Docx.
* **Database:** PostgreSQL.
* **AI Engine:** Groq API (Llama 3.3 70B & Llama 3.2 11B Vision) / Sentence-Transformers (Local).

---

## 🚀 Local Installation & Setup

Ensure you have **Python 3.10+**, **Node.js 18+**, and **PostgreSQL** installed locally.

### 1. Database Setup
Create a PostgreSQL database named `resume_screener`.

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create a virtual environment
python -m venv venv
venv\Scripts\activate      # On Windows
source venv/bin/activate   # On Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Create a .env file inside backend/ directory
echo "DATABASE_URL=postgresql://postgres:admin123@localhost:5432/resume_screener" > .env
echo "GROQ_API_KEY=your_groq_api_key_here" >> .env

# Run backend server
uvicorn main:app --reload --port 8000
```
*(FastAPI server will be running on `http://127.0.0.1:8000`)*

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd ../frontend

# Install node dependencies
npm install

# Run the development server
npm run dev -- --port 3000
```
*(Next.js server will be running on `http://localhost:3000`)*

---

## ☁️ Production Deployment

### Database (Neon / Supabase)
1. Sign up on [Neon.tech](https://neon.tech/) and create a serverless PostgreSQL database.
2. Copy the connection string (with SSL mode enabled).

### Backend (Render / Railway)
1. Link your GitHub repository to [Render](https://render.com/).
2. Create a new **Web Service** with:
   * **Root Directory:** `backend`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
3. Add Environment Variables:
   * `DATABASE_URL` (your Neon connection string)
   * `GROQ_API_KEY` (your Groq developer key)

### Frontend (Vercel)
1. Connect your repo to [Vercel](https://vercel.com/) and import the project.
2. Set the **Root Directory** to `frontend`.
3. Add Environment Variable:
   * `NEXT_PUBLIC_API_URL` pointing to your deployed Render URL.
