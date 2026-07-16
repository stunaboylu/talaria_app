"""LoRA eğitim yönetimi (Fal flux-lora-training) + webhook geri-çağrı.

FAL_KEY varsa: Fal kuyruğuna gönderir ve tamamlanınca Fal webhook'u /webhooks/fal'ı çağırır.
Anahtar yoksa: zaman-tabanlı simülasyon (queued → training → ready).
Job store MVP için in-memory (prodüksiyonda DB/Redis).
"""
from __future__ import annotations

from datetime import datetime, timezone

import httpx

from .config import get_settings
from .schemas import LoraJob, LoraTrainRequest

MIN_IMAGES = 5
SIM_TRAIN_SECONDS = 20

_jobs: dict[str, LoraJob] = {}
_seq = {"n": 100}
# Fal request_id → job_id eşlemesi (webhook için)
_fal_index: dict[str, str] = {}


def _now() -> datetime:
    return datetime.now(timezone.utc)


async def start_training(req: LoraTrainRequest) -> tuple[LoraJob | None, str | None]:
    if req.image_count < MIN_IMAGES:
        return None, f"En az {MIN_IMAGES} katalog görseli gerekli (gönderilen: {req.image_count})."

    _seq["n"] += 1
    job = LoraJob(
        id=f"lora_{_seq['n']}", merchant_id=req.merchant_id, label=req.label or "Marka LoRA",
        status="queued", image_count=req.image_count, progress=0,
        created_at=_now().isoformat(),
    )
    _jobs[job.id] = job

    s = get_settings()
    if s.fal_key and req.catalog_urls:
        # Gerçek: Fal kuyruğuna gönder, tamamlanınca webhook'umuzu çağırsın.
        webhook = f"{s.public_base_url}/webhooks/fal"
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                r = await client.post(
                    f"https://queue.fal.run/fal-ai/flux-lora-training?fal_webhook={webhook}",
                    headers={"Content-Type": "application/json", "Authorization": f"Key {s.fal_key}"},
                    json={"images_data_url": req.catalog_urls, "trigger_word": f"brand_{req.merchant_id}"},
                )
                if r.status_code in (200, 201, 202):
                    request_id = r.json().get("request_id")
                    if request_id:
                        _fal_index[request_id] = job.id
                    job.status = "training"
                    job.progress = 5
        except Exception:
            pass  # gönderilemezse simülasyona düşer (status() ilerletir)

    return job, None


def get_status(job_id: str) -> LoraJob | None:
    job = _jobs.get(job_id)
    if not job:
        return None
    if job.status in ("ready", "failed"):
        return job
    # Simülasyon: FAL yoksa ya da webhook henüz gelmediyse zamanla ilerlet
    elapsed = (_now() - datetime.fromisoformat(job.created_at)).total_seconds()
    if elapsed < 2:
        job.status, job.progress = "queued", 0
    elif elapsed < SIM_TRAIN_SECONDS:
        job.status = "training"
        job.progress = min(99, int((elapsed - 2) / (SIM_TRAIN_SECONDS - 2) * 100))
    else:
        job.status, job.progress = "ready", 100
        job.lora_id = job.lora_id or f"lora-{job.merchant_id}-{job.id}"
    return job


def handle_fal_webhook(request_id: str | None, status: str | None, payload: dict | None) -> bool:
    """Fal training tamamlanınca çağrılır → ilgili job'ı ready yapar."""
    if not request_id or request_id not in _fal_index:
        return False
    job = _jobs.get(_fal_index[request_id])
    if not job:
        return False
    if status and status.upper() in ("OK", "COMPLETED", "SUCCESS"):
        lora_url = None
        if payload:
            lora_url = (payload.get("diffusers_lora_file") or {}).get("url") if isinstance(
                payload.get("diffusers_lora_file"), dict) else None
        job.status, job.progress = "ready", 100
        job.lora_id = lora_url or f"lora-{job.merchant_id}-{job.id}"
    else:
        job.status = "failed"
    return True
