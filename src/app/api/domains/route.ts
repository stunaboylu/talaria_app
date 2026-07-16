import { NextRequest, NextResponse } from "next/server";
import { addDomain, removeDomain, getMerchant } from "@/lib/server/store";

/** Domain allowlist yönetimi (product-spec.md M5). Gerçek üründe merchant auth arkasında. */
export async function POST(req: NextRequest) {
  const { action, merchantId, domain } = await req.json().catch(() => ({}));
  if (!merchantId || !getMerchant(merchantId)) {
    return NextResponse.json({ ok: false, error: "Merchant bulunamadı." }, { status: 404 });
  }
  if (action === "add") {
    const domains = addDomain(merchantId, domain ?? "");
    return NextResponse.json({ ok: true, domains });
  }
  if (action === "remove") {
    const domains = removeDomain(merchantId, domain ?? "");
    return NextResponse.json({ ok: true, domains });
  }
  return NextResponse.json({ ok: false, error: "Geçersiz işlem." }, { status: 400 });
}
