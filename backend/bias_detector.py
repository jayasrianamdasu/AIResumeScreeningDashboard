import re
from typing import Dict

BIAS_PATTERNS = {
    'age': [r'\b\d{2}\s*years?\s*old\b', r'\bborn\s+in\s+\d{4}\b'],
    'gender': [r'\b(male|female|he |she |his |her )\b'],
    'marital_status': [r'\b(married|single|divorced)\b'],
    'religion': [r'\b(hindu|muslim|christian|sikh|buddhist)\b'],
    'nationality': [r'\b(indian|american|british)\s+(citizen|national)\b'],
}

def detect_bias(text: str) -> Dict:
    text_lower = text.lower()
    found = {}
    flags = []
    for attr, patterns in BIAS_PATTERNS.items():
        for pattern in patterns:
            if re.search(pattern, text_lower):
                found[attr] = True
                flags.append(f"Contains {attr} information - may introduce bias")
    score = min(len(found) * 20, 100)
    return {
        'bias_score': score,
        'bias_flags': flags,
        'is_fair': score < 40
    }