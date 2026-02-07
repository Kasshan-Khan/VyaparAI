def calculate_risk_score(
    invoice_data: dict,
    vendor_data: dict,
    compliance_data: dict
):
    """
    Calculate overall fraud risk score (0–100)
    """

    risk_reasons = []

    # 1️ INVOICE-LEVEL RISK
    invoice_risk = 0

    if invoice_data.get("invoice_number") is None:
        invoice_risk += 15
        risk_reasons.append("Missing invoice number")

    if invoice_data.get("date") is None:
        invoice_risk += 10
        risk_reasons.append("Missing invoice date")

    if invoice_data.get("total_amount") is None:
        invoice_risk += 15
        risk_reasons.append("Missing total amount")

    if invoice_data.get("is_duplicate", False):
        invoice_risk = 90  # Force high risk for duplicates
        risk_reasons.append("Duplicate invoice detected")
        # Ensure overall risk hits 90+
        
    invoice_risk = min(invoice_risk, 100)

    # 2 VENDOR-LEVEL RISK
    vendor_risk = 0

    if vendor_data.get("past_dispute", False):
        vendor_risk += 15
        risk_reasons.append("Vendor has past disputes")
    
    if vendor_data.get("past_dispute") is None:
        vendor_risk += 15
        risk_reasons.append("Vendor has past disputes")

    if vendor_data.get("invoice_frequency_spike", False):
        vendor_risk += 20
        risk_reasons.append("Unusual invoice frequency spike")
    
    if vendor_data.get("invoice_frequency_spike") is None:
        vendor_risk += 20
        risk_reasons.append("Unusual invoice frequency spike")

    vendor_risk = min(vendor_risk, 30)

    # 3️ COMPLIANCE & TAX RISK
    compliance_risk = 0

    if compliance_data.get("gst_mismatch", False):
        compliance_risk += 15
        risk_reasons.append("GST mismatch detected")

    if compliance_data.get("gst_mismatch") is None:
        compliance_risk += 15
        risk_reasons.append("GST mismatch detected")

    if compliance_data.get("missing_tax", False):   
        compliance_risk += 15
        risk_reasons.append("Missing tax information")

    if compliance_data.get("missing_tax") is None:
        compliance_risk += 15
        risk_reasons.append("Missing tax information")  

    compliance_risk = min(compliance_risk, 20)

    # FINAL SCORE
    # FINAL SCORE
    # If duplicate, ensure risk is at least 90
    if invoice_data.get("is_duplicate", False):
        risk_score = 90
    else:
        risk_score = invoice_risk + vendor_risk + compliance_risk
    
    risk_score = max(0, min(risk_score, 100))

    if risk_score <= 30:
        risk_level = "Low"
    elif risk_score <= 60:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "risk_reasons": risk_reasons,
        "breakdown": {
            "invoice_risk": invoice_risk,
            "vendor_risk": vendor_risk,
            "compliance_risk": compliance_risk
        }
    }
