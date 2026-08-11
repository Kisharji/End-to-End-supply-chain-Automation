"""Application settings managed via Pydantic v2 BaseSettings.

Loads configuration from environment variables and .env file.
All secrets use SecretStr to prevent accidental exposure in logs.
"""

from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central application configuration.

    Values are loaded from environment variables first, then from the .env
    file located in the project root.  SecretStr fields are never serialised
    in plain text.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ────────────────────────────────────────────────────
    APP_NAME: str = "ShopSphere Control Tower"
    APP_VERSION: str = "1.0.0"
    APP_ENV: str = "development"
    LOG_LEVEL: str = "INFO"
    CORS_ORIGINS: list[str] = ["http://localhost:5173"]

    # ── Database ───────────────────────────────────────────────────────
    DATABASE_URL: str = "sqlite+aiosqlite:///./shopsphere.db"

    # ── Auth / JWT ─────────────────────────────────────────────────────
    SECRET_KEY: SecretStr
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── LLM / AI providers ────────────────────────────────────────────
    LLM_PROVIDER: str = "openai"
    OPENAI_API_KEY: SecretStr = SecretStr("")
    GEMINI_API_KEY: SecretStr = SecretStr("")
    GEMINI_CHAT_MODEL: str = "gemini-2.0-flash"
    GEMINI_EMBEDDING_MODEL: str = "gemini-embedding-001"
    ANTHROPIC_API_KEY: SecretStr = SecretStr("")
    GROQ_API_KEY: SecretStr = SecretStr("")
    OPENROUTER_API_KEY: SecretStr = SecretStr("")
    OPENROUTER_MODEL: str = "openai/gpt-4o-mini"

    # ── Vector DB ──────────────────────────────────────────────────────
    VECTOR_DB_PATH: str = "./data/vector_db"

    # ── Helpers ────────────────────────────────────────────────────────
    @property
    def is_development(self) -> bool:
        """Return True when running in development mode."""
        return self.APP_ENV.lower() == "development"

    @property
    def is_production(self) -> bool:
        """Return True when running in production mode."""
        return self.APP_ENV.lower() == "production"

    @property
    def db_is_sqlite(self) -> bool:
        """Return True when the configured database is SQLite."""
        return self.DATABASE_URL.startswith("sqlite")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return a cached singleton of the application settings."""
    return Settings()  # type: ignore[call-arg]
