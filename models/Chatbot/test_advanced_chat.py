import requests
import json

BASE_URL = "http://127.0.0.1:8000/chat"

queries = [
    "Kitne verified invoices hain?",
    "11473 ka status batao",
    "Reliance se kitne invoices hain?"
]

for q in queries:
    print(f"\nQuery: {q}")
    try:
        r = requests.post(BASE_URL, json={"message": q})
        print(f"Response: {r.json().get('response')}")
    except Exception as e:
        print(f"Error: {e}")
