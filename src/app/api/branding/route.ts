import { NextRequest, NextResponse } from "next/server";
import { setBranding } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";
import { HEX_RE } from "@/lib/theme";

/**
 * White-label branding — palet (accent/bg/surface/text) + logo + attribution.
 * Session korumalı (owner/admin); merchantId session'dan.
 */
export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Oturum yok." }, { status: 401 });
  if (session.role === "member") {
    return NextResponse.json({ ok: false, error: "Yetkiniz yok." }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));

  // Gelen hex alanlarını doğrula (varsa).
  for (const key of ["accent", "bg", "surface", "text"] as const) {
    if (body[key] !== undefined && !HEX_RE.test(body[key])) {
      return NextResponse.json({ ok: false, error: `Geçersiz renk: ${key} (örn: #D4AF37).` }, { status: 400 });
    }
  }

  const branding = setBranding(session.mid, body);
  return NextResponse.json({ ok: true, branding });
}
