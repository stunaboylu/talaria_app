import "server-only";
import { addLoraJob, getLoraJob, type LoraJob } from "./store";

/**
 * Marka-özel LoRA eğitimi (backend-plan.md — Premium "tasarım genetiği").
 * Birincil: fal-ai/flux-lora-training (kuyruk). Anahtar yoksa: zaman-tabanlı simülasyon.
 *
 * Guardrail: min görsel sayısı, merchant sahiplik (route'ta), veri izolasyonu (merchant başına).
 */
const MIN_IMAGES = 5;
const SIM_TRAIN_SECONDS = 20; // simülasyonda eğitim süresi

export function startLoraTraining(
  merchantId: string,
  label: string,
  imageCount: number,
): { ok: boolean; job?: LoraJob; error?: string } {
  if (imageCount < MIN_IMAGES) {
    return { ok: false, error: `En az ${MIN_IMAGES} katalog görseli gerekli (gönderilen: ${imageCount}).` };
  }
  const job = addLoraJob(merchantId, label || "Marka LoRA", imageCount);

  // Gerçek entegrasyon (FAL_KEY varsa):
  //   POST https://queue.fal.run/fal-ai/flux-lora-training { images_data_url, trigger_word }
  //   → request_id sakla; getTrainingStatus kuyruğu poll eder.
  // MVP: zaman-tabanlı simülasyon (aşağıda).
  return { ok: true, job };
}

/** Durumu (simülasyonda) elapsed'e göre günceller ve döndürür. */
export function getTrainingStatus(jobId: string): LoraJob | undefined {
  const job = getLoraJob(jobId);
  if (!job) return undefined;
  if (job.status === "ready" || job.status === "failed") return job;

  const elapsed = (Date.now() - new Date(job.createdAt).getTime()) / 1000;
  if (elapsed < 2) {
    job.status = "queued";
    job.progress = 0;
  } else if (elapsed < SIM_TRAIN_SECONDS) {
    job.status = "training";
    job.progress = Math.min(99, Math.round(((elapsed - 2) / (SIM_TRAIN_SECONDS - 2)) * 100));
  } else {
    job.status = "ready";
    job.progress = 100;
    job.loraId = `lora-${job.merchantId}-${job.id}`;
  }
  return job;
}
