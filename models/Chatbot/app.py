import os
import io
import json
import logging
from datetime import datetime
from dotenv import load_dotenv

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai

# Import legacy NLP components
try:
    from nlp_engine import detect_intent, extract_entities
    from service import (
        get_vendor_trust,
        get_low_trust_vendors,
        get_invoice_status,
        generate_vendor_report,
        check_is_duplicate
    )
except ImportError as e:
    print(f"Warning: NLP modules not found. Chatbot features may be limited. {e}")

# --- Configuration ---
load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    logger.error("GEMINI_API_KEY is missing!")

model = None
init_error = None

try:
    genai.configure(api_key=GEMINI_API_KEY)
    # Using gemini-2.5-flash (latest flash model with vision support)
    model = genai.GenerativeModel("gemini-2.5-flash")
    logger.info("✓ Gemini 2.5 Flash Configured")
except Exception as e:
    init_error = str(e)
    logger.error(f"Failed to configure Gemini: {e}")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Prompts ---
INVOICE_PROMPT = """
Analyze this invoice image and extract the following details in valid JSON format.
Do NOT wrap the JSON in markdown code blocks. Just return the raw JSON object.

Extraction Guidelines:
- **invoice_number** (string): Look for "Invoice No", "Inv#", "Receipt No", "Slip No", "Bill No", "Ref No", "Transaction ID".
- **customer_name** (string): Look for "Bill To", "Sold To", "Customer", "Client".
- **vendor_name** (string): The business issuing the invoice (header/logo).
- **date** (string): Issue date. CONVERT to "YYYY-MM-DD" format if possible.
- **total_amount** (number): Final grand total (numeric only).
- **tax_amount** (number): Total tax value (numeric).
- **subtotal_amount** (number): Total before tax (numeric).
- **currency** (string): e.g. INR, USD.
- **items** (array): List of items with description, quantity, unitPrice, amount.

Note: If a field is not visible, return null. Return "CASH SALE" for customer if anonymous.
"""

# --- Models ---
class ChatRequest(BaseModel):
    message: str

# --- Endpoints ---

@app.get("/")
def read_root():
    return {"status": "VyaparAI Backend v2 Running"}

# --- Helper for Dashboard Data ---
def get_dashboard_stats(invoices_col):
    """
    Calculates real-time stats from the database to feed into the chatbot context.
    """
    stats = {
        "total_sales": 0,
        "total_purchases": 0,
        "sales_count": 0,
        "purchase_count": 0,
        "flagged_count": 0,
        "pending_count": 0,
        "verified_count": 0,
        "rejected_count": 0
    }
    
    if invoices_col is None:
        return stats

    try:
        # Sales
        sales = list(invoices_col.find({"type": "Sales"}))
        stats["total_sales"] = sum(inv.get("amount", 0) for inv in sales)
        stats["sales_count"] = len(sales)
        
        # Purchases
        purchases = list(invoices_col.find({"type": "Purchase"}))
        stats["total_purchases"] = sum(inv.get("amount", 0) for inv in purchases)
        stats["purchase_count"] = len(purchases)
        
        # Risks & Status
        stats["flagged_count"] = invoices_col.count_documents({"riskScore": {"$gte": 70}})
        stats["pending_count"] = invoices_col.count_documents({"status": {"$regex": "^Pending", "$options": "i"}})
        stats["verified_count"] = invoices_col.count_documents({"status": {"$regex": "^Verified", "$options": "i"}})
        stats["rejected_count"] = invoices_col.count_documents({"status": {"$regex": "^Rejected", "$options": "i"}})
        
    except Exception as e:
        logger.error(f"Error calculating stats: {e}")
        
    return stats

async def process_user_query(query_text: str):
    try:
        # Import MongoDB connection
        try:
            from db import invoices_col, vendors_col as vendors
        except ImportError:
            logger.error("Failed to import MongoDB connection")
            invoices_col = None
            vendors = None
        
        query = query_text.lower()
        original_message = query_text
        
        # 1. Fetch Dashboard Stats for Context (CRITICAL for answering general queries)
        db_stats = get_dashboard_stats(invoices_col)
        
        # Dashboard Summary / Overview Intent
        if any(word in query for word in ["dashboard", "summary", "overview", "kya chal raha hai", "status kya hai", "report"]):
            if "invoice" not in query and "sales" not in query: # Avoid clashing with specific queries
                 response = (
                     f"📊 **Dashboard Summary**\n\n"
                     f"💰 **Total Sales:** ₹{db_stats['total_sales']:,.2f} ({db_stats['sales_count']} invoices)\n"
                     f"🛒 **Total Purchases:** ₹{db_stats['total_purchases']:,.2f} ({db_stats['purchase_count']} invoices)\n\n"
                     f"⚠️ **Attention Needed:**\n"
                     f"• {db_stats['flagged_count']} High Risk Invoices (Check immediately!)\n"
                     f"• {db_stats['pending_count']} Pending Reviews\n\n"
                     f"✅ **Verified:** {db_stats['verified_count']} | ❌ **Rejected:** {db_stats['rejected_count']}"
                 )
                 return {"response": response}

        # Total sales query
        if any(word in query for word in ["sales", "bechna", "bech", "total sales", "kitna becha"]):
            if invoices_col is not None:
                return {"response": f"Aapki total sales: ₹{db_stats['total_sales']:,.2f} hai 💰\n\n{db_stats['sales_count']} sales invoices process ho chuke hain. Dashboard pe jaake aur details dekh sakte ho! 📊"}
            return {"response": "Sales data fetch karne mein problem aa rahi hai. Dashboard check karo! 📊"}
        
        # Total purchases query  
        if any(word in query for word in ["purchase", "kharida", "buying", "total purchase", "kitna kharch"]):
             if invoices_col is not None:
                return {"response": f"Aapke total purchases: ₹{db_stats['total_purchases']:,.2f} hain 🛒\n\n{db_stats['purchase_count']} purchase invoices process ho gaye hain. More details ke liye dashboard dekho! 📊"}
             return {"response": "Purchase data abhi fetch nahi ho pa raha. Dashboard try karo! 🛒"}
        
        # Flagged invoices query
        if any(word in query for word in ["flag", "risky", "kharab", "problem", "suspicious", "flagged invoice"]):
            if invoices_col is not None:
                try:
                    flagged = list(invoices_col.find({"riskScore": {"$gte": 70}}).sort("riskScore", -1).limit(5))
                    if flagged:
                        response = f"⚠️ **{len(flagged)} Invoices Flagged** (High Risk):\n\n"
                        for inv in flagged:
                            inv_id = inv.get("invoice_id") or str(inv.get("_id", ""))[:8]
                            score = inv.get("riskScore", 0)
                            reasons = inv.get("riskReasons", ["Unknown reason"])
                            response += f"🚨 **{inv_id}**: Risk {score}/100\n"
                            if reasons:
                                response += "   Reasons:\n"
                                for r in reasons:
                                    response += f"   • {r}\n"
                            else:
                                response += "   Reason: Unknown\n"
                            response += "\n"
                        response += "Dashboard pe jaake detail mein dekho! 🔍"
                        return {"response": response}
                    else:
                        return {"response": "Good news! 🎉 Koi bhi invoice flagged nahi hai. Sab safe aur verified hain! ✅"}
                except Exception as e:
                    logger.error(f"Error fetching flagged invoices: {e}")
            return {"response": "Flagged invoices ka data abhi fetch nahi ho pa raha. Dashboard check karo! ⚠️"}

        # --- NEW: Status Queries ---
        status_keywords = {
            "pending": ["pending", "baki", "process", "processing"],
            "verified": ["verified", "approve", "sahi", "done"],
            "rejected": ["rejected", "reject", "galat", "fail"],
            "review": ["review", "check", "under review"]
        }

        for status, keywords in status_keywords.items():
            if any(k in query for k in keywords) and any(w in query for w in ["kitne", "list", "dikhao", "count"]):
                if invoices_col is not None:
                    try:
                        # Match regex for status (case insensitive)
                        regex_status = {"$regex": f"^{status}", "$options": "i"}
                        count = invoices_col.count_documents({"status": regex_status})
                        
                        if count > 0:
                            items = list(invoices_col.find({"status": regex_status}).limit(3))
                            response = f"📊 Total {count} invoices '{status.capitalize()}' hain.\n\nRecent ones:\n"
                            for inv in items:
                                response += f"• {inv.get('invoice_id', 'Unknown')} - ₹{inv.get('amount', 0)}\n"
                            return {"response": response}
                        else:
                            return {"response": f"Filhal koi bhi invoice '{status.capitalize()}' status mein nahi hai. 👍"}
                    except Exception as e:
                        logger.error(f"Error status query: {e}")

        # --- NEW: Vendor Queries ---
        if "vendor" in query or "company" in query or "se" in query:
             # Basic extraction: try to find words starting with capital letters or assume user typed name
             # This is a heuristic. For better results, use NER.
             # Here we check if any known vendor name from DB exists in query
             if vendors is not None and invoices_col is not None:
                 try:
                     all_vendors = vendors.distinct("name")
                     found_vendor = next((v for v in all_vendors if v.lower() in query), None)
                     
                     if found_vendor:
                         vendor_invoices = list(invoices_col.find({"vendor": found_vendor}))
                         total_amt = sum(inv.get("amount", 0) for inv in vendor_invoices)
                         count = len(vendor_invoices)
                         return {"response": f"🏢 **{found_vendor}** se ab tak {count} invoices aaye hain.\n💰 Total Amount: ₹{total_amt:,.2f}\n\nAur kuch janna hai iske baare mein?"}
                 except Exception as e:
                     logger.error(f"Vendor query error: {e}")

        # --- NEW: Invoice ID Lookup (Robust) ---
        # Check if query contains any word that looks like an ID
        words = query.split()
        potential_ids = [w.strip(".,!?") for w in words if len(w) >= 3 and (w.isalnum() or "-" in w)]
        
        # Only search if we found potential IDs and query implies looking for details
        if potential_ids and invoices_col is not None:
             match_found = False
             for pid in potential_ids:
                 # Clean up PID
                 clean_pid = pid.upper()
                 # Try finding it
                 try:
                     inv = invoices_col.find_one({"$or": [
                         {"invoice_id": {"$regex": f"^{clean_pid}$", "$options": "i"}},
                         {"_id": {"$regex": f"^{clean_pid}$", "$options": "i"}},
                         {"invoice_id": {"$regex": f"^{clean_pid}", "$options": "i"}} # Partial match at start
                     ]})
                     
                     if inv:
                         status_icon = "✅" if inv.get("status") == "Verified" else "⚠️" if inv.get("riskScore", 0) > 50 else "⏳"
                         response = f"📄 **Invoice Details ({inv.get('invoice_id')})**\n" \
                                    f"🏢 Vendor: {inv.get('vendor', 'Unknown')}\n" \
                                    f"💰 Amount: ₹{inv.get('amount', 0):,.2f}\n" \
                                    f"📅 Date: {inv.get('invoiceDate') or inv.get('date')}\n" \
                                    f"📊 Status: {inv.get('status')} {status_icon}\n" \
                                    f"🛡️ Risk Score: {inv.get('riskScore', 0)}/100"
                         
                         # Add reasons if high risk
                         if inv.get("riskScore", 0) > 50:
                             reasons = inv.get("riskReasons", [])
                             if reasons:
                                 response += "\nReasons:\n" + "".join([f"\n• {r}" for r in reasons])
                                 
                         return {"response": response}
                 except Exception as e:
                     logger.error(f"ID lookup error loop: {e}")

        
        # Why specific invoice flagged
        if any(word in query for word in ["why flag", "kyu flag", "reason", "wajah", "kyun"]) and any(word in query for word in ["invoice", "bill"]):
            if invoices_col is not None:
                try:
                    # Try to extract invoice ID from message
                    words = original_message.split()
                    potential_ids = [w for w in words if len(w) >= 3 and (w.startswith("INV") or w.isalnum())]
                    
                    if potential_ids:
                        invoice_id = potential_ids[0]
                        invoice = invoices_col.find_one({"$or": [{"invoice_id": invoice_id}, {"_id": invoice_id}]})
                        
                        if invoice:
                            risk_score = invoice.get("riskScore", 0)
                            reasons = invoice.get("riskReasons", [])
                            
                            if risk_score >= 70:
                                response = f"Invoice {invoice_id} ko flag kiya gaya kyunki:\n\n"
                                response += f"🎯 Risk Score: {risk_score}/100\n\n"
                                response += "Reasons:\n"
                                for idx, reason in enumerate(reasons, 1):
                                    response += f"{idx}. {reason}\n"
                                response += "\nDashboard pe detail mein analysis dekho! 🔍"
                                return {"response": response}
                            else:
                                return {"response": f"Invoice {invoice_id} flagged nahi hai. Risk score sirf {risk_score}/100 hai - it's safe! ✅"}
                        else:
                            return {"response": f"Invoice {invoice_id} nahi mila database mein. ID check karke phir try karo! 🔍"}
                    
                    return {"response": "Invoice ID batao bhai! Example: 'Why was INV-001 flagged?' 🤔"}
                except Exception as e:
                    logger.error(f"Error checking invoice flag reason: {e}")
            return {"response": "Invoice details fetch karne mein problem hai. Dashboard dekho! 📊"}
        
        # Upload-related questions (Hinglish)
        if any(word in query for word in ["upload", "add invoice", "submit", "kaise upload"]):
            return {"response": "Invoice upload karna bahut easy hai! 🚀\n\n1. Dashboard pe jao\n2. 'Upload Sales Invoice' ya 'Upload Purchase Invoice' card pe click karo\n3. Apni file select karo (PDF, Excel, CSV, ya image)\n4. AI automatically sab data extract kar lega!\n\nBas kuch seconds mein process ho jayega! 💡"}
        
        # Risk score questions (Hinglish)
        if any(word in query for word in ["risk", "score", "fraud", "anomaly", "kaise check"]):
            return {"response": "Risk scores se pata chalta hai ki invoice safe hai ya nahi:\n\n📊 Low Risk (0-39): Safe aur verified ✅\n📈 Medium Risk (40-69): Review karna padega 👀  \n🚨 High Risk (70-100): Turant check karo! ⚠️\n\nHamara AI check karta hai:\n• Duplicate invoices\n• Unusual amounts\n• Weekend transactions\n• Benford's Law violations\n\nSabhi automated hai! 🤖"}
        
        # Format questions (Hinglish)
        if any(word in query for word in ["format", "file type", "support", "kaunse format"]):
            return {"response": "VyaparAI ye sab formats support karta hai:\n\n✅ PDF documents\n✅ Excel files (.xls, .xlsx)\n✅ CSV spreadsheets\n✅ Images (JPG, PNG)\n✅ Word documents (.doc, .docx)\n\nHamara Gemini-powered OCR sab kuch read kar leta hai! 🔍"}
        
        # Dashboard questions (Hinglish)
        if any(word in query for word in ["dashboard", "view", "see invoices", "kaise dekhe"]):
            return {"response": "Dashboard pe ye sab milega:\n\n📈 Total Sales aur Purchases\n🚨 Flagged Invoices (risk waale)\n⏳ Pending reviews\n📋 Complete invoice table with search\n\nSearch aur filter bhi kar sakte ho:\n• Date wise\n• Amount wise  \n• Risk score wise\n• Type (Sales/Purchase)\n\nBas login karo aur dekho! 👀"}
        
        # How it works (Hinglish)
        if any(word in query for word in ["how", "work", "process", "kaise kaam"]):
            return {"response": "VyaparAI 3 steps mein kaam karta hai:\n\n1️⃣ OCR Extraction: Gemini AI invoice read karke data nikalta hai\n2️⃣ Risk Analysis: Patterns check karke fraud detect karta hai\n3️⃣ Dashboard: Sab kuch organized display hota hai\n\nSab automatic hai, bas seconds mein! ⚡"}
        
        # General VyaparAI info (Hinglish)
        if any(word in query for word in ["what is", "vyaparai", "about", "kya hai"]):
            return {"response": "VyaparAI aapka smart invoice audit assistant hai! 🤖\n\nYe karta hai:\n✨ Automatic invoice data extraction\n🔍 Fraud aur anomalies detect karta hai\n📊 Risk analysis provide karta hai\n📈 Detailed reports generate karta hai\n\nGemini 2.5 Flash AI use karta hai - latest technology! 🚀"}
        
        # Try legacy service functions if available
        try:
            if intent == "GET_VENDOR_TRUST":
                res = get_vendor_trust(entities.get("vendor_name"))
            elif intent == "GET_LOW_TRUST_VENDORS":
                res = get_low_trust_vendors(60)
            elif intent == "GET_INVOICE_STATUS":
                res = get_invoice_status(entities.get("invoice_id"))
            else:
                res = None

            if res:
                if isinstance(res, dict) and "response" in res:
                    return res
                return {"response": str(res)}
        except Exception as e:
            logger.error(f"Legacy Intent Error: {e}")
            pass
        
        # Use Gemini for complex or unmatched queries (Hinglish context)
        if model:
            try:
                context_prompt = f"""You are VyaparAI Assistant, a helpful AI chatbot for an invoice audit platform.

Your responses must be in Hinglish (mix of Hindi and English), casual and friendly.

Context about VyaparAI:
- Businesses invoices upload aur analyze kar sakte hain
- PDF, Excel, CSV, images support karta hai
- Gemini AI use karta hai for OCR
- Risk scores (0-100) provide karta hai fraud detection ke liye
- Dashboard pe sab invoices dikhai dete hain
- Search, filtering, PDF reports - sab available hai

**REAL-TIME DASHBOARD DATA (Use this to answer queries):**
- Total Sales: ₹{db_stats['total_sales']:,.2f}
- Total Purchases: ₹{db_stats['total_purchases']:,.2f}
- High Risk Invoices: {db_stats['flagged_count']}
- Pending Reviews: {db_stats['pending_count']}
- Verified Invoices: {db_stats['verified_count']}
- Rejected Invoices: {db_stats['rejected_count']}

User question: {query_text}

Provide a helpful response in Hinglish (Hindi+English mix), 2-3 sentences max. Be friendly!"""
                
                response = model.generate_content(context_prompt)
                extracted_text = response.text.strip()
                if not extracted_text:
                     return {"response": "Mujhe samajh nahi aaya. Thoda aur clear bol sakte ho? 🤔"}
                return {"response": extracted_text}
            except Exception as e:
                logger.error(f"Gemini chat error: {e}")
        
        # Fallback response (Hinglish)
        return {"response": "Main help karne ke liye ready hoon! 🙌 Aap ye pooch sakte ho:\n• Invoice kaise upload kare?\n• Mere total sales kitne hain?\n• Kaunse invoices flagged hain?\n• Risk scores ka matlab kya hai?\n• Supported formats kya hain?"}
        
    except Exception as e:
        logger.error(f"Chat Processing Error: {e}")
        return {"response": "Abhi thoda problem aa raha hai. Thoda wait karo aur phir try karo! 😊"}

@app.post("/chat")
async def chat(req: ChatRequest):
    return await process_user_query(req.message)

@app.post("/upload-invoice")
async def upload_invoice(file: UploadFile = File(...)):
    logger.info(f"Received upload: {file.filename}")
    
    try:
        contents = await file.read()
        
        # 1. Call Gemini
        if not model:
            raise HTTPException(status_code=500, detail=f"AI Model not configured. Error: {init_error}")
            
        # Use simpler content generation call
        response = model.generate_content([INVOICE_PROMPT, {"mime_type": file.content_type, "data": contents}])
        text = response.text
        logger.info("Gemini response received.")
        
        # 2. Parse JSON
        clean_text = text.replace("```json", "").replace("```", "").strip()
        extracted_data = {}
        try:
            extracted_data = json.loads(clean_text)
        except json.JSONDecodeError:
            # Simple fallback regex or substring
            start = clean_text.find("{")
            end = clean_text.rfind("}") + 1
            if start != -1 and end != -1:
                 extracted_data = json.loads(clean_text[start:end])

        # 3. Validation / Defaults
        extracted_data.setdefault("invoice_number", extracted_data.get("invoice_no") or extracted_data.get("id"))
        extracted_data["customer_name"] = extracted_data.get("customer_name") or extracted_data.get("bill_to") or "CASH SALE"
        
        # 4. Deterministic Risk Engine
        # 4. Robust Risk Engine (Basic)
        risk_score = 0
        risk_reasons = []
        
        # A. Document Type Check (Critical)
        doc_text_lower = clean_text.lower()
        if any(keyword in doc_text_lower for keyword in ["quotation", "estimate", "proforma", "order confirmation"]):
            risk_score += 25
            risk_reasons.append("Document appears to be a Quote/Estimate, not an Invoice")

        # B. Missing Essential Fields (Basic)
        if not extracted_data.get("invoice_number"):
            risk_score += 15
            risk_reasons.append("Missing Invoice Number")
        
        if not extracted_data.get("date"):
            risk_score += 10
            risk_reasons.append("Missing Invoice Date")
            
        if not extracted_data.get("total_amount"):
            risk_score += 15
            risk_reasons.append("Missing Total Amount")

        # C. Keyword/Vendor Check
        vendor_name = (extracted_data.get("vendor_name") or "").lower()
        if any(bad in vendor_name for bad in ["test", "demo", "sample", "dummy"]):
            risk_score += 30
            risk_reasons.append(f"Suspicious Vendor Name: {vendor_name}")

        # D. Date Anomaly Check
        date_str = extracted_data.get("date")
        if date_str:
            inv_date = None
            # Try multiple date formats
            for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d", "%B %d, %Y", "%d %b %Y"):
                try:
                    inv_date = datetime.strptime(date_str, fmt)
                    break
                except ValueError:
                    continue
            
            if inv_date:
                logger.info(f"Parsed Date: {inv_date}")
                if inv_date > datetime.now():
                    risk_score += 30
                    risk_reasons.append(f"Future Date: {date_str}")
                # Too old (e.g., > 1 year)
                if (datetime.now() - inv_date).days > 365:
                    risk_score += 10
                    risk_reasons.append(f"Old Invoice (>1 year): {date_str}")
                
                # Weekend Check (New)
                if inv_date.weekday() >= 5: # 5=Saturday, 6=Sunday
                     risk_score += 5
                     risk_reasons.append(f"Issued on Weekend: {date_str}")
            else:
                logger.warning(f"Date parsing failed for: {date_str}")
                # Optional: penalize unparseable date?
                # risk_score += 10
                # risk_reasons.append(f"Unclear Date Format: {date_str}")

        # E. Amount Anomaly & Verification Check
        try:
            total = float(extracted_data.get("total_amount", 0))
            if total > 0:
                # Round number check
                if total > 500 and total % 100 == 0:
                    risk_score += 10
                    risk_reasons.append(f"Suspicious Round Amount: {total}")
                
                # Extreme values
                if total > 1000000:
                    risk_score += 15
                    risk_reasons.append(f"Unusually High Amount: {total}")
                elif total < 10:
                    risk_score += 15
                    risk_reasons.append(f"Unusually Low Amount: {total}")
                    
                # Arithmetic Verification (New)
                items = extracted_data.get("items", [])
                if items:
                    calculated_total = 0
                    for item in items:
                        # Try to get amount, or calc from qty * unit_price
                        amt = item.get("amount")
                        if amt:
                            calculated_total += float(amt)
                        else:
                            q = float(item.get("quantity", 0))
                            p = float(item.get("unitPrice", 0))
                            calculated_total += q * p
                    
                    # Allow small tolerance
                    if abs(calculated_total - total) > 5.0 and calculated_total > 0:
                         risk_score += 25
                         risk_reasons.append(f"Amount Mismatch: Line items total {calculated_total} != Grand Total {total}")
        except Exception as e:
            logger.warning(f"Amount/Date verification warning: {e}")

        # F. Duplicate Check
        try:
            inv_num = extracted_data.get("invoice_number")
            vendor = extracted_data.get("vendor_name")
            if inv_num and check_is_duplicate(inv_num, vendor):
                risk_score = 100
                risk_reasons.append(f"Duplicate Invoice: {inv_num}")
                extracted_data["is_duplicate"] = True
            else:
                extracted_data["is_duplicate"] = False
        except Exception as e:
            logger.warning(f"Duplicate check failed: {e}")
            extracted_data["is_duplicate"] = False

        risk_score = min(100, risk_score)
        
        extracted_data["riskScore"] = risk_score
        extracted_data["riskReasons"] = risk_reasons

        # Log the final response for debugging
        final_response = {
            "status": "success",
            "extracted_data_json": extracted_data
        }
        
        # Write to debug file
        with open("debug_risk.log", "a", encoding="utf-8") as f:
            f.write(f"\n--- Invoice Debug {datetime.now()} ---\n")
            f.write(f"Raw Date: {extracted_data.get('date')}\n")
            f.write(f"Parsed Date Object: {inv_date if 'inv_date' in locals() else 'None'}\n")
            f.write(f"Items Found: {len(extracted_data.get('items', []))}\n")
            f.write(f"Risk Score: {risk_score}\n")
            f.write(f"Risk Reasons: {risk_reasons}\n")
            f.write(f"Full JSON: {json.dumps(extracted_data, default=str)}\n")
            
        logger.info(f"Returning to Node Backend: {json.dumps(final_response, default=str)}")
        return final_response

    except Exception as e:
        logger.error(f"Processing Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))



    except Exception as e:
        logger.error(f"Upload failed: {e}")
        return {"status": "error", "message": str(e)}

@app.get("/invoice-data/{invoice_id}")
async def get_invoice_data_endpoint(invoice_id: str):
    return get_invoice_status(invoice_id)

@app.post("/chat-audio")
async def chat_audio(file: UploadFile = File(...)):
    try:
        # Read audio file
        audio_content = await file.read()
        
        # Prepare parts for Gemini
        # We assume webm or mp3 based on likely browser recording
        # Gemini supports common audio formats. MIME type is important.
        mime_type = file.content_type or "audio/webm"
        
        # 1. Transcribe the audio
        if not model:
            return {"response": "AI Model connect nahi hai. Please check connection! ⚠️"}

        prompt = "Transcribe this audio to text exactly. Return ONLY the text, no intro or outro."
        
        response = model.generate_content([
            prompt,
            {"mime_type": mime_type, "data": audio_content}
        ])
        
        transcribed_text = response.text.strip()
        logger.info(f"Audio Transcribed: {transcribed_text}")
        
        # 2. Process the text query using the shared logic
        return await process_user_query(transcribed_text)

    except Exception as e:
        logger.error(f"Audio Chat Error: {e}")
        return {"response": "Audio samajh nahi aaya. Please dobara try karein ya text likhein! 🎤❌"}
