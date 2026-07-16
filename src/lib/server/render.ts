import "server-only";
import type { EnrichedPrompt, RenderResult, RenderImage } from "@/lib/types";

/**
 * 2D takı render'ı. Sağlayıcı önceliği:
 *   1) Google Gemini "Nano Banana" (gemini-2.5-flash-image) — GEMINI_API_KEY
 *   2) Fal.ai Flux.1 Dev (+ premium marka LoRA) — FAL_KEY
 *   3) Markalı SVG placeholder (mock) — anahtar yoksa
 *
 * Not: Marka LoRA yalnızca Fal yolunda geçerlidir (Gemini LoRA almaz); Gemini'de marka
 * tutarlılığı prompt (+ ileride Brand Guidelines RAG) üzerinden sağlanır.
 */
export async function renderJewelry(
  enriched: EnrichedPrompt,
  opts: { count?: number; loraId?: string } = {},
): Promise<RenderResult> {
  const maxVariations = Number(process.env.RENDER_MAX_VARIATIONS ?? 4);
  const count = Math.min(Math.max(opts.count ?? 2, 1), maxVariations); // guardrail: count sınırı

  if (process.env.GEMINI_API_KEY) {
    const r = await renderGemini(enriched, count, process.env.GEMINI_API_KEY);
    if (r) return r;
  }
  if (process.env.FAL_KEY) {
    const r = await renderFal(enriched, count, opts.loraId, process.env.FAL_KEY);
    if (r) return r;
  }
  return mockRender(enriched, count);
}

/** Gemini 2.5 Flash Image (Nano Banana). count kadar paralel çağrı → varyasyon. */
async function renderGemini(
  enriched: EnrichedPrompt,
  count: number,
  apiKey: string,
): Promise<RenderResult | null> {
  const endpoint =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent";

  async function one(variant: number): Promise<RenderImage | null> {
    try {
      const prompt =
        `${enriched.prompt}\n\nNegatif (kaçın): ${enriched.negativePrompt}.` +
        (variant > 1 ? `\nAlternatif kompozisyon #${variant}.` : "");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts ?? [];
      const img = parts.find((p: { inlineData?: { data?: string } }) => p?.inlineData?.data);
      if (!img) return null;
      const mime = img.inlineData.mimeType || "image/png";
      return { url: `data:${mime};base64,${img.inlineData.data}`, seed: variant };
    } catch {
      return null;
    }
  }

  const images = (await Promise.all(
    Array.from({ length: count }, (_, i) => one(i + 1)),
  )).filter(Boolean) as RenderImage[];

  if (images.length === 0) return null; // → çağıran mock'a düşer
  return { images, cost: images.length * 0.039, mock: false }; // maliyet tahmini
}

/** Fal.ai Flux.1 Dev (+ opsiyonel marka LoRA). */
async function renderFal(
  enriched: EnrichedPrompt,
  count: number,
  loraId: string | undefined,
  falKey: string,
): Promise<RenderResult | null> {
  try {
    const res = await fetch("https://fal.run/fal-ai/flux/dev", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Key ${falKey}` },
      body: JSON.stringify({
        prompt: enriched.prompt,
        image_size: "square_hd",
        num_images: count,
        ...(loraId ? { loras: [{ path: loraId, scale: 0.9 }] } : {}),
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const images: RenderImage[] = (data.images ?? []).map(
      (img: { url: string }, i: number) => ({ url: img.url, seed: Number(data.seed ?? 0) + i }),
    );
    if (images.length === 0) return null;
    return { images, cost: count * 0.025, mock: false };
  } catch {
    return null;
  }
}

/** Markalı SVG placeholder — Satürn Siyahı zemin + altın çerçeve/metin. */
function mockRender(enriched: EnrichedPrompt, count: number): RenderResult {
  const images: RenderImage[] = Array.from({ length: count }, (_, i) => ({
    url: svgDataUri(enriched, i + 1),
    seed: 1000 + i,
  }));
  return { images, cost: 0, mock: true };
}

function svgDataUri(enriched: EnrichedPrompt, variant: number): string {
  const { metal, style, stone } = enriched.attrs;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#090A0F"/>
  <rect x="16" y="16" width="480" height="480" rx="16" fill="#131520" stroke="#D4AF37" stroke-width="1.5"/>
  <circle cx="256" cy="220" r="92" fill="none" stroke="#D4AF37" stroke-width="3"/>
  <circle cx="256" cy="150" r="20" fill="#D4AF37" opacity="0.85"/>
  <text x="256" y="360" fill="#F5F3EC" font-family="Georgia, serif" font-size="26" text-anchor="middle">${escapeXml(style)} · ${escapeXml(stone)}</text>
  <text x="256" y="392" fill="#9A9AA8" font-family="Inter, sans-serif" font-size="16" text-anchor="middle">${escapeXml(metal)}</text>
  <text x="256" y="452" fill="#D4AF37" font-family="Georgia, serif" font-size="14" letter-spacing="2" text-anchor="middle">TALARIA · Varyasyon ${variant}</text>
  <text x="256" y="478" fill="#9A9AA8" font-family="Inter, sans-serif" font-size="11" text-anchor="middle">mock render (API anahtarı yok)</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(s: string): string {
  return s.replace(/[<>&'"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c] ?? c),
  );
}
