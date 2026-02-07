import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv(override=True)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
print(f"DEBUG: Connecting to MONGO_URI: {MONGO_URI}")
client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000) # 2s timeout
db = client["baikhata_ai"]

# Collections
vendors_col = db["vendors"]
invoices_col = db["invoices"]
