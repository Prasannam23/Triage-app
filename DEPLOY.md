# Deploy

Push this folder to one GitHub repository (never commit .env files).

## 1. Database
Create a Postgres database (for example on Neon, or a paid Render database)
and copy its connection string. Render's free Postgres expires after 30 days.

## 2. Backend on Render (New > Web Service)
- Root Directory: backend
- Runtime: Python 3
- Build Command: pip install -r requirements.txt
- Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
- Health Check Path: /health
- Environment:
  - DATABASE_URL = your connection string
  - ANTHROPIC_API_KEY = your key
  - CORS_ORIGINS = https://your-app.vercel.app
  - PYTHON_VERSION = 3.12.8

## 3. Frontend on Vercel (Add New > Project)
- Root Directory: frontend
- Environment: NEXT_PUBLIC_API_URL = https://your-api.onrender.com

## 4. Connect them
Set CORS_ORIGINS on Render to your real Vercel address (no trailing slash) and redeploy.
If you change NEXT_PUBLIC_API_URL later, redeploy the frontend.

## Warning
There is no login: anyone with the address can read and delete tickets,
and new tickets spend your API credit.
