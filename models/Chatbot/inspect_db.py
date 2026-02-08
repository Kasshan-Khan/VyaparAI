import os
import pymongo
from dotenv import load_dotenv

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
client = pymongo.MongoClient(MONGO_URI)
invoices_ai = list(client["baikhata_ai"]["invoices"].find())
print(f"baikhata_ai Invoices: {len(invoices_ai)}")

print("Databases:", client.list_database_names())

for db_name in client.list_database_names():
    if db_name in ['admin', 'local']: continue
    db = client[db_name]
    if "invoices" in db.list_collection_names():
        count = db["invoices"].count_documents({})
        print(f"DB: {db_name} | Count: {count}")
        if count > 0:
             sample = db["invoices"].find_one()
             print(f"Sample Keys: {list(sample.keys())}")


