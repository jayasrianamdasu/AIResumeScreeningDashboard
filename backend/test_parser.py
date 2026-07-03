from resume_parser import extract_text, extract_name, extract_email, extract_experience

text = extract_text("C:/Users/DELL/Downloads/sowmya_resume.pdf")

print("=== RAW TEXT ===")
print(text[:500])
print("=== NAME ===")
print(extract_name(text))
print("=== EMAIL ===")
print(extract_email(text))
print("=== EXPERIENCE ===")
print(extract_experience(text))