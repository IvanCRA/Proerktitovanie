from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str
    JWT_SECRET: str
    JWT_TTL_MINUTES: int = 120
    CORS_ORIGINS: str = "http://localhost:5173"

settings = Settings()
