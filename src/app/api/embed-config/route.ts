import { NextRequest, NextResponse } from "next/server";
import { getMerchant, isDomainAllowed } from "@/lib/server/store";

/**
 * Widget yapılandırması + domain doğrulama.
 * - Loader (client, 3. parti domain) çağırır: parent hostname izinli mi? + accent/isim.
 * - Middleware çağırır: frame-ancestors CSP için domain listesi (`?domains=1`).
 * Gerçek güvenlik = CSP frame-ancestors (middleware.ts); buradaki host-kontrolü UX içindir.
 *
 * CORS: chatbox farklı bir domaindeki kuyumcu sitesinden çağrılır → açık okuma izni.
 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export function GET(req: NextRequest) {
  const merchantId = req.nextUrl.searchParams.get("merchant") ?? "";
  const m = getMerchant(merchantId);
  if (!m) return NextResponse.json({ ok: false, error: "Merchant bulunamadı." }, { status: 404, headers: CORS });

  // Middleware, CSP kurmak için sadece domain listesi ister.
  if (req.nextUrl.searchParams.get("domains") === "1") {
    return NextResponse.json({ ok: true, domains: m.allowedDomains }, { headers: CORS });
  }

  const host = req.nextUrl.searchParams.get("host"); // loader parent hostname'i gönderir
  const allowed = isDomainAllowed(merchantId, host);

  return NextResponse.json({
    ok: true,
    merchant: { id: m.id, name: m.name },
    branding: m.branding,
    allowed,
    iframePath: `/embed/${m.id}`,
  }, { headers: CORS });
}
