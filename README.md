# FastAPI + TypeScript Items CRUD

## Stack
- Backend: Python 3, FastAPI, SQLAlchemy, SQLite
- Frontend: React + TypeScript (Vite), Axios
- Tests: pytest + FastAPI TestClient
- Coding agent: Cursor

## Endpoints
- GET /health
- GET /items
- POST /items
- PUT /items/{id}
- PATCH /items/{id}   (if added via Cursor Agent)
- DELETE /items/{id}

## Run locally
Backend:
  cd backend
  python -m venv venv
  venv\Scripts\python.exe -m pip install -r requirements.txt
  venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000

Frontend:
  cd frontend
  npm install
  npm run dev

Tests:
  cd backend
  venv\Scripts\python.exe -m pytest -q

## How I used Cursor
- Used Cursor Agent to add PATCH /items/{id} with partial-update semantics and tests.
- Reviewed the diff for partial-update logic, existing PUT unchanged, 404 on unknown id, and test isolation.
- Added `.cursorignore` for `backend/venv/` and `frontend/node_modules/`.

## Architecture notes
- Backend is stateless; SQLite is the only state.
- Frontend calls the backend via typed Axios helpers.
- CORS is restricted to `http://localhost:5173`.
- Tests use an in-memory SQLite DB with StaticPool and reset per test.
