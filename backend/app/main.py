"""Talaria AI Backend — FastAPI (async).

Tüm AI proxy (render), prompt enhancer (enrich), moderation, embeddings (RAG),
LoRA eğitim yönetimi ve Fal webhook süreçleri burada. Next.js frontend bu API'leri tüketir.
"""
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .schemas import (
    EnrichRequest, EnrichedPrompt, RenderRequest, RenderResult,
    DesignRequest, DesignResponse, EmbedRequest, EmbedResponse,
    LoraTrainRequest, LoraJob, FalWebhook,
)
from . import ai, lora

app = FastAPI(title="Talaria AI Backend", version="1.0.0")

_settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _settings.cors_origins.split(",") if o.strip()] or ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    s = get_settings()
    return {
        "ok": True,
        "providers": {
            "enrich": "gemini" if s.gemini_api_key else ("openai" if s.openai_api_key else "template"),
            "render": "gemini" if s.gemini_api_key else ("fal" if s.fal_key else "mock"),
            "embed": "gemini" if s.gemini_api_key else "off",
            "lora": "fal" if s.fal_key else "sim",
        },
    }


# ---- Prompt enhancer ----
@app.post("/enrich", response_model=EnrichedPrompt)
async def enrich(req: EnrichRequest):
    return await ai.enrich_prompt(req)


# ---- AI proxy: render ----
@app.post("/render", response_model=RenderResult)
async def render(req: RenderRequest):
    return await ai.render_jewelry(req.enriched, req.count, req.lora_id)


# ---- Full design pipeline: validate → moderate → enrich → render ----
@app.post("/design", response_model=DesignResponse)
async def design(req: DesignRequest):
    if not (req.metal and req.style and req.stone):
        return DesignResponse(ok=False, error="Metal, stil ve taş seçimi zorunlu.")

    if get_settings().moderation_enabled and req.free_text:
        allowed, reason = ai.moderate_text(req.free_text)
        if not allowed:
            return DesignResponse(ok=False, error=reason)

    enriched = await ai.enrich_prompt(EnrichRequest(
        type_hint=req.type_hint,
        metal_hint=req.metal_hint, style_hint=req.style_hint, stone_hint=req.stone_hint,
        type_label=req.type_label,
        metal_label=req.metal_label, style_label=req.style_label, stone_label=req.stone_label,
        stoneless=(req.stone == "none"),
        free_text=req.free_text[:500], brand_context=req.brand_context,
    ))
    render_res = await ai.render_jewelry(enriched, req.count, req.lora_id)
    return DesignResponse(ok=True, enriched=enriched, render=render_res)


# ---- Embeddings (RAG) ----
@app.post("/embed", response_model=EmbedResponse)
async def embed(req: EmbedRequest):
    vecs = await ai.embed_texts(req.texts)
    if vecs is None:
        return EmbedResponse(ok=False)
    return EmbedResponse(ok=True, embeddings=vecs, dim=len(vecs[0]) if vecs else 0)


# ---- LoRA training management ----
@app.post("/lora/train", response_model=LoraJob)
async def lora_train(req: LoraTrainRequest):
    job, err = await lora.start_training(req)
    if err:
        raise HTTPException(status_code=400, detail=err)
    return job


@app.get("/lora/status/{job_id}", response_model=LoraJob)
async def lora_status(job_id: str):
    job = lora.get_status(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="İş bulunamadı.")
    return job


# ---- Fal webhook (training tamamlanınca Fal buraya çağırır) ----
@app.post("/webhooks/fal")
async def fal_webhook(body: FalWebhook, request: Request):
    ok = lora.handle_fal_webhook(body.request_id, body.status, body.payload)
    return {"ok": ok}
