from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TaskFlow AI API"
    debug: bool = False

    database_url: str
    test_database_url: str | None = None
    frontend_url: str = "http://localhost:3000"

    cookie_secure: bool = False

    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
    )


settings = Settings()
