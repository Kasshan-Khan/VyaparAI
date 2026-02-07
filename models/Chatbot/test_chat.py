import requests

url = "http://127.0.0.1:8000/chat"
payload = {"message": "What is the trust score for Global Supplies?"}

try:
    response = requests.post(url, json=payload)
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Error:", e)
