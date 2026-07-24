import os
import json
import re
from google import genai
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = "gemini-2.0-flash"

_client = None


def _get_client():
    global _client
    if _client is None:
        if not API_KEY or API_KEY == "your_gemini_api_key_here":
            raise ValueError(
                "GEMINI_API_KEY is not set. Add a real key to backend/.env "
                "(see .env.example)."
            )
        _client = genai.Client(api_key=API_KEY)
    return _client


def _extract_json(text: str):
    """Gemini sometimes wraps JSON in ```json fences or adds prose — pull
    out the first {...} or [...] block and parse it."""
    fence = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    candidate = fence.group(1) if fence else text
    match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", candidate)
    if not match:
        raise ValueError(f"Could not find JSON in Gemini response: {text[:200]}")
    return json.loads(match.group(1))


def ask_gemini(question: str) -> str:
    client = _get_client()
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=(
            "You are StudyBuddy AI, a friendly, patient tutor. Explain concepts "
            "clearly, use short examples, and keep answers focused.\n\n"
            f"Student question: {question}"
        ),
    )
    return response.text


def generate_quiz(topic: str, num_questions: int, difficulty: str) -> list[dict]:
    client = _get_client()
    prompt = f"""Generate {num_questions} multiple-choice quiz questions on "{topic}"
at {difficulty} difficulty.

Return ONLY valid JSON (no markdown, no commentary) in this exact shape:
[
  {{
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct_answer": "the exact text of the correct option",
    "explanation": "one sentence why this is correct"
  }}
]"""
    response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
    return _extract_json(response.text)


def generate_flashcards(topic: str, num_cards: int) -> list[dict]:
    client = _get_client()
    prompt = f"""Generate {num_cards} flashcards to help a student study "{topic}".

Return ONLY valid JSON (no markdown, no commentary) in this exact shape:
[
  {{ "question": "front of the card", "answer": "back of the card" }}
]"""
    response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
    return _extract_json(response.text)
