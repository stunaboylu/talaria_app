from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Ortam değişkenleri. Anahtarlar YALNIZCA burada (server-side); Next.js widget'a sızmaz."""

    model_config = SettingsConfigDict(env_file=(".env", ".env.local"), extra="ignore")

    # AI sağlayıcıları (yoksa mock fallback)
    gemini_api_key: str = ""
    openai_api_key: str = ""
    fal_key: str = ""

    # Render / davranış
    render_max_variations: int = 4
    moderation_enabled: bool = True

    # Webhook geri-çağrı için servis tabanı (Fal LoRA training callback'i buraya gelir)
    public_base_url: str = "http://localhost:8000"

    # CORS — Next.js frontend origin'leri
    cors_origins: str = "http://localhost:3000"


@lru_cache
def get_settings() -> Settings:
    return Settings()
