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
    # Prioritized patterns - most specific first to avoid matching addresses
    inv_patterns = [
        # Handle cases with flexible whitespace/newlines between label and value (OCR spacing issues)
        r"Invoice\s*(?:No|Number|N\.?O\.?)\.?\s*[:\-]?\s*\n?\s*([A-Za-z]{2,4}[:\-]\d{3,})",  # Invoice NO.\n  INV-0467
        r"Invoice\s*(?:No|Number|N\.?O\.?)\.?\s*[:\-]?\s{2,}([A-Za-z]{2,4}[:\-]\d{3,})",     # Invoice NO.     INV-0467 (multiple spaces)
        r"Invoice\s*(?:No|Number|#)\.?\s*[:\-]?\s*([A-Za-z0-9\-/]+)",  # Invoice No: INV-123 or Invoice #123
        r"Bill\s*(?:No|Number|#)\.?\s*[:\-]?\s*([A-Za-z0-9\-/]+)",     # Bill No: 123
        r"Inv\.?\s*[#:\-]\s*([A-Za-z0-9\-/]+)",                        # Inv#123 or Inv-123
        r"(?:^|\n)\s*([A-Za-z]{2,4}[:\-]\d{3,})\s*(?:\n|$)",          # Standalone INV-0467 or INV:0467 on its own line
    ]
    
    for pattern in inv_patterns:
        match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
        if match:
            potential_inv = match.group(1).strip()
            # Skip if it looks like a phone number, account number, or address
            if not re.match(r'^\d{10,}$', potential_inv) and not potential_inv.lower().startswith('lane'):
                data["invoice_number"] = potential_inv
                break
    
    # Fallback for numeric-only invoices (4-8 digits with context)
    if not data["invoice_number"]:
        # Look for numbers that appear after "No." or similar invoice indicators
        matches = re.findall(r"(?:Invoice|Bill|Inv\.?)\s*(?:No|Number|#)\.?\s*[:\-]?\s*(\d{4,8})", text, re.IGNORECASE)
        if matches:
            data["invoice_number"] = matches[0]
    
    # Ultra-aggressive final fallback: Find ANY pattern like INV-0467, BILL-123, etc.
    if not data["invoice_number"]:
        # Match 2-5 letters followed by dash/colon and 3+ digits anywhere in text
        match = re.search(r"\b([A-Za-z]{2,5}[:\-]\d{3,})\b", text)
        if match:
            potential = match.group(1)
            # Exclude common words that might match (like "Rs-123" or "No-123")
            excluded_prefixes = ['rs', 'no', 'gst', 'tel', 'ph', 'mob']
            if potential[:2].lower() not in excluded_prefixes and potential[:3].lower() not in excluded_prefixes:
                data["invoice_number"] = potential

    # --- Invoice Date ---
    date_pattern = r"(?:Date|Dated|Invoice\s*Date)\s*[:\-]?\s*((?:\d{1,2}[\./\-]\d{1,2}[\./\-]\d{2,4})|(?:[A-Za-z]+\.?\s*\d{1,2}[,/]\s*\d{2,4}))"
    date_match = re.search(date_pattern, text, re.IGNORECASE)
    if date_match:
        data["date"] = date_match.group(1)

    # --- Total Amount ---
    # Enhanced patterns for various total amount formats
    total_patterns = [
        r"(?:Grand\s+)?Total\s*(?:Amount)?\s*[:\-]?\s*(?:Rs\.?|INR|₹|\$)?\s*([\d,]+(?:\.\d{1,2})?)",  # Total: Rs. 1,234.56
        r"(?:Amount\s+)?Due\s*[:\-]?\s*(?:Rs\.?|INR|₹|\$)?\s*([\d,]+(?:\.\d{1,2})?)",                # Amount Due: 1234.56
        r"(?:Final|Net)\s+Amount\s*[:\-]?\s*(?:Rs\.?|INR|₹|\$)?\s*([\d,]+(?:\.\d{1,2})?)",          # Final Amount: 1234
        r"(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{1,2})?)\s*(?:only|/-)?$",                                 # Rs. 1234/- only
    ]
    
    for pattern in total_patterns:
        match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
        if match:
            data["total_amount"] = match.group(1).replace(",", "")
            break
    
    # Fallback: Find largest amount in document (likely the total)
    if not data["total_amount"]:
        # Find all amounts with proper formatting
        amount_matches = re.findall(r"\b\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?\b", text)
        if amount_matches:
            # Convert to float, find max, return as string
            amounts_float = [float(a.replace(",", "")) for a in amount_matches]
            max_amount = max(amounts_float)
            data["total_amount"] = str(max_amount)

    # --- Duplicity Removal ---
    # Remove fields from raw_entities that are already top-level
    redundant = ["vendor_name", "invoice_id", "threshold", "customer_name"]
    for key in redundant:
        data["raw_entities"].pop(key, None)

    return data
