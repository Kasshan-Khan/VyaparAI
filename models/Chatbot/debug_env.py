from dotenv import load_dotenv
import os

load_dotenv()
print("DEBUG: MONGO_URI is:", os.getenv("MONGO_URI"))
