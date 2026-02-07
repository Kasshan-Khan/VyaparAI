import os
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Read API key securely
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")

if not SARVAM_API_KEY:
    raise RuntimeError("SARVAM_API_KEY is not set in environment variables")

SARVAM_URL = "https://api.sarvam.ai/vision"

def sarvam_ocr_detailed(image_bytes):
    headers = {
        "API-Subscription-Key": SARVAM_API_KEY
    }

    files = {
        "file": ("invoice.jpg", image_bytes, "image/jpeg")
    }

    data = {
        "prompt_type": "default_ocr"
    }

    response = requests.post(
        SARVAM_URL,
        headers=headers,
        files=files,
        data=data,
        timeout=30
    )

    if response.status_code != 200:
        return {"error": response.text, "status_code": response.status_code}

    return response.json()

def sarvam_ocr(image_bytes):
    result = sarvam_ocr_detailed(image_bytes)
    return result.get("text", "")

