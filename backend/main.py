import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database.database import Base, engine
import models  # noqa: F401 - imports all model classes so create_all sees them

from routes.auth import router as auth_router
from routes.ai import router as ai_router
from routes.quiz import router as quiz_router
from routes.flashcards import router as flashcards_router
from routes.progress import router as progress_router

load_dotenv()

# Create tables if they don't exist yet (fine for a project like this;
# use Alembic migrations instead for a production system with real data).
Base.metadata.create_all(bind=engine)

app = FastAPI(title="StudyBuddy AI", version="1.0")

origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(ai_router, prefix="/ai", tags=["AI Tutor"])
app.include_router(quiz_router, prefix="/quiz", tags=["Quiz Generator"])
app.include_router(flashcards_router, prefix="/flashcards", tags=["Flashcards"])
app.include_router(progress_router, prefix="/progress", tags=["Progress"])


@app.get("/")
def home():
    return {"message": "StudyBuddy AI Backend Running 🚀"}
