import re
from nlp_engine import extract_entities

def parse_invoice_text(text: str):
    """
    Arranges OCR text into a structured JSON format using Regex and NLP.
    """
    # 1. Start with Regex-based extraction (from user snippet)
    data = {
        "vendor_name": None,
        "customer_name": None, # Added
        "invoice_number": None,
        "date": None,
        "total_amount": None,
        "raw_entities": {} 
    }

    if not text:
        return data

    lines = [l.strip() for l in text.split("\n") if l.strip()]

    # --- NLP Entities (spaCy) ---
    nlp_entities = extract_entities(text)
    data["raw_entities"] = nlp_entities

    # --- Vendor & Customer Name Logic ---
    cust_labels = ["issued to", "sold to", "bill to", "customer", "ship to", "client"]
    vend_labels = ["from", "vendor", "pay to", "supplier"]

    possible_vendor = None
    possible_customer = None

    for i, line in enumerate(lines[:20]):
        line_clean = line.lower()
        
        # 1. Customer Identification
        if any(label in line_clean for label in cust_labels):
            # Regex to find content after label AND optional colon/dash
            # Uses [^:\-\s].* to ensure it starts with a non-separator character
            match = re.search(r"(?:issued to|sold to|bill to|customer|ship to|client)\s*[:\-]?\s*([^:\-\s].*)", line, re.IGNORECASE)
            if match:
                possible_customer = match.group(1).strip()
            elif i + 1 < len(lines):
                # If nothing on same line, take next line
                possible_customer = lines[i+1].strip()

        # 2. Vendor Identification (looks for "PAY TO" or "FROM")
        if any(label in line_clean for label in vend_labels) and not possible_vendor:
            match = re.search(r"(?:from|vendor|pay to|supplier)\s*[:\-]?\s*([^:\-\s].*)", line, re.IGNORECASE)
            if match:
                val = match.group(1).strip()
                # Special case: If it says "Borcele Bank", maybe look for "Account Name"
                possible_vendor = val
            elif i + 1 < len(lines):
                possible_vendor = lines[i+1].strip()
            
            # Refinement for "Pay To" often followed by "Account Name"
            if possible_vendor and "bank" in possible_vendor.lower() and i + 2 < len(lines):
                if "account name" in lines[i+1].lower():
                   match_acc = re.search(r"account name\s*[:\-]?\s*(.+)", lines[i+1], re.IGNORECASE)
                   if match_acc: possible_vendor = match_acc.group(1).strip()
                elif "account name" in lines[i+2].lower():
                   match_acc = re.search(r"account name\s*[:\-]?\s*(.+)", lines[i+2], re.IGNORECASE)
                   if match_acc: possible_vendor = match_acc.group(1).strip()

    # Fallback for Vendor
    if not possible_vendor:
        for line in lines[:8]:
            line_clean = line.lower()
            if not any(label in line_clean for label in cust_labels + ["invoice", "bill", "date", "status", "due"]):
                if len(line.split()) >= 2:
                    possible_vendor = line
                    break

    data["vendor_name"] = possible_vendor
    data["customer_name"] = possible_customer

    # --- Invoice Number ---
    # Specifically exclude matches that look like Account Numbers or phone numbers
    # Favors "INVOICE NO" or "INVOICE #"
    inv_patterns = [
        r"Invoice\s*No\.?\s*[:\-]?\s*([A-Za-z0-9\-]+)",
        r"Bill\s*No\.?\s*[:\-]?\s*([A-Za-z0-9\-]+)",
        r"Inv\s*#\s*[:\-]?\s*([A-Za-z0-9\-]+)"
    ]
    for pattern in inv_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            data["invoice_number"] = match.group(1)
            break
    
    # Very generic fallback if still missing
    if not data["invoice_number"]:
        match = re.search(r"No\.?\s*[:\-]?\s*(\d{4,})", text, re.IGNORECASE)
        if match: data["invoice_number"] = match.group(1)

    # --- Invoice Date ---
    date_pattern = r"(?:Date|Dated)\s*[:\-]?\s*((?:\d{1,2}[\.\/\-]\d{1,2}[\.\/\-]\d{2,4})|(?:[A-Za-z]+\.?\s*\d{1,2}/\d{2,4}))"
    date_match = re.search(date_pattern, text, re.IGNORECASE)
    if date_match:
        data["date"] = date_match.group(1)

    # --- Total Amount ---
    # Use negative lookbehind to ensure it's not SUBTOTAL
    # Or simply look for the literal "TOTAL" followed by amount
    total_pattern = r"(?<!SUB)TOTAL\s*[:\-]?\s*(?:\$|Rs\.?|INR)?\s*([\d,]+(?:\.\d{1,2})?)"
    total_match = re.search(total_pattern, text, re.IGNORECASE)
    if total_match:
        data["total_amount"] = total_match.group(1).replace(",", "")
    else:
        # Fallback to last detected amount
        amount_matches = re.findall(r"\b\d{1,3}(?:,\d{3})*(?:\.\d{1,2})\b", text)
        if amount_matches:
            data["total_amount"] = amount_matches[-1].replace(",", "")

    # --- Duplicity Removal ---
    # Remove fields from raw_entities that are already top-level
    redundant = ["vendor_name", "invoice_id", "threshold", "customer_name"]
    for key in redundant:
        data["raw_entities"].pop(key, None)

    return data
