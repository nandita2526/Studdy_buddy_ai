from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from database.database import get_db
from models.user import User
from models.quiz import Quiz
from models.note import Note
from models.flashcard import FlashcardDeck
from utils.deps import get_current_user

router = APIRouter()


@router.get("/summary")
def progress_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quizzes = db.query(Quiz).filter(Quiz.user_id == current_user.id).all()
    graded = [q for q in quizzes if q.score is not None]

    avg_score_pct = (
        round(sum(q.score / q.total_questions for q in graded) / len(graded) * 100, 1)
        if graded
        else 0
    )

    return {
        "total_quizzes_taken": len(graded),
        "total_quizzes_generated": len(quizzes),
        "average_score_percent": avg_score_pct,
        "total_chat_questions": db.query(Note).filter(Note.user_id == current_user.id).count(),
        "total_flashcard_decks": db.query(FlashcardDeck)
        .filter(FlashcardDeck.user_id == current_user.id)
        .count(),
        "recent_quiz_scores": [
            {
                "topic": q.topic,
                "score": q.score,
                "total": q.total_questions,
                "created_at": q.created_at,
            }
            for q in sorted(graded, key=lambda x: x.id, reverse=True)[:10]
        ],
    }
