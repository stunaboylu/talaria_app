import { NextRequest, NextResponse } from "next/server";
import type { DesignApiResponse, Selections } from "@/lib/types";
import { moderateText } from "@/lib/server/moderation";
import { runDesignPipeline } from "@/lib/server/backend";
import { getMerchant, updateMerchant, isDomainAllowed, resolveHint, resolveLabel, getGuidelines } from "@/lib/server/store";
import { retrieve, retrieveByVectors } from "@/lib/rag";
import { embedOne } from "@/lib/server/embed";

/**
 * Design pipeline (backend-plan.md §2):
 * validate → (origin/domain) → moderate → enrich (gpt-4o-mini) → render (Flux.1 Dev [+LoRA]) → return.
 * Anahtarlar YALNIZCA burada (server); widget'a asla sızmaz.
 */
export async function POST(req: NextRequest): Promise<NextResponse<DesignApiResponse>> {
  let body: Partial<Selections> & { merchantId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const merchantId = body.merchantId ?? "demo";
  const merchant = getMerchant(merchantId);
  if (!merchant) {
    return NextResponse.json({ ok: false, error: "Merchant bulunamadı." }, { status: 404 });
  }

  // Origin/domain kontrolü (defense-in-depth; asıl enforcement frame-ancestors CSP).
  const originHost = hostFrom(req.headers.get("origin") ?? req.headers.get("referer"));
  if (!isDomainAllowed(merchantId, originHost)) {
    return NextResponse.json({ ok: false, error: "Bu domain yetkili değil." }, { status: 403 });
  }

  // Maliyet limiti (backend-plan.md §6): kredi kontrolü.
  if (merchant.credits <= 0) {
    return NextResponse.json({ ok: false, error: "Render krediniz tükendi." }, { status: 402 });
  }

  // VALIDATE
  const sel: Selections = {
    type: body.type ?? null, // Tür adımı opsiyonel (merchant kapatmış olabilir)
    metal: body.metal ?? null,
    style: body.style ?? null,
    stone: body.stone ?? null,
    freeText: (body.freeText ?? "").slice(0, 500),
  };
  if (!sel.metal || !sel.style || !sel.stone) {
    return NextResponse.json(
      { ok: false, error: "Metal, stil ve taş seçimi zorunlu." },
      { status: 400 },
    );
  }

  // MODERATION (giriş, fail-closed)
  if (process.env.MODERATION_ENABLED !== "false" && sel.freeText) {
    const mod = moderateText(sel.freeText);
    if (!mod.allowed) {
      return NextResponse.json({ ok: false, error: mod.reason }, { status: 422 });
    }
  }

  try {
    // Hint/label'ları merchant setinden çöz (custom seçenekler dahil — M3)
    const resolved = {
      typeHint: resolveHint(merchantId, "type", sel.type),
      metalHint: resolveHint(merchantId, "metal", sel.metal),
      styleHint: resolveHint(merchantId, "style", sel.style),
      stoneHint: resolveHint(merchantId, "stone", sel.stone),
      typeLabel: resolveLabel(merchantId, "type", sel.type),
      metalLabel: resolveLabel(merchantId, "metal", sel.metal),
      styleLabel: resolveLabel(merchantId, "style", sel.style),
      stoneLabel: resolveLabel(merchantId, "stone", sel.stone),
    };

    // RAG: Brand Guidelines'tan bu seçime ilgili kuralları çek (varsa)
    const g = getGuidelines(merchantId);
    let hits: { text: string; score: number }[] = [];
    if (g?.chunks.length) {
      const query = `${resolved.styleHint} ${resolved.metalHint} ${resolved.stoneHint} ${sel.freeText}`;
      // Semantik (embeddings) → diller arası; başarısızsa lexical'a düş
      if (g.embeddings.length === g.chunks.length) {
        const qv = await embedOne(query);
        hits = qv ? retrieveByVectors(g.chunks, g.embeddings, qv, 3) : retrieve(g.chunks, query, 3);
      } else {
        hits = retrieve(g.chunks, query, 3);
      }
    }
    const brandContext = hits.length ? hits.map((h) => h.text).join(" • ") : undefined;

    // AI işini FastAPI backend'e devret (enrich + render); erişilemezse yerel fallback.
    const result = await runDesignPipeline(
      sel, resolved, brandContext, merchant.activeLoraId ?? undefined,
    );
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 422 });
    }
    const { enriched, render } = result;

    // Kredi düş (varyasyon başına 1) — maliyet görünürlüğü (M1/M6).
    updateMerchant(merchantId, { credits: Math.max(0, merchant.credits - render.images.length) });

    return NextResponse.json({ ok: true, enriched, render, guidelineApplied: hits.length > 0 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Render sırasında beklenmeyen bir hata oluştu." },
      { status: 500 },
    );
  }
}

function hostFrom(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
}
