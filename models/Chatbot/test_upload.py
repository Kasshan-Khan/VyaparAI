import requests
import os
from pathlib import Path

# Test if Python service is reachable
print("Testing Python OCR Service...")

# Create a simple test image file
test_file_path = Path(__file__).parent / "test_invoice.txt"
test_file_path.write_text("INVOICE\nInvoice #: 12345\nDate: 2024-01-01\nTotal: $500.00")

try:
    with open(test_file_path, 'rb') as f:
        files = {'file': ('test_invoice.txt', f, 'text/plain')}
        response = requests.post('http://127.0.0.1:8000/upload-invoice', files=files, timeout=30)
    
    print(f"\n✓ Status Code: {response.status_code}")
    print(f"✓ Response Headers: {dict(response.headers)}")
    print(f"\n✓ Response Body:\n{response.text}")
    
    if response.status_code == 200:
        print("\n✅ SUCCESS: Python service is working!")
    else:
        print(f"\n❌ FAIL: Got status {response.status_code}")
        
except requests.exceptions.ConnectionError:
    print("\n❌ FAIL: Cannot connect to http://127.0.0.1:8000")
    print("Is the Python service running?")
except Exception as e:
    print(f"\n❌ ERROR: {e}")
finally:
    # Cleanup
    if test_file_path.exists():
        test_file_path.unlink()
