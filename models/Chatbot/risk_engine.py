def calculate_risk_score(
    invoice_data: dict,
    vendor_data: dict,
    compliance_data: dict
):
    """
    Calculate overall risk score (0–100)
    """

    # ============================
    # 1️⃣ INVOICE-LEVEL RISK
    # ============================
    invoice_risk = 0

    if not invoice_data.get("invoice_number"):
        invoice_risk += 15

    if not invoice_data.get("date"):
        invoice_risk += 10

    if not invoice_data.get("total_amount"):
        invoice_risk += 15

    if invoice_data.get("is_duplicate"):
        invoice_risk += 30

    if invoice_data.get("amount_anomaly"):
        invoice_risk += 20

    # Cap at 50
    invoice_risk = min(invoice_risk, 50)

    # ============================
    # 2️⃣ VENDOR-LEVEL RISK
    # ============================
    vendor_risk = 0

    if vendor_data.get("past_dispute"):
        vendor_risk += 15

    if vendor_data.get("invoice_frequency_spike"):
        vendor_risk += 20

    # Cap at 30
    vendor_risk = min(vendor_risk, 30)

    # ============================
    # 3️⃣ COMPLIANCE & TAX RISK
    # ============================
    compliance_risk = 0

    if compliance_data.get("gst_mismatch"):
        compliance_risk += 15

    if compliance_data.get("missing_tax"):
        compliance_risk += 15

    # Cap at 20
    compliance_risk = min(compliance_risk, 20)

    # ============================
    # FINAL RISK SCORE
    # ============================
    risk_score = invoice_risk + vendor_risk + compliance_risk

    # Clamp safety
    risk_score = max(0, min(risk_score, 100))

    # ============================
    # RISK LEVEL
    # ============================
    if risk_score <= 30:
        risk_level = "Low"
    elif risk_score <= 60:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "breakdown": {
            "invoice_risk": invoice_risk,
            "vendor_risk": vendor_risk,
            "compliance_risk": compliance_risk
        }
    }
