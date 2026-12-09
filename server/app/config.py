from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_base_config = SettingsConfigDict(
    env_file=str(Path(__file__).resolve().parents[1] / ".env"),
    env_ignore_empty=True,
    extra="ignore",
)


class AppSettings(BaseSettings):
    APP_NAME: str = "FastShip"
    API_URL: str = "http://localhost:8000"
    FRONTEND_URL: str = "http://localhost:5173"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    CONTACT_EMAIL: str = "hello@fastship.dev"
    LOG_SQL: bool = False

    LOGTAIL_SOURCE_TOKEN: str | None = None
    LOGTAIL_HOST: str | None = None

    model_config = _base_config

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]


class DatabaseSettings(BaseSettings):
    # * Postgresql
    POSTGRES_SERVER: str
    POSTGRES_PORT: int
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str

    # * Redis
    REDIS_HOST: str
    REDIS_PORT: int

    model_config = _base_config

    @property
    def POSTGRES_URL(self):
        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    def REDIS_URL(self, db):
        return f"redis://{self.REDIS_HOST}:{self.REDIS_PORT}/{db}"


class SecuritySettings(BaseSettings):
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"

    model_config = _base_config


class NotificationSettings(BaseSettings):
    MAIL_USERNAME: str = ""
    MAIL_PASSWORD: str = ""
    MAIL_FROM: str
    MAIL_PORT: int
    MAIL_SERVER: str
    MAIL_FROM_NAME: str = "FastShip"
    MAIL_STARTTLS: bool = True
    MAIL_SSL_TLS: bool = False
    USE_CREDENTIALS: bool = True
    VALIDATE_CERTS: bool = True

    THAIBULKSMS_API_KEY: str | None = None
    THAIBULKSMS_API_SECRET: str | None = None
    THAIBULKSMS_SENDER: str | None = None

    model_config = _base_config

    @property
    def sms_enabled(self) -> bool:
        return bool(self.THAIBULKSMS_API_KEY and self.THAIBULKSMS_API_SECRET)

    def mail_connection(self) -> dict:
        return self.model_dump(
            include={
                "MAIL_USERNAME",
                "MAIL_PASSWORD",
                "MAIL_FROM",
                "MAIL_PORT",
                "MAIL_SERVER",
                "MAIL_FROM_NAME",
                "MAIL_STARTTLS",
                "MAIL_SSL_TLS",
                "USE_CREDENTIALS",
                "VALIDATE_CERTS",
            }
        )


app_settings = AppSettings()
db_settings = DatabaseSettings()  # type: ignore
security_settings = SecuritySettings()  # type: ignore
notification_settings = NotificationSettings()  # type: ignore
