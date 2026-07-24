# Import every model so Base.metadata.create_all() picks them all up.
from .user import User
from .note import Note
from .quiz import Quiz
from .flashcard import FlashcardDeck, Flashcard

__all__ = ["User", "Note", "Quiz", "FlashcardDeck", "Flashcard"]
