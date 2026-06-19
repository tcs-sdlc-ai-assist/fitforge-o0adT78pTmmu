# FitForge

A unified fitness and nutrition tracking platform for individuals and coaches. FitForge brings workout planning, session logging, nutrition tracking, body metrics, progress dashboards, and coach-client collaboration into a single application.

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | React 18 + TypeScript (Vite SPA)    |
| Backend    | Python 3.11+ — FastAPI              |
| Database   | MongoDB 7 (Motor / Beanie async ODM)|
| Auth       | JWT (HS256)                         |
| Deployment | Docker & Docker Compose             |

## Project Structure

```
fitforge/
├── frontend/          # Vite + React + TypeScript SPA
├── backend/           # FastAPI REST API
├── docker-compose.yml # Orchestrates all services
├── .env.example       # Root environment variable template
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9 (frontend)
- **Python** ≥ 3.11 and **pip** (backend)
- **MongoDB** 7+ running locally, or use Docker Compose
- **Docker** and **Docker Compose** (optional, for containerised setup)

## Getting Started (Local Development)

### 1. Clone and configure environment

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

Edit each `.env` file to set the required values (see comments inside each file).

### 2. Start the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API is available at **http://localhost:8000**. Health check: `GET /api/health`.

### 3. Start the frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The SPA is available at **http://localhost:5173**.

### 4. Verify

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend health: [http://localhost:8000/api/health](http://localhost:8000/api/health)
- API docs (Swagger): [http://localhost:8000/docs](http://localhost:8000/docs)

## Running with Docker Compose

```bash
docker compose up --build
```

This starts three services:

| Service    | Port  | Description                        |
| ---------- | ----- | ---------------------------------- |
| `frontend` | 3000  | Production build served by Nginx   |
| `backend`  | 8000  | FastAPI application via Uvicorn    |
| `mongo`    | 27017 | MongoDB 7 with persistent volume   |

To stop all services:

```bash
docker compose down
```

To stop and remove volumes (⚠️ deletes database data):

```bash
docker compose down -v
```

## API Versioning

All backend routes are prefixed with `/api/v1/`. Key endpoint groups:

- `POST /api/v1/auth/login` — Authenticate and receive a JWT
- `GET  /api/v1/exercises` — Exercise library
- `POST /api/v1/plans` — Workout plan builder
- `POST /api/v1/sessions` — Workout logging
- `POST /api/v1/meals` — Nutrition logging
- `GET  /api/v1/foods/search` — Food database search
- `GET  /api/v1/progress/strength` — Progress dashboards
- `GET  /api/v1/coach/clients/{id}/adherence` — Coach adherence view
- `GET  /api/health` — Health check

## Features

- **Exercise Library** — Browse pre-populated exercises or create custom ones
- **Workout Plan Builder** — Build plans with days, exercises, sets, reps, and progression
- **Workout Logging** — Log sets with weight/reps, rest timer, offline support
- **Nutrition Logging** — Search a food database, log meals, track daily macros
- **Body Metrics** — Track weight, measurements, and progress photos
- **Progress Dashboards** — Visualise strength, volume, weight, and macro trends
- **Goal Setting** — Set target weight and macro goals
- **Coach Role** — Assign plans to clients, monitor adherence with explicit consent
- **Reminders & Streaks** — Stay consistent with logging reminders and streak tracking
- **Plan Templates** — Duplicate and reuse workout plan templates

## Environment Variables

See `.env.example` in the project root, `frontend/.env.example`, and `backend/.env.example` for the full list of configuration variables with descriptions.

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification of this software is strictly prohibited.
