"""Quick manual check that DATABASE_URL in .env is reachable."""
from database.database import engine

try:
    with engine.connect():
        print("Connected to the database successfully!")
except Exception as e:
    print("Connection failed:")
    print(e)
