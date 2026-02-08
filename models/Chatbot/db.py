import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv(override=True)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
print(f"DEBUG: Connecting to MONGO_URI: {MONGO_URI}")
client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000) # 2s timeout
# Connect to default database (usually 'test' or from URI)
try:
    db = client.get_default_database()
    print(f"DEBUG: Connected to database: {db.name}")
except Exception as e:
    print(f"Warning: Could not get default database, falling back to 'test'. Error: {e}")
    db = client["test"]

# Collections
vendors_col = db["vendors"]
invoices_col = db["invoices"]
