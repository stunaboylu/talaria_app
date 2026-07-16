import "server-only";
import type { LoraJob } from "./store";

/** FastAPI LoRA job (snake_case) → Next LoraJob (camelCase) eşlemesi. */
export function mapLoraJob(j: Record<string, unknown>): LoraJob {
  return {
    id: String(j.id),
    merchantId: String(j.merchant_id),
    label: String(j.label),
    status: j.status as LoraJob["status"],
    imageCount: Number(j.image_count ?? 0),
    progress: Number(j.progress ?? 0),
    loraId: (j.lora_id as string) ?? undefined,
    createdAt: String(j.created_at),
  };
}

/** FastAPI'den job durumu çek (yoksa null). */
export async function fetchLoraStatus(jobId: string): Promise<LoraJob | null> {
  const api = process.env.TALARIA_API_URL;
  if (!api) return null;
  try {
    const res = await fetch(`${api}/lora/status/${encodeURIComponent(jobId)}`);
    if (!res.ok) return null;
    return mapLoraJob(await res.json());
  } catch {
    return null;
  }
}
