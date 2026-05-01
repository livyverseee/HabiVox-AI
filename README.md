# Habivox AI

Habivox AI is a fullstack, voice-powered productivity app for students with a scroll-based immersive interface and a Goal Bank habit loop.

## Stack

- Frontend: Next.js (App Router), Tailwind CSS, Framer Motion
- Backend: FastAPI
- Database/Auth: Firebase Firestore + Firebase Authentication
- Voice: Web Speech API
- AI command parsing: Ollama

## Project Structure

- `frontend/` - SPA experience after login with vertically snapped sections
- `backend/` - FastAPI API for tasks, goal bank, and voice command parsing

## Frontend Setup

1. Open `frontend/.env.example` and copy values into `frontend/.env.local`
2. Install dependencies:
   - `cd frontend`
   - `npm install`
3. Run:
   - `npm run dev`

## Backend Setup

1. Create virtual environment and install:
   - `cd backend`
   - `python -m venv .venv`
   - `.venv\Scripts\activate`
   - `pip install -r requirements.txt`
2. Copy `backend/.env.example` to `backend/.env`
3. Download Firebase service account JSON and place it at `backend/service-account.json`
4. Run:
   - `uvicorn app.main:app --reload --port 8000`

## Firebase Setup

1. Create a Firebase project
2. Enable **Email/Password** under Authentication
3. Create Firestore database
4. Add web app credentials to frontend env
5. Generate service account key and use for backend credentials path

## API Docs

When backend is running:

- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

### Endpoints

- `POST /tasks` - create task
- `GET /tasks?user_id=...` - list user tasks
- `PUT /tasks/{id}?user_id=...` - update task
- `DELETE /tasks/{id}?user_id=...` - delete task
- `GET /goal?user_id=...` - get goal progress
- `POST /goal` - initialize goal
- `POST /claim-coin` - claim one daily coin
- `POST /voice-command` - parse voice text using Ollama

## UX Features Included

- Full-screen vertical section flow with `scroll-snap-type: y mandatory`
- Layered parallax background with Framer Motion
- Glassmorphism + pastel gradients
- Animated login experience
- Daily Goal Bank with coin drop, bounce, and one-claim-per-day logic
- Voice commands that can add tasks or start focus timers
- Dedicated sections for Tasks, Focus, and Pomodoro
