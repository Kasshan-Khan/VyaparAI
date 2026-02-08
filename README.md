# VyaparAI - Intelligent Invoice Audit & Risk Management Platform 🚀

VyaparAI is a next-generation invoice audit automation platform designed to help businesses detect fraud, verify documents, and gain real-time financial insights. Powered by **Google Gemini 2.5 Flash**, it automates data extraction, performs robust risk analysis, and provides an interactive Hinglish AI assistant.

---

## 🌟 Key Features

### 1. **Auto-Pilot Invoice Processing**
-   **Multi-Format Support**: Upload PDF, Excel, CSV, or Image invoices.
-   **AI OCR Extraction**: Instantly extracts Invoice #, Date, Vendor, Line Items, Amounts, and Taxes.
-   **Verification**: Automatic cross-check of line item totals vs. grand total.

### 2. **Robust Risk Engine 🛡️**
Detects anomalies and potential fraud with a granular scoring system (0-100):
-   **Duplicate Detection**: Flags already processed invoice numbers.
-   **Date Anomalies**: Warns about future dates, old invoices, or weekend transactions.
-   **Amount Checks**: Flags unusually high/low amounts or suspicious "round number" totals.
-   **Document Type**: Distinguishes between Invoices vs. Estimates/Quotes.

### 3. **Smart Hinglish Chatbot 🤖**
An context-aware AI assistant that understands **Hindi + English (Hinglish)** commands via **Text or Voice**.
-   **Dashboard Aware**: "Mera total sales kitna hai?" -> Returns real-time database stats.
-   **Voice Interface**: Ask questions naturally using the microphone.
-   **Status Queries**: "Invoice 123 verified hai ya nahi?"
-   **Upload Assistance**: Guides users on how to use the platform.

### 4. **Audit Dashboard**
-   Real-time overview of Total Sales, Purchases, and Pending Reviews.
-   Visual Risk Indicators (Green/Orange/Red flags).
-   **Detailed Audit Service**: Generates downloadable PDF reports with line-item details and risk breakdown.

---

## 🛠️ Tech Stack

### **Frontend**
-   **React** (Vite)
-   **TypeScript**
-   **Tailwind CSS**
-   **Shadcn UI** (Components)
-   **Framer Motion** (Animations)

### **Backend**
-   **Node.js** (Express)
-   **MongoDB** (Database)
-   **Mongoose** (ODM)

### **AI Microservice**
-   **Python** (FastAPI)
-   **Google Gemini 2.5 Flash** (Vision & NLP)
-   **Uvicorn** (ASGI Server)

---

## 🚀 Getting Started

### Prerequisites
-   Node.js & npm
-   Python 3.8+
-   MongoDB (Running locally or Atlas URI)
-   Google Gemini API Key

### Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/yourusername/VyaparAI.git
    cd VyaparAI
    ```

2.  **Setup Backend (Node.js)**
    ```bash
    cd backend
    npm install
    # Create .env file
    echo "PORT=5000" > .env
    echo "MONGODB_URI=your_mongo_uri" >> .env
    echo "GEMINI_API_KEY=your_gemini_key" >> .env
    npm start
    ```

3.  **Setup AI Service (Python)**
    ```bash
    cd ../models/Chatbot
    python -m venv venv
    .\venv\Scripts\Activate  # Windows
    # source venv/bin/activate # Mac/Linux
    pip install -r requirements.txt
    # Create .env file with GEMINI_API_KEY and MONGO_URI
    python -m uvicorn app:app --reload --port 8000
    ```

4.  **Setup Frontend (React)**
    ```bash
    cd ../../frontend
    npm install
    npm run dev
    ```

5.  **Access the App**
    -   Frontend: `http://localhost:5173`
    -   Backend API: `http://localhost:5000`
    -   AI Service: `http://localhost:8000`

---

## 📸 Screenshots

*(Add screenshots of Dashboard, Upload Page, and Chatbot here)*

## 🤝 Contribution
Contributions are welcome! Please fork the repo and submit a PR.
