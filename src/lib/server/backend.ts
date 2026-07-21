import "server-only";
import type { EnrichedPrompt, RenderResult, Selections } from "@/lib/types";
import type { ResolvedSelection } from "./enrich";
import { enrichPrompt } from "./enrich";
import { renderJewelry } from "./render";

/**
 * AI backend köprüsü — FastAPI servisini (TALARIA_API_URL) tüketir.
 * Tüm AI proxy / prompt enhancer FastAPI'de; Next yalnızca iş kurallarını (merchant, domain,
 * kredi, RAG retrieval) uygular ve AI işini bu servise devreder.
 * FastAPI erişilemezse yerel enrich/render'a düşer (resilient consumer).
 */
type PipelineResult =
  | { ok: true; source: "fastapi" | "local"; enriched: EnrichedPrompt; render: RenderResult }
  | { ok: false; error: string };

export async function runDesignPipeline(
  sel: Selections,
  resolved: ResolvedSelection,
  brandContext: string | undefined,
  loraId: string | undefined,
): Promise<PipelineResult> {
  const api = process.env.TALARIA_API_URL;

  if (api) {
    try {
      const res = await fetch(`${api}/design`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: sel.type, metal: sel.metal, style: sel.style, stone: sel.stone,
          type_hint: resolved.typeHint, metal_hint: resolved.metalHint, style_hint: resolved.styleHint, stone_hint: resolved.stoneHint,
          type_label: resolved.typeLabel, metal_label: resolved.metalLabel, style_label: resolved.styleLabel, stone_label: resolved.stoneLabel,
          free_text: sel.freeText, brand_context: brandContext ?? null,
          count: 2, lora_id: loraId ?? null,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.ok && d.render) {
          return {
            ok: true, source: "fastapi",
            enriched: {
              prompt: d.enriched.prompt,
              negativePrompt: d.enriched.negative_prompt,
              attrs: d.enriched.attrs,
              promptVersion: d.enriched.prompt_version,
            },
            render: { images: d.render.images, cost: d.render.cost, mock: d.render.mock },
          };
        }
        if (d.ok === false && d.error) return { ok: false, error: d.error };
      }
      // res not ok → yerel fallback'e düş
    } catch {
      // ağ hatası → yerel fallback
    }
  }

  // Yerel fallback (FastAPI yok/erişilemez): aynı Gemini anahtarıyla çalışır
  const enriched = await enrichPrompt(sel, resolved, brandContext);
  const render = await renderJewelry(enriched, { count: 2, loraId });
  return { ok: true, source: "local", enriched, render };
}
