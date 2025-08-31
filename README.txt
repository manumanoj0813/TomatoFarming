Tomato Farming MVP (Advisory + Accounting)

Structure
- backend/
  - app/
    - main.py
    - models/schemas.py
    - routers/
      - advisory.py
      - accounting.py
  - requirements.txt
- frontend/
  - index.html
  - vite.config.ts
  - package.json
  - tsconfig.json
  - src/
    - main.tsx
    - App.tsx
- Dockerfile (backend only)

Run Backend (Windows PowerShell)
1) cd backend
2) python -m venv .venv   (or: py -3.11 -m venv .venv)
3) . .venv\Scripts\Activate.ps1
4) pip install -r requirements.txt
5) uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
Health: http://localhost:8000/health  Docs: http://localhost:8000/docs

Run Frontend
1) cd frontend
2) (optional) create .env with: VITE_API_BASE_URL=http://localhost:8000
3) npm install
4) npm run dev
Open http://localhost:5173

Notes
- The frontend is a minimal scaffold calling /advisory/recommendations.
- Accounting endpoints are in-memory; swap to Postgres in production.
