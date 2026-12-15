from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    admin_email: str
    admin_full_name: str = "FOLIO Administrator"
    admin_password: str = Field(repr=False)
    jwt_secret: str = Field(repr=False)
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 480
    database_url: str = "sqlite:///./folio.db"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("admin_email")
    @classmethod
    def normalize_admin_email(cls, value: str) -> str:
        email = value.strip().lower()
        if "@" not in email or email.startswith("@") or email.endswith("@"):
            raise ValueError("ADMIN_EMAIL must be a valid email address")
        return email

    @field_validator("admin_password")
    @classmethod
    def password_length(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("ADMIN_PASSWORD must be at least 8 characters")
        return value

    @field_validator("jwt_secret")
    @classmethod
    def secret_length(cls, value: str) -> str:
        if len(value.strip()) < 32:
            raise ValueError("JWT_SECRET must be at least 32 characters")
        return value

    @field_validator("jwt_expire_minutes")
    @classmethod
    def expire_minutes(cls, value: int) -> int:
        if value < 5 or value > 60 * 24 * 14:
            raise ValueError("JWT_EXPIRE_MINUTES must be between 5 and 20160")
        return value

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def sqlalchemy_database_url(self) -> str:
        url = self.database_url.strip()
        prefix = "sqlite:///./"
        if url.startswith(prefix):
            relative = url.removeprefix(prefix)
            path = (BACKEND_DIR / relative).resolve()
            return "sqlite:///" + path.as_posix()
        return url


def get_settings() -> Settings:
    return Settings()


settings = get_settings()
