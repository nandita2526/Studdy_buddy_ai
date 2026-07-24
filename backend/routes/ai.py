from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database.database import get_db
from models.user import User
from models.note import Note
from schemas.ai import ChatRequest, ChatResponse
from services.gemini_service import ask_gemini
from utils.deps import get_current_user

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        answer = ask_gemini(request.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Save a lightweight record so "notes" / chat history has something to show.
    note = Note(content=request.question, summary=answer, user_id=current_user.id)
    db.add(note)
    db.commit()

    return ChatResponse(answer=answer)


@router.get("/history")
def history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notes = (
        db.query(Note)
        .filter(Note.user_id == current_user.id)
        .order_by(Note.id.desc())
        .limit(50)
        .all()
    )
    return [
        {"id": n.id, "question": n.content, "answer": n.summary, "created_at": n.created_at}
        for n in notes
    ]
