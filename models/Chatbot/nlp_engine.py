import spacy
import re
from intents import INTENTS

nlp = spacy.load("en_core_web_sm")


def detect_intent(query: str):
    query = query.lower()

    for intent, keywords in INTENTS.items():
        for keyword in keywords:
            if keyword in query:
                return intent

    return None


def extract_entities(query: str):
    doc = nlp(query)
    entities = {}

    query_lower = query.lower()
    words = query_lower.split()

    # 1️⃣ SpaCy entity detection
    orgs = []
    persons = []
    for ent in doc.ents:
        # Clean text (remove newlines and extra spaces)
        clean_text = " ".join(ent.text.split())
        if ent.label_ == "ORG":
            orgs.append(clean_text)
        elif ent.label_ == "PERSON":
            persons.append(clean_text)
    
    entities["orgs"] = orgs
    entities["persons"] = persons

    # Best guess for vendor name: prefer ORG over PERSON
    if orgs:
        entities["vendor_name"] = orgs[0]
    elif persons:
        entities["vendor_name"] = persons[0]

    # ... remaining rule-based fallbacks ...
    # 2️⃣ Rule-based vendor name fallback
    if "vendor_name" not in entities:
        # ... existing fallback code ...
        stop_words = {"what", "is", "the", "trust", "score", "of", "for", "why", "generate", "report"}
        name_parts = [w for w in words if w not in stop_words and len(w) > 2]
        if len(name_parts) >= 2:
            entities["vendor_name"] = " ".join(name_parts).title()

    # 3️⃣ Number extraction (threshold)
    for word in words:
        if word.isdigit() and len(word) < 4: # Likely a threshold/score
            entities["threshold"] = int(word)

    # 4️⃣ Invoice ID extraction
    # Look for ID preceded by INVOICE or BILL, NOT preceded by Account
    # Used word boundaries \b and ordered INVOICE before INV to prevent "OICE" bug
    inv_id_match = re.search(
        r"(?<!Account\s)(?<!Account)\b(?:INVOICE|INV|BILL|BILLING)\s*(?:NO\.?|#)?\s*[:\-]?\s*([A-Za-z0-9\-]+)", 
        query, 
        re.IGNORECASE
    )
    if inv_id_match:
        entities["invoice_id"] = inv_id_match.group(1).upper()

    return entities
