Tomato AI Advisory API (Backend)

Quick start (Windows PowerShell):
1) cd backend
2) python -m venv .venv
3) . .venv\Scripts\Activate.ps1
4) pip install -r requirements.txt
5) uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Health: http://localhost:8000/health
Docs: http://localhost:8000/docs

Structure
- app/
  - main.py
  - models/schemas.py
  - routers/
    - advisory.py
    - accounting.py
- requirements.txt
