from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database.database import get_db
from models.user import User
from models.flashcard import FlashcardDeck, Flashcard
from schemas.ai import FlashcardGenerateRequest, FlashcardDeckOut
from services.gemini_service import generate_flashcards
from utils.deps import get_current_user

router = APIRouter()


@router.post("/generate", response_model=FlashcardDeckOut)
def create_deck(
    payload: FlashcardGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        cards = generate_flashcards(payload.topic, payload.num_cards)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Flashcard generation failed: {e}")

    deck = FlashcardDeck(topic=payload.topic, user_id=current_user.id)
    db.add(deck)
    db.flush()  # get deck.id before committing

    for c in cards:
        db.add(Flashcard(question=c["question"], answer=c["answer"], deck_id=deck.id))

    db.commit()
    db.refresh(deck)
    return deck


@router.get("/decks", response_model=list[FlashcardDeckOut])
def list_decks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(FlashcardDeck)
        .filter(FlashcardDeck.user_id == current_user.id)
        .order_by(FlashcardDeck.id.desc())
        .all()
    )


@router.get("/decks/{deck_id}", response_model=FlashcardDeckOut)
def get_deck(
    deck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deck = (
        db.query(FlashcardDeck)
        .filter(FlashcardDeck.id == deck_id, FlashcardDeck.user_id == current_user.id)
        .first()
    )
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    return deck


@router.delete("/decks/{deck_id}")
def delete_deck(
    deck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deck = (
        db.query(FlashcardDeck)
        .filter(FlashcardDeck.id == deck_id, FlashcardDeck.user_id == current_user.id)
        .first()
    )
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    db.delete(deck)
    db.commit()
    return {"message": "Deck deleted"}
