import { NextRequest, NextResponse } from "next/server";
import { setGuidelines, getGuidelines } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";
import { retrieve, retrieveByVectors } from "@/lib/rag";
import { embedOne } from "@/lib/server/embed";

export const runtime = "nodejs"; // pdf-parse için

/**
 * Brand Design Guidelines (RAG).
 * - multipart/form-data → PDF/TXT/MD dosya yükle (metin çıkar → embed → sakla)
 * - JSON: save / clear / preview (semantik retrieval, lexical fallback)
 * Session korumalı (owner/admin); merchantId session'dan. Veri merchant'a izole.
 */
export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Oturum yok." }, { status: 401 });
  if (session.role === "member") {
    return NextResponse.json({ ok: false, error: "Yetkiniz yok." }, { status: 403 });
  }

  const ctype = req.headers.get("content-type") ?? "";

  // ---- Dosya yükleme (PDF / TXT / MD) ----
  if (ctype.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Dosya bulunamadı." }, { status: 400 });
    }
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "Dosya 15MB'ı aşamaz." }, { status: 400 });
    }
    let text = "";
    try {
      const buf = Buffer.from(await file.arrayBuffer());
      if (file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf") {
        const { PDFParse } = await import("pdf-parse");
        const parser = new PDFParse({ data: buf });
        const result = await parser.getText();
        text = result.text ?? "";
        await parser.destroy?.();
      } else {
        text = buf.toString("utf8"); // txt / md
      }
    } catch {
      return NextResponse.json({ ok: false, error: "Dosya okunamadı (bozuk PDF olabilir)." }, { status: 422 });
    }
    if (!text.trim()) {
      return NextResponse.json({ ok: false, error: "Dosyadan metin çıkarılamadı (taranmış PDF olabilir)." }, { status: 422 });
    }
    const res = await setGuidelines(session.mid, text);
    return NextResponse.json({ ok: true, chunks: res?.chunks ?? 0, embedded: res?.embedded ?? false, text });
  }

  // ---- JSON aksiyonları ----
  const { action, text, query } = await req.json().catch(() => ({}));

  if (action === "save") {
    const res = await setGuidelines(session.mid, String(text ?? ""));
    return NextResponse.json({ ok: true, chunks: res?.chunks ?? 0, embedded: res?.embedded ?? false });
  }
  if (action === "clear") {
    await setGuidelines(session.mid, "");
    return NextResponse.json({ ok: true, chunks: 0, embedded: false });
  }
  if (action === "preview") {
    const g = getGuidelines(session.mid);
    const q = String(query ?? "");
    let hits: { text: string; score: number }[] = [];
    if (g?.chunks.length) {
      if (g.embeddings.length === g.chunks.length) {
        const qv = await embedOne(q);
        hits = qv ? retrieveByVectors(g.chunks, g.embeddings, qv, 3) : retrieve(g.chunks, q, 3);
      } else {
        hits = retrieve(g.chunks, q, 3);
      }
    }
    return NextResponse.json({ ok: true, hits, semantic: (g?.embeddings.length ?? 0) > 0 });
  }
  return NextResponse.json({ ok: false, error: "Geçersiz işlem." }, { status: 400 });
}
