from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
import uuid
import io
from PIL import Image
import numpy as np

from nlp_engine import detect_intent, extract_entities
from service import (
    get_vendor_trust,
    get_low_trust_vendors,
    get_invoice_status,
    generate_vendor_report,
    save_invoice # Added
)
from nlp.invoice_parser import parse_invoice_text

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def read_root():
    return {"status": "VyaparAI Chatbot API is running"}

@app.post("/chat")
def chat(req: ChatRequest):
    # ... existing chat logic ...
    query = req.message.lower()
    intent = detect_intent(query)
    entities = extract_entities(query)

    if intent == "GET_VENDOR_TRUST":
        return get_vendor_trust(entities.get("vendor_name"))

    if intent == "GET_LOW_TRUST_VENDORS":
        threshold = entities.get("threshold", 60)
        return get_low_trust_vendors(threshold)

    if intent == "GET_INVOICE_STATUS":
        return get_invoice_status(entities.get("invoice_id"))

    if intent == "GENERATE_REPORT":
        return generate_vendor_report(entities.get("vendor_name"))

    return {"response": "Sorry, I could not understand your request."}

@app.post("/upload-invoice")
async def upload_invoice(file: UploadFile = File(...)):
    contents = await file.read()
    
    # 1. OCR Capture
    import sarvam_ocr as ocr_module
    ocr_result = ocr_module.sarvam_ocr_detailed(contents)
    text = ocr_result.get("text") or ocr_result.get("content", "")
    
    # 2. NLP Processing & JSON Arrangement
    extracted_data = parse_invoice_text(text)
    
    # 2.5 Risk Calculation
    from risk_engine import calculate_risk_score
    from service import check_invoice_duplicate # Import new function
    
    # Check for duplicates
    dup_status = check_invoice_duplicate(
        extracted_data.get("invoice_number"),
        extracted_data.get("vendor_name"),
        extracted_data.get("total_amount"),
        extracted_data.get("date")
    )
    
    if dup_status == "strict":
        extracted_data["is_duplicate"] = True
        extracted_data["duplicate_type"] = "strict"
    elif dup_status == "potential":
        extracted_data["is_duplicate"] = True
        extracted_data["duplicate_type"] = "potential"
    else:
        extracted_data["is_duplicate"] = False
    
    # Mock vendor/compliance data (same as before)
    vendor_data = {"past_dispute": False, "invoice_frequency_spike": False}
    compliance_data = {"gst_mismatch": False, "missing_tax": False}
    
    risk_result = calculate_risk_score(extracted_data, vendor_data, compliance_data)
    
    # Merge risk data into extracted_data for persistence
    extracted_data.update(risk_result)

    # 3. Persistence
    save_invoice(extracted_data)

    return {
        "status": "success",
        "ocr_text": text,
        "extracted_data_json": extracted_data,
        "risk_analysis": risk_result,
        "sarvam_raw": ocr_result
    }

@app.get("/invoice-data/{invoice_id}")
async def get_invoice_data(invoice_id: str):
    from service import get_invoice_status
    data = get_invoice_status(invoice_id)
    if "error" in data:
        return data
    return {"status": "success", "data": data}
