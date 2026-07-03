from sklearn.metrics.pairwise import cosine_similarity
from typing import Dict, List, Tuple

# Lazy-loaded model
model = None


def get_model():
    global model

    if model is None:
        from sentence_transformers import SentenceTransformer
        model = SentenceTransformer("all-MiniLM-L6-v2")

    return model


def calculate_skill_match(
    resume_skills: Dict,
    required_skills: List[str]
) -> Tuple[float, Dict]:

    if isinstance(resume_skills, dict):
        for skills in resume_skills.values():
            if isinstance(skills, list):
                candidate_skills.extend(skills)
            elif isinstance(skills, str):
                candidate_skills.append(skills)
    elif isinstance(resume_skills, list):
        candidate_skills = resume_skills

    candidate_lower = [s.lower() for s in candidate_skills]
    required_lower = [s.lower() for s in required_skills]

    matched = [s for s in required_lower if s in candidate_lower]
    missing = [s for s in required_lower if s not in candidate_lower]

    percentage = (
        len(matched) / len(required_lower) * 100
        if required_lower else 0
    )

    return percentage, {
        "matched": matched,
        "missing": missing
    }


def semantic_similarity(
    resume_text: str,
    job_desc: str
) -> float:

    try:
        model = get_model()

        emb1 = model.encode(
            [resume_text[:1000]],
            convert_to_numpy=True
        )

        emb2 = model.encode(
            [job_desc[:1000]],
            convert_to_numpy=True
        )

        score = cosine_similarity(emb1, emb2)[0][0]

        return float(score * 100)

    except Exception as e:
        print(f"Semantic similarity error: {e}")
        return 70.0


def experience_match(
    candidate_exp: float,
    required_exp: str
) -> float:

    ranges = {
        "0-2": (0, 2),
        "2-5": (2, 5),
        "5-10": (5, 10),
        "10+": (10, 100)
    }

    if required_exp not in ranges:
        return 70.0

    low, high = ranges[required_exp]

    if low <= candidate_exp <= high:
        return 100.0

    elif candidate_exp < low:
        return max(0, 100 - (low - candidate_exp) * 20)

    else:
        return max(70, 100 - (candidate_exp - high) * 5)


def generate_match_score(
    resume_data: Dict,
    job_data: Dict
) -> Dict:

    skill_pct, skill_details = calculate_skill_match(
        resume_data.get("skills", {}),
        job_data.get("required_skills", [])
    )

    sem_score = semantic_similarity(
        resume_data.get("text", ""),
        job_data.get("description", "")
    )

    exp_score = experience_match(
        resume_data.get("experience_years", 0),
        job_data.get("experience_required", "0-2")
    )

    overall_score = (
        (skill_pct * 0.4) +
        (sem_score * 0.3) +
        (exp_score * 0.3)
    )

    strengths = []
    weaknesses = []

    if skill_pct >= 70:
        strengths.append(
            f"Strong skill match ({skill_pct:.0f}%)"
        )
    else:
        weaknesses.append(
            f"Missing skills: {', '.join(skill_details['missing'][:3])}"
        )

    if exp_score == 100:
        strengths.append("Perfect experience level")

    elif exp_score < 60:
        weaknesses.append("Experience gap detected")

    summary = (
        f"Candidate matches {overall_score:.1f}% "
        f"of job requirements. "
        f"Matched {len(skill_details['matched'])} of "
        f"{len(skill_details['matched']) + len(skill_details['missing'])} "
        f"required skills. "
        f"{resume_data.get('experience_years', 0):.1f} years experience."
    )

    return {
        "overall_score": round(overall_score, 2),
        "skill_match": round(skill_pct, 2),
        "semantic_score": round(sem_score, 2),
        "experience_score": round(exp_score, 2),
        "skill_details": skill_details,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "ai_summary": summary
    }
 