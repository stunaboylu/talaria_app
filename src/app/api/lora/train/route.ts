import { NextRequest, NextResponse } from "next/server";
import { startLoraTraining } from "@/lib/server/lora";
import { getMerchant } from "@/lib/server/store";

/** LoRA eğitimi başlat (Premium). Guardrail: plan + min görsel (backend-plan.md §6). */
export async function POST(req: NextRequest) {
  const { merchantId, label, imageCount } = await req.json().catch(() => ({}));
  const m = getMerchant(merchantId);
  if (!m) return NextResponse.json({ ok: false, error: "Merchant bulunamadı." }, { status: 404 });
  if (m.plan === "standart") {
    return NextResponse.json(
      { ok: false, error: "Brand Genetics yalnızca Premium ve Enterprise paketlerde." },
      { status: 403 },
    );
  }
  const result = startLoraTraining(merchantId, label ?? "", Number(imageCount ?? 0));
  if (!result.ok) return NextResponse.json(result, { status: 400 });
  return NextResponse.json({ ok: true, job: result.job });
}
