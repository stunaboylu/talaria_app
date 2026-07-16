import { NextRequest, NextResponse } from "next/server";
import { startLoraTraining } from "@/lib/server/lora";
import { getMerchant } from "@/lib/server/store";
import { mapLoraJob } from "@/lib/server/lora-proxy";

/**
 * LoRA eğitimi başlat (Premium). Merchant/plan kontrolü Next'te; eğitim YÖNETİMİ FastAPI'de
 * (TALARIA_API_URL /lora/train). Erişilemezse yerel simülasyona düşer.
 */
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

  const api = process.env.TALARIA_API_URL;
  if (api) {
    try {
      const res = await fetch(`${api}/lora/train`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchant_id: merchantId, label: label ?? "", image_count: Number(imageCount ?? 0) }),
      });
      if (res.ok) return NextResponse.json({ ok: true, job: mapLoraJob(await res.json()) });
      if (res.status === 400) {
        const e = await res.json().catch(() => ({}));
        return NextResponse.json({ ok: false, error: e.detail ?? "En az 5 katalog görseli gerekli." }, { status: 400 });
      }
    } catch {
      // FastAPI erişilemez → yerel fallback
    }
  }

  const result = startLoraTraining(merchantId, label ?? "", Number(imageCount ?? 0));
  if (!result.ok) return NextResponse.json(result, { status: 400 });
  return NextResponse.json({ ok: true, job: result.job });
}
