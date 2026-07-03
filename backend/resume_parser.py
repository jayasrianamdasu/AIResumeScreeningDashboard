import os
import re
import base64
import fitz  # PyMuPDF
from groq import Groq
import json

def extract_text(file_path: str) -> str:
    """
    Extracts text from a PDF or DOCX file.
    """
    text = ""
    try:
        if file_path.endswith(".pdf"):
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text()
            doc.close()
        elif file_path.endswith(".docx"):
            import docx
            doc = docx.Document(file_path)
            text = "\n".join([p.text for p in doc.paragraphs])
    except Exception as e:
        print(f"Error extracting text from {file_path}: {e}")
    return text

def extract_email(text: str) -> str:
    match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    return match.group(0) if match else None

def extract_phone(text: str) -> str:
    match = re.search(r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    return match.group(0) if match else None

def extract_experience(text: str) -> float:
    text_lower = text.lower()
    patterns = [
        r'(\d+(?:\.\d+)?)\s*\+?\s*years?\s+(?:of\s+)?experience',
        r'experience\s*:\s*(\d+(?:\.\d+)?)\s*years?',
        r'(\d+(?:\.\d+)?)\s*\+?\s*yrs?\s+(?:of\s+)?experience',
        r'(\d+(?:\.\d+)?)\s*\+?\s*years?\s+exp'
    ]
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            try:
                return float(match.group(1))
            except ValueError:
                pass
    return 0.0

def extract_skills_from_text(text: str, skill_list: list) -> list:
    text_lower = text.lower()
    found = []
    for skill in skill_list:
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if skill.lower() in ['c++', 'c#', '.net']:
            pattern = re.escape(skill.lower())
        if re.search(pattern, text_lower):
            found.append(skill)
    return found

def parse_with_vision(client: Groq, file_path: str) -> dict:
    """
    Renders the first page of the PDF to a base64 PNG and sends it to Llama 3.2 Vision.
    """
    try:
        doc = fitz.open(file_path)
        if len(doc) == 0:
            return {}
        page = doc[0]
        pix = page.get_pixmap()
        png_bytes = pix.tobytes("png")
        doc.close()

        base64_image = base64.b64encode(png_bytes).decode("utf-8")

        response = client.chat.completions.create(
            model="llama-3.2-11b-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text", 
                            "text": (
                                "Extract all candidate information from this resume image. "
                                "Return a JSON object with the following fields: "
                                "name (string), email (string), phone (string), "
                                "experience_years (number), skills (list of strings), "
                                "education (list of objects with keys: degree, field, institution), "
                                "raw_text (full text extracted from image)."
                            )
                        },
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/png;base64,{base64_image}"}
                        }
                    ]
                }
            ],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        print(f"Error parsing with vision: {e}")
        return {}
def extract_name_from_text(text: str) -> str:
    """
    Attempts to extract the candidate's name from the text.
    First tries email-relative parsing (checks lines above the email),
    then falls back to scanning the first few non-empty lines.
    """
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    
    # Find which line contains the email
    email_index = -1
    for i, line in enumerate(lines):
        if '@' in line:
            email_index = i
            break
            
    if email_index != -1:
        # Look at the lines above the email line (up to 3 lines above)
        for offset in range(1, 4):
            idx = email_index - offset
            if idx >= 0:
                candidate = lines[idx]
                cleaned = re.sub(r'^[•\-\*\s]+', '', candidate).strip()
                words = cleaned.split()
                if 2 <= len(words) <= 4 and re.match(r'^[a-zA-Z\s\.\,\-]+$', cleaned):
                    lower_c = cleaned.lower()
                    headers = ['curriculum', 'vitae', 'resume', 'cv', 'page', 'objective', 'email', 'phone', 'contact', 'profile', 'education', 'skills', 'experience', 'programming', 'database', 'project', 'university', 'college', 'institute', 'school']
                    if not any(k in lower_c for k in headers) and ',' not in cleaned:
                        return cleaned

    # Fallback to the old logic (first few lines)
    for line in lines[:5]:
        cleaned = re.sub(r'^[•\-\*\s]+', '', line).strip()
        if '@' not in cleaned and len(cleaned) > 2:
            words = cleaned.split()
            if 2 <= len(words) <= 4 and re.match(r'^[a-zA-Z\s\.\,\-]+$', cleaned):
                lower_c = cleaned.lower()
                headers = ['curriculum', 'vitae', 'resume', 'cv', 'page', 'objective', 'email', 'phone', 'contact', 'profile', 'education', 'skills', 'experience']
                if not any(k in lower_c for k in headers) and ',' not in cleaned:
                    return cleaned
                    
    return "Candidate Name"


def parse_resume(file_path: str) -> dict:
    api_key = os.environ.get("GROQ_API_KEY")
    client = None
    if api_key:
        try:
            client = Groq(api_key=api_key)
        except Exception as e:
            print(f"Error initializing Groq client: {e}")

    all_skills = [
        "react", "nextjs", "nodejs", "python", "fastapi", "django",
        "postgresql", "mysql", "docker", "aws", "javascript", "typescript",
        "html", "css", "mongodb", "git", "java", "kubernetes",
        "flask", "express", "angular", "vue", "redis"
    ]

    print("\n" + "="*60)
    print(f"FILE: {file_path}")
    print(f"FILE EXISTS: {os.path.exists(file_path)}")
    print(f"FILE SIZE: {os.path.getsize(file_path)} bytes")
    print("="*60)

    # Step 1: Extract text locally
    text = extract_text(file_path)
    print(f"\nEXTRACTED TEXT LENGTH: {len(text)}")

    parsed_data = {}
    use_llm = False

    if client:
        # Step 2: Decide parsing path (hybrid vs vision)
        try:
            if len(text.strip()) < 50:
                print("Image-based PDF detected - using Vision LLM")
                parsed_data = parse_with_vision(client, file_path)
                text = parsed_data.get("raw_text", "") or text
            else:
                print("Text-based PDF - using Llama 3 structure extractor")
                response = client.chat.completions.create(
                    model="llama-3.3-70b-versatile",
                    messages=[
                        {
                            "role": "system", 
                            "content": (
                                "You are a structured data extractor. Analyze the provided resume text and extract "
                                "the details. Return a JSON object with these keys: "
                                "name (string), email (string), phone (string), "
                                "experience_years (number), skills (list of strings), "
                                "education (list of objects with keys: degree, field, institution)."
                            )
                        },
                        {"role": "user", "content": text[:4000]}
                    ],
                    response_format={"type": "json_object"}
                )
                parsed_data = json.loads(response.choices[0].message.content)
            use_llm = True
        except Exception as e:
            print(f"Error calling LLM (falling back to local parsing): {e}")

    if not use_llm:
        print("Local Fallback: Extracting via regex and local keyword matcher")
        parsed_data = {
            "name": extract_name_from_text(text),
            "email": extract_email(text),
            "phone": extract_phone(text),
            "experience_years": extract_experience(text),
            "skills": extract_skills_from_text(text, all_skills),
            "education": []
        }

    # Extract clean values with local fallback checks
    name = parsed_data.get("name") or "Not found"
    email = parsed_data.get("email") or extract_email(text) or "Not found"
    phone = parsed_data.get("phone") or extract_phone(text) or "Not found"
    experience = parsed_data.get("experience_years")
    if experience is None:
        experience = extract_experience(text)
    else:
        try:
            experience = float(experience)
        except (ValueError, TypeError):
            experience = 0.0

    skills = parsed_data.get("skills") or extract_skills_from_text(text, all_skills)
    # Standardize skills to match database
    skills = [s.strip().lower() for s in skills if isinstance(s, str)]
    education = parsed_data.get("education") or []

    print(f"\nFINAL RESULT:")
    print(f"   Name:   {name}")
    print(f"   Email:  {email}")
    print(f"   Phone:  {phone}")
    print(f"   Exp:    {experience} years")
    print(f"   Skills: {skills}\n")

    return {
        "success": True,
        "text": text,
        "name": name,
        "email": email,
        "phone": phone,
        "experience_years": experience,
        "skills": skills,
        "education": education
    }