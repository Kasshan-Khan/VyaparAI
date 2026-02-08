import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

with open("available_models.txt", "w") as f:
    f.write("Available models that support generateContent:\n\n")
    for model in genai.list_models():
        if 'generateContent' in model.supported_generation_methods:
            f.write(f"✓ {model.name}\n")
            f.write(f"  Display: {model.display_name}\n") 
            f.write(f"  Description: {model.description[:100] if model.description else 'N/A'}\n")
            f.write("\n")
    
print("Models written to available_models.txt")
