# Triage API

    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env             # add ANTHROPIC_API_KEY
    uvicorn main:app --reload --port 8000

API docs: http://localhost:8000/docs

In the frontend, set NEXT_PUBLIC_API_URL=http://localhost:8000 in .env.local.

- Without an API key, tickets are sorted by simple keyword rules, not AI.
- There is no login. Add authentication before putting this on the internet.
- Locally data goes in SQLite. In production set DATABASE_URL to Postgres.

## n8n alerts
Import `n8n/triage-urgent.json` into n8n, add a Header Auth credential (name `X-Triage-Secret`)
and SMTP details, then activate it. Set `N8N_WEBHOOK_URL` (production URL) and
`N8N_WEBHOOK_SECRET` on the backend.
