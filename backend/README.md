# Talaria AI Backend — FastAPI (async)

Talaria'nın **AI proxy, prompt enhancer, moderation, embeddings (RAG), LoRA eğitim yönetimi
ve webhook** süreçleri. Next.js frontend bu API'leri tüketir; ağır/AI iş burada.

Konum: `talaria-app/backend/` (Next uygulamasıyla aynı repoda, alt-klasör).

## Çalıştır

```bash
cd talaria-app/backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env.local          # anahtarları gir (yoksa mock çalışır)
uvicorn app.main:app --reload --port 8000
# → http://localhost:8000/health   ·   Swagger: http://localhost:8000/docs
```

## Endpoint'ler

| Metot | Yol | İş |
|-------|-----|-----|
| GET  | `/health` | sağlık + aktif sağlayıcılar |
| POST | `/enrich` | **prompt enhancer** (Gemini `gemini-flash-latest` → OpenAI → şablon) |
| POST | `/render` | **AI proxy** (Gemini Nano Banana `gemini-2.5-flash-image` → Fal → mock) |
| POST | `/design` | tam pipeline: validate → moderate → enrich → render |
| POST | `/embed` | embeddings (`gemini-embedding-001`) — Brand Guidelines RAG |
| POST | `/lora/train` | LoRA eğitimi başlat (Fal `flux-lora-training` / simülasyon) |
| GET  | `/lora/status/{id}` | eğitim durumu |
| POST | `/webhooks/fal` | Fal training tamamlanınca geri-çağrı |

## Mimari notu

- **Async** (httpx.AsyncClient); render varyasyonları paralel çağrılır.
- **Anahtarsız çalışır:** her sağlayıcı yoksa mock/simülasyona düşer.
- Anahtarlar YALNIZCA burada (server-side); Next.js `TALARIA_API_URL` ile tüketir.
- Job store MVP'de in-memory (prodüksiyonda DB/Redis).
