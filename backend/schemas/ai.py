from pydantic import BaseModel
from typing import List, Optional


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str


class QuizGenerateRequest(BaseModel):
    topic: str
    num_questions: int = 5
    difficulty: str = "medium"  # easy | medium | hard


class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: Optional[str] = None


class QuizOut(BaseModel):
    id: int
    topic: str
    difficulty: str
    total_questions: int
    score: Optional[int]
    questions: List[QuizQuestion]

    class Config:
        from_attributes = True


class QuizSubmitRequest(BaseModel):
    answers: List[str]


class FlashcardGenerateRequest(BaseModel):
    topic: str
    num_cards: int = 8


class FlashcardOut(BaseModel):
    id: int
    question: str
    answer: str

    class Config:
        from_attributes = True


class FlashcardDeckOut(BaseModel):
    id: int
    topic: str
    cards: List[FlashcardOut]

    class Config:
        from_attributes = True
