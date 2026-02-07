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
    
    # 3. Persistence
    save_invoice(extracted_data)

    return {
        "status": "success",
        "ocr_text": text,
        "extracted_data_json": extracted_data,
        "sarvam_raw": ocr_result
    }

@app.get("/invoice-data/{invoice_id}")
async def get_invoice_data(invoice_id: str):
    from service import get_invoice_status
    data = get_invoice_status(invoice_id)
    if "error" in data:
        return data
    return {"status": "success", "data": data}
