import json
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database.database import get_db
from models.user import User
from models.quiz import Quiz
from schemas.ai import QuizGenerateRequest, QuizOut, QuizSubmitRequest
from services.gemini_service import generate_quiz
from utils.deps import get_current_user

router = APIRouter()


@router.post("/generate", response_model=QuizOut)
def create_quiz(
    payload: QuizGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        questions = generate_quiz(payload.topic, payload.num_questions, payload.difficulty)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz generation failed: {e}")

    quiz = Quiz(
        topic=payload.topic,
        difficulty=payload.difficulty,
        questions=json.dumps(questions),
        total_questions=len(questions),
        user_id=current_user.id,
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    return QuizOut(
        id=quiz.id,
        topic=quiz.topic,
        difficulty=quiz.difficulty,
        total_questions=quiz.total_questions,
        score=quiz.score,
        questions=questions,
    )


@router.get("/history")
def quiz_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quizzes = (
        db.query(Quiz)
        .filter(Quiz.user_id == current_user.id)
        .order_by(Quiz.id.desc())
        .all()
    )
    return [
        {
            "id": q.id,
            "topic": q.topic,
            "difficulty": q.difficulty,
            "total_questions": q.total_questions,
            "score": q.score,
            "created_at": q.created_at,
        }
        for q in quizzes
    ]


@router.get("/{quiz_id}", response_model=QuizOut)
def get_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = (
        db.query(Quiz)
        .filter(Quiz.id == quiz_id, Quiz.user_id == current_user.id)
        .first()
    )
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    return QuizOut(
        id=quiz.id,
        topic=quiz.topic,
        difficulty=quiz.difficulty,
        total_questions=quiz.total_questions,
        score=quiz.score,
        questions=json.loads(quiz.questions),
    )


@router.post("/{quiz_id}/submit")
def submit_quiz(
    quiz_id: int,
    payload: QuizSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = (
        db.query(Quiz)
        .filter(Quiz.id == quiz_id, Quiz.user_id == current_user.id)
        .first()
    )
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    questions = json.loads(quiz.questions)
    if len(payload.answers) != len(questions):
        raise HTTPException(status_code=400, detail="Answer count doesn't match question count")

    score = sum(
        1 for given, q in zip(payload.answers, questions)
        if given.strip().lower() == q["correct_answer"].strip().lower()
    )
    quiz.score = score
    db.commit()

    return {
        "quiz_id": quiz.id,
        "score": score,
        "total_questions": len(questions),
        "correct_answers": [q["correct_answer"] for q in questions],
    }
