import "server-only";
import type { EnrichedPrompt, RenderResult, RenderImage } from "@/lib/types";

/**
 * 2D takı render'ı. Birincil: Fal.ai Flux.1 Dev. Premium'da marka LoRA (loraId) eklenir.
 * Anahtar yoksa: markalı SVG placeholder (mock) — uygulama anahtarsız da çalışır/demo edilir.
 */
export async function renderJewelry(
  enriched: EnrichedPrompt,
  opts: { count?: number; loraId?: string } = {},
): Promise<RenderResult> {
  const maxVariations = Number(process.env.RENDER_MAX_VARIATIONS ?? 4);
  const count = Math.min(Math.max(opts.count ?? 2, 1), maxVariations); // guardrail: count sınırı

  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    return mockRender(enriched, count);
  }

  try {
    const res = await fetch("https://fal.run/fal-ai/flux/dev", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${falKey}`,
      },
      body: JSON.stringify({
        prompt: enriched.prompt,
        image_size: "square_hd",
        num_images: count,
        // Premium LoRA (backend-plan.md): loraId varsa markaya özel tasarım genetiği.
        ...(opts.loraId ? { loras: [{ path: opts.loraId, scale: 0.9 }] } : {}),
      }),
    });

    if (!res.ok) throw new Error(`Fal ${res.status}`);
    const data = await res.json();
    const images: RenderImage[] = (data.images ?? []).map(
      (img: { url: string }, i: number) => ({
        url: img.url,
        seed: Number(data.seed ?? 0) + i,
      }),
    );
    if (images.length === 0) throw new Error("Fal boş sonuç");

    // Kaba maliyet tahmini (backend-plan.md §7) — gerçekte sağlayıcı faturasından.
    return { images, cost: count * 0.025, mock: false };
  } catch {
    // Fallback (backend-plan.md §6): mock render, akış kırılmaz.
    return mockRender(enriched, count);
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
  <text x="256" y="478" fill="#9A9AA8" font-family="Inter, sans-serif" font-size="11" text-anchor="middle">mock render (FAL_KEY yok)</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(s: string): string {
  return s.replace(/[<>&'"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c] ?? c),
  );
}
