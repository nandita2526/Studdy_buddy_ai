from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from database.database import Base


class Quiz(Base):
    """A generated quiz. `questions` stores the JSON-encoded question set
    (question, options, correct_answer) so we don't need a separate table
    per option."""

    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(255), nullable=False)
    difficulty = Column(String(20), default="medium")
    questions = Column(Text, nullable=False)  # JSON string
    score = Column(Integer, nullable=True)
    total_questions = Column(Integer, nullable=False, default=0)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="quizzes")
