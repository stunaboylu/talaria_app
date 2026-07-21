import { NextRequest, NextResponse } from "next/server";
import { addLead, getMerchant } from "@/lib/server/store";
import type { Selections } from "@/lib/types";

/**
 * Lead capture — son tüketici tasarımı markaya gönderir (product-spec.md W6 → M2 Design Feed).
 * Store'a yazar (MVP: in-memory; prod: serverless DB). PII loglara maskeli.
 */
export async function POST(req: NextRequest) {
  let body: {
    merchantId?: string; name?: string; contact?: string;
    spec?: Selections; renderUrl?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Geçersiz istek." }, { status: 400 });
  }

  if (!body.name || !body.contact) {
    return NextResponse.json(
      { ok: false, error: "İsim ve iletişim bilgisi gerekli." },
      { status: 400 },
    );
  }
  const merchantId = body.merchantId ?? "demo";
  if (!getMerchant(merchantId)) {
    return NextResponse.json({ ok: false, error: "Merchant bulunamadı." }, { status: 404 });
  }

  const spec: Selections = {
    type: body.spec?.type ?? null,
    metal: body.spec?.metal ?? null,
    style: body.spec?.style ?? null,
    stone: body.spec?.stone ?? null,
    freeText: (body.spec?.freeText ?? "").slice(0, 500),
  };

  const lead = addLead({
    merchantId,
    name: body.name.slice(0, 120),
    contact: body.contact.slice(0, 160),
    spec,
    renderUrl: body.renderUrl,
  });

  // PII politikası (backend-plan.md §8): loglara maskeli.
  console.log("[lead] id=%s merchant=%s contact=%s", lead.id, merchantId, mask(body.contact));

  return NextResponse.json({ ok: true, message: "Talebiniz markaya iletildi." });
}

function mask(s: string): string {
  if (s.length <= 4) return "***";
  return s.slice(0, 2) + "***" + s.slice(-2);
}
