import { NextRequest, NextResponse } from "next/server";
import { addEvent, getMerchant, type EventType } from "@/lib/server/store";

const VALID: EventType[] = [
  "chatbox_open", "widget_open", "step_type", "step_metal", "step_style", "step_stone",
  "step_wish", "render_done", "lead_created",
];

/** CORS: chatbox event'leri 3. parti kuyumcu domaininden gelir. */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

/** Analytics event toplama (product-spec.md M6 funnel). Fire-and-forget; PII yok. */
export async function POST(req: NextRequest) {
  const { merchantId, type, meta } = await req.json().catch(() => ({}));
  if (!merchantId || !getMerchant(merchantId)) {
    return NextResponse.json({ ok: false }, { status: 404, headers: CORS });
  }
  if (!VALID.includes(type)) {
    return NextResponse.json({ ok: false, error: "Geçersiz event." }, { status: 400, headers: CORS });
  }
  // meta yalnızca whitelisted seçim id'leri (PII değil).
  const safeMeta: Record<string, string> = {};
  for (const k of ["type", "metal", "style", "stone"]) {
    if (meta?.[k]) safeMeta[k] = String(meta[k]).slice(0, 40);
  }
  addEvent(merchantId, type, safeMeta);
  return NextResponse.json({ ok: true }, { headers: CORS });
}
