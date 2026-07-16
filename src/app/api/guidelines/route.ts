import { NextRequest, NextResponse } from "next/server";
import { setGuidelines, getGuidelines } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";
import { retrieve } from "@/lib/rag";

/**
 * Brand Design Guidelines (RAG) — yükle/temizle + retrieval önizleme.
 * Session korumalı (owner/admin); merchantId session'dan. Veri merchant'a izole.
 */
export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Oturum yok." }, { status: 401 });
  if (session.role === "member") {
    return NextResponse.json({ ok: false, error: "Yetkiniz yok." }, { status: 403 });
  }
  const { action, text, query } = await req.json().catch(() => ({}));

  if (action === "save") {
    const res = setGuidelines(session.mid, String(text ?? ""));
    return NextResponse.json({ ok: true, chunks: res?.chunks ?? 0 });
  }
  if (action === "clear") {
    setGuidelines(session.mid, "");
    return NextResponse.json({ ok: true, chunks: 0 });
  }
  if (action === "preview") {
    const g = getGuidelines(session.mid);
    const hits = retrieve(g?.chunks ?? [], String(query ?? ""), 3);
    return NextResponse.json({ ok: true, hits });
  }
  return NextResponse.json({ ok: false, error: "Geçersiz işlem." }, { status: 400 });
}
