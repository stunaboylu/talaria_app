import { NextRequest, NextResponse } from "next/server";

/**
 * Widget iframe'i (/embed/:merchantId) yalnızca merchant'ın izinli domainlerinde
 * gömülebilsin diye Content-Security-Policy `frame-ancestors` başlığını set eder.
 * Bu, domain allowlist'in TARAYICI-tarafı sıkı enforcement'ıdır (loader kontrolü UX'tir).
 */
export const config = { matcher: "/embed/:path*" };

export async function middleware(req: NextRequest) {
  const merchantId = req.nextUrl.pathname.split("/")[2] ?? "";
  if (!merchantId) return NextResponse.next();
  let domains: string[] = [];
  try {
    const r = await fetch(
      `${req.nextUrl.origin}/api/embed-config?merchant=${encodeURIComponent(merchantId)}&domains=1`,
    );
    const d = await r.json();
    if (d.ok) domains = d.domains ?? [];
  } catch {
    // config alınamazsa güvenli tarafta kal: sadece self.
  }

  const sources = ["'self'", "http://localhost:*"];
  for (const d of domains) {
    sources.push(`https://${d}`, `https://*.${d}`);
  }

  const res = NextResponse.next();
  res.headers.set("Content-Security-Policy", `frame-ancestors ${sources.join(" ")}`);
  return res;
}
