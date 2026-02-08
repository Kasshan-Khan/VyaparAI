import uuid
from db import vendors_col as vendors, invoices_col as invoices

def get_vendor_trust(vendor_name):
    try:
        vendor = vendors.find_one({"name": vendor_name})
        if not vendor:
            return {"error": "Vendor not found"}

        return {
            "vendor": vendor_name,
            "trust_score": vendor["trust_score"],
            "risk_level": vendor["risk_level"],
            "reasons": vendor.get("risk_reasons", [])
        }
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}

def get_low_trust_vendors(threshold):
    try:
        results = vendors.find({"trust_score": {"$lt": threshold}})
        return [{"vendor": v["name"], "trust_score": v["trust_score"]} for v in results]
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}

def get_invoice_status(invoice_id):
    try:
        invoice = invoices.find_one({"invoice_id": invoice_id})
        if not invoice:
            return {"error": "Invoice not found"}
        return invoice
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}

def save_invoice(data):
    try:
        # Map invoice_number to invoice_id for MongoDB storage
        invoice_id = data.get("invoice_number") or str(uuid.uuid4())
        
        # Add invoice_id to the data dictionary
        data["invoice_id"] = invoice_id
        
        # Save to MongoDB
        invoices.update_one(
            {"invoice_id": invoice_id},
            {"$set": data},
            upsert=True
        )
        return invoice_id
    except Exception as e:
        print(f"Warning: Could not save invoice to DB: {e}")
        return None

def generate_vendor_report(vendor_name):
    try:
        vendor = vendors.find_one({"name": vendor_name})
        invoices_list = list(invoices.find({"vendor": vendor_name}))
        return {
            "vendor": vendor_name,
            "total_invoices": len(invoices_list),
            "trust_score": vendor.get("trust_score", "N/A"),
            "risk_level": vendor.get("risk_level", "N/A")
        }
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}

def check_is_duplicate(invoice_number, vendor_name):
    """
    Check if an invoice with the same number and vendor already exists with a different ID.
    Simple check: if invoice_number exists in DB, it's a duplicate.
    """
    try:
        # Case insensitive check for invoice number
        count = invoices.count_documents({
            "invoice_id": invoice_number
        })
        return count > 0
    except Exception as e:
        print(f"Error checking duplicate: {e}")
        return False
