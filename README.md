# StudyBuddy AI

An AI-powered study companion: chat-based tutoring, quiz generation, flashcards,
and progress tracking, built on React + FastAPI + MySQL + Google Gemini.

## Status of each part

| Part | Feature | Status |
|---|---|---|
| 1 | React + Tailwind + Routing | ✅ Complete (React Router v7, protected routes) |
| 2 | Login & Signup UI | ✅ Complete, wired to real JWT auth |
| 3 | FastAPI backend | ✅ Complete (auth, ai, quiz, flashcards, progress routers) |
| 4 | MySQL database | ✅ Complete (SQLAlchemy models + PyMySQL) |
| 5 | Gemini API integration | ✅ Complete (`google-genai` SDK) |
| 6 | AI Tutor | ✅ Complete (chat UI + history) |
| 7 | Quiz Generator | ✅ Complete (generate, take, auto-grade) |
| 8 | Flashcards | ✅ Complete (generate, flip-card review) |
| 9 | Progress Dashboard | ✅ Complete (stats + Chart.js line chart) |
| 10 | Deployment (Vercel + AWS) | ✅ Configs included, see below |

## ⚠️ Before you push this anywhere

The original repo had a **live Postgres connection string and a Gemini API
key committed in `backend/.env`**. Both have been replaced with placeholders
in this version, but the real values are still visible in your git history.

1. **Rotate both credentials now** — revoke the old Gemini key in
   [Google AI Studio](https://aistudio.google.com/app/apikey) and reset the
   database password.
2. `backend/.env` is now git-ignored — fill it in locally with new secrets,
   never commit it.
3. If this repo is public, consider scrubbing history with
   [`git filter-repo`](https://github.com/newren/git-filter-repo) or simply
   creating a fresh repo, since old commits still contain the leaked values.

## Project structure

```
studybuddy_AI/
├── backend/          FastAPI app
│   ├── database/     SQLAlchemy engine/session
│   ├── models/        User, Note, Quiz, FlashcardDeck, Flashcard
│   ├── schemas/       Pydantic request/response models
│   ├── routes/        auth, ai, quiz, flashcards, progress
│   ├── services/      gemini_service.py (chat, quiz gen, flashcard gen)
│   ├── utils/         security.py (JWT/bcrypt), deps.py (get_current_user)
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
└── frontend/         React (Vite) app
    ├── src/
    │   ├── api/api.js         axios instance + JWT interceptor
    │   ├── context/AuthContext.jsx
    │   ├── components/        Layout, Sidebar, Navbar, ProtectedRoute
    │   └── pages/              Login, Signup, Dashboard, Tutor, Quiz,
    │                            Flashcards, Progress
    ├── vercel.json
    └── .env.example
```

## Local setup

### 1. MySQL

Create a database and user:

```sql
CREATE DATABASE studybuddy_ai;
CREATE USER 'studybuddy_user'@'%' IDENTIFIED BY 'changeme';
GRANT ALL PRIVILEGES ON studybuddy_ai.* TO 'studybuddy_user'@'%';
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # then fill in DATABASE_URL, GEMINI_API_KEY, JWT_SECRET_KEY
python test_db.py          # sanity-check the DB connection
uvicorn main:app --reload  # http://127.0.0.1:8000, docs at /docs
```

Tables are created automatically on first run via `Base.metadata.create_all`.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_URL=http://127.0.0.1:8000
npm run dev                # http://localhost:5173
```

## API overview

- `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`
- `POST /ai/chat`, `GET /ai/history`
- `POST /quiz/generate`, `GET /quiz/history`, `GET /quiz/{id}`, `POST /quiz/{id}/submit`
- `POST /flashcards/generate`, `GET /flashcards/decks`, `GET /flashcards/decks/{id}`, `DELETE /flashcards/decks/{id}`
- `GET /progress/summary`

All routes except `/auth/signup` and `/auth/login` require an
`Authorization: Bearer <token>` header — the frontend handles this
automatically once you're logged in.

## Deployment

### Frontend → Vercel

1. Push this repo to GitHub.
2. In Vercel: **New Project → Import** the repo, set **Root Directory** to `frontend`.
3. Add environment variable `VITE_API_URL` = your deployed backend URL.
4. Deploy — `vercel.json` already handles SPA routing.

### Backend → AWS

Simplest reliable path is **AWS App Runner** or **Elastic Beanstalk** running
the included Docker image, with **Amazon RDS for MySQL** as the database.

**Using App Runner (recommended, least setup):**

1. Push `backend/` to a GitHub repo (or ECR).
2. Create an RDS MySQL instance; note its endpoint, username, password.
3. In App Runner: **Create service → source = your repo**, build with the
   included `Dockerfile`.
4. Set environment variables in the App Runner console:
   `DATABASE_URL`, `GEMINI_API_KEY`, `JWT_SECRET_KEY`, `FRONTEND_ORIGINS`
   (set this to your Vercel URL).
5. App Runner gives you a public HTTPS URL — that's your `VITE_API_URL`.

**Using EC2 (more manual, more control):**

```bash
# On the EC2 instance
git clone <your-repo>
cd studybuddy_AI/backend
docker build -t studybuddy-backend .
docker run -d -p 8000:8000 --env-file .env studybuddy-backend
```

Put it behind an Application Load Balancer / Nginx with a TLS certificate
(ACM) if you want HTTPS on a custom domain, and point RDS's security group
to allow inbound MySQL traffic only from the backend's security group.

Either way: once the backend is live, update the frontend's `VITE_API_URL`
on Vercel and redeploy.
