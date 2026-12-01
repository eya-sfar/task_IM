
from pathlib import Path
from dotenv import load_dotenv
import os

# Locate the Partner360 root directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Load local environment variables (Render uses its own environment variables)
load_dotenv(BASE_DIR / ".env")


def get_database_uri():
    database_url = os.getenv("DATABASE_URL")

    if database_url:
        # Render may provide postgres:// or postgresql://
        if database_url.startswith("postgres://"):
            return database_url.replace(
                "postgres://",
                "postgresql+psycopg://",
                1
            )

        if database_url.startswith("postgresql://"):
            return database_url.replace(
                "postgresql://",
                "postgresql+psycopg://",
                1
            )

        return database_url

    # Local development database
    return (
        f"postgresql+psycopg://"
        f"{os.getenv('POSTGRES_USER')}:"
        f"{os.getenv('POSTGRES_PASSWORD')}@"
        f"localhost:"
        f"{os.getenv('POSTGRES_PORT', '5433')}/"
        f"{os.getenv('POSTGRES_DB')}"
    )


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")

    SQLALCHEMY_DATABASE_URI = get_database_uri()

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY

    JWT_ACCESS_TOKEN_EXPIRES = 60 * 60 * 8
