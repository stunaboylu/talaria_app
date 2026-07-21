from typing import Literal
from pydantic import BaseModel, Field


# ---- Enrich (prompt enhancer) ----
class EnrichRequest(BaseModel):
    type_hint: str = ""   # takı türü (necklace/ring/earrings/set); boşsa jenerik konu
    metal_hint: str = ""
    style_hint: str = ""
    stone_hint: str = ""
    type_label: str = "—"
    metal_label: str = "—"
    style_label: str = "—"
    stone_label: str = "—"
    stoneless: bool = False  # kullanıcı "Taşsız" seçtiyse taş ekleme
    free_text: str = ""
    brand_context: str | None = None  # Brand Guidelines RAG'dan enjekte edilen kurallar


class EnrichedAttrs(BaseModel):
    subject: str = "fine jewelry piece"
    metal: str = ""
    style: str = ""
    stone: str = ""
    mood: str = "luxurious"


class EnrichedPrompt(BaseModel):
    prompt: str
    negative_prompt: str = "blurry, low quality, deformed, text, watermark"
    attrs: EnrichedAttrs
    prompt_version: str = "enrich-v1"
    provider: str = "template"  # gemini | openai | template


# ---- Render (AI proxy) ----
class RenderRequest(BaseModel):
    enriched: EnrichedPrompt
    count: int = 2
    lora_id: str | None = None


class RenderImage(BaseModel):
    url: str
    seed: int


class RenderResult(BaseModel):
    images: list[RenderImage]
    cost: float = 0.0
    mock: bool = True
    provider: str = "mock"  # gemini | fal | mock


# ---- Design (full pipeline) ----
class DesignRequest(BaseModel):
    type: str | None = None
    metal: str | None = None
    style: str | None = None
    stone: str | None = None
    type_hint: str = ""
    metal_hint: str = ""
    style_hint: str = ""
    stone_hint: str = ""
    type_label: str = "—"
    metal_label: str = "—"
    style_label: str = "—"
    stone_label: str = "—"
    free_text: str = ""
    brand_context: str | None = None
    count: int = 2
    lora_id: str | None = None


class DesignResponse(BaseModel):
    ok: bool
    enriched: EnrichedPrompt | None = None
    render: RenderResult | None = None
    error: str | None = None


# ---- Embeddings (RAG) ----
class EmbedRequest(BaseModel):
    texts: list[str]


class EmbedResponse(BaseModel):
    ok: bool
    embeddings: list[list[float]] | None = None
    dim: int | None = None


# ---- LoRA training management ----
class LoraTrainRequest(BaseModel):
    merchant_id: str
    label: str = "Marka LoRA"
    image_count: int = 0
    catalog_urls: list[str] = Field(default_factory=list)


class LoraJob(BaseModel):
    id: str
    merchant_id: str
    label: str
    status: Literal["queued", "training", "ready", "failed"] = "queued"
    image_count: int = 0
    progress: int = 0
    lora_id: str | None = None
    created_at: str


class FalWebhook(BaseModel):
    """Fal.ai training tamamlanınca çağırdığı webhook gövdesi (esnek)."""
    request_id: str | None = None
    status: str | None = None
    payload: dict | None = None
