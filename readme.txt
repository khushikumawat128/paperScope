PaperScope Analyzer

Intelligent paper analysis tool built with a Python-based AI backend to analyze academic documents and generate categorized, exam-oriented question summaries.

🚀 Features
AI-Powered PDF Analysis – Upload academic papers and receive AI-generated, exam-focused questions
Python AI Pipeline – Document parsing, chunking, and prompt orchestration handled via Python services
Automatic PDF Compression – Large PDFs are optimized before processing
User Authentication – Secure login with email/password and Google OAuth
Persistent Analysis History – All results stored per user and retrievable anytime
Categorized Question Output – Questions grouped by importance (High / Medium / Low)
Batch Paper Analysis – Analyze multiple research papers in one request
PDF Report Export – Download structured analysis reports
Progress Tracking – Real-time status updates for long-running AI jobs
🧠 System Architecture
Frontend (Web UI)
      ↓
Python API (FastAPI)
      ↓
PDF Processing (PyMuPDF / pdfplumber)
      ↓
Text Chunking & Prompt Engine
      ↓
Google Gemini 2.0 Flash API
      ↓
Post-processing & Categorization
      ↓
PostgreSQL (Supabase)
🛠️ Tech Stack

Backend (Core System)
Language: Python 3.10+
API Framework: FastAPI
PDF Parsing: PyMuPDF, pdfplumber
Text Processing: LangChain-style chunking logic
Authentication: Supabase Auth
Database: PostgreSQL (Supabase)
Background Jobs: Async task execution (asyncio / background workers)

Frontend
Framework: Next.js (UI only)
Styling: Tailwind CSS + shadcn/ui
State Management: React Context

Deployment
Backend: Python service
Frontend: Vercel for host
Database: Supabase

📋 Prerequisites

Python 3.10 or higher
Node.js 18+ (for frontend only)
Supabase account
Google OAuth credentials

🔧 Environment Variables
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# Backend
DATABASE_URL=your_postgres_url
JWT_SECRET=your_jwt_secret
📦 Installation
Backend (Python)
git clone https://github.com/khushikumawat128/paper-scope.git
cd paper-scope/backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
Frontend
cd ../frontend
bun install
bun run dev
📖 Usage Guide
User Flow
Sign up or log in
Upload one or more academic PDFs
Backend extracts and chunks text using Python
Gemini AI generates question sets
Python service categorizes and validates output
Results saved to database
User views or downloads PDF report

📁 Project Structure
backend/
├── main.py               # FastAPI entry point
├── services/
│   ├── pdf_parser.py     # PDF text extraction
│   ├── compressor.py    # PDF optimization
│   ├── gemini_client.py # Gemini API integration
│   └── analyzer.py      # Question generation logic
├── models/
│   └── schemas.py       # Pydantic models
├── db/
│   └── supabase.py      # Database access
└── utils/
    └── prompts.py       # Prompt templates


frontend/
├── components/
├── app/
└── auth/
🗄️ Database Schema
chat_history
id UUID PRIMARY KEY
user_id UUID
session_id UUID
session_name TEXT
document_count INTEGER
analysis_data JSONB
created_at TIMESTAMP
Row Level Security ensures user isolation.

🔐 Security
Python-side input validation
Secure API routes via Supabase JWTs
RLS policies on all tables
Secrets managed via environment variables
OAuth handled server-side

🐛 Troubleshooting
Slow analysis
Large PDFs are chunked intelligently
Gemini requests are batched asynchronously
Authentication issues
Verify Supabase keys and OAuth redirect URLs
Empty results
Check Gemini API quota
Review backend logs

📞 Support
GitHub Issues
code documentation
Backend logs via FastAPI

🔗 Links
GitHub Repo: https://github.com/khushikumawat128/paper-scope


