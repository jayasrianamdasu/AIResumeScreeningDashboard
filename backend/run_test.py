import os
from dotenv import load_dotenv
from resume_parser import parse_resume

load_dotenv()
resume_path = "C:/Users/DELL/Downloads/sowmya_resume.pdf"
print(f"Testing resume parser on: {resume_path}")

if os.path.exists(resume_path):
    try:
        res = parse_resume(resume_path)
        print("Test Succeeded!")
        print(f"Parsed Name: {res.get('name')}")
        print(f"Parsed Email: {res.get('email')}")
        print(f"Parsed Phone: {res.get('phone')}")
        print(f"Parsed Experience: {res.get('experience_years')}")
        print(f"Parsed Skills: {res.get('skills')}")
    except Exception as e:
        print(f"Test Failed with Exception: {e}")
else:
    print("Test file does not exist at specified path. Skipping live parse test.")
