import { NextRequest, NextResponse } from "next/server";
import { getTrainingStatus } from "@/lib/server/lora";
import { updateMerchant, getLoraJob } from "@/lib/server/store";
import { fetchLoraStatus } from "@/lib/server/lora-proxy";

/** Eğitim durumu (poll) — önce FastAPI, yoksa yerel. Hazırsa loraId döner. */
export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("jobId");
  if (!jobId) return NextResponse.json({ ok: false, error: "jobId gerekli." }, { status: 400 });

  const remote = await fetchLoraStatus(jobId);
  if (remote) return NextResponse.json({ ok: true, job: remote });

  const job = getTrainingStatus(jobId);
  if (!job) return NextResponse.json({ ok: false, error: "İş bulunamadı." }, { status: 404 });
  return NextResponse.json({ ok: true, job });
}

/** Aktif LoRA seç (hazır işi merchant'a bağla) — FastAPI ya da yerel job'tan. */
export async function POST(req: NextRequest) {
  const { jobId } = await req.json().catch(() => ({}));
  const job = (await fetchLoraStatus(jobId)) ?? getLoraJob(jobId);
  if (!job || job.status !== "ready" || !job.loraId) {
    return NextResponse.json({ ok: false, error: "Hazır LoRA bulunamadı." }, { status: 400 });
  }
  updateMerchant(job.merchantId, { activeLoraId: job.loraId });
  return NextResponse.json({ ok: true, activeLoraId: job.loraId });
}
