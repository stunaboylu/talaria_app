/** Talaria — paylaşılan tipler (widget ↔ API sözleşmesi). */

export interface Selections {
  type: string | null; // takı türü (kolye/yüzük/küpe/set) — Tür adımı kapalıysa null
  metal: string | null;
  style: string | null;
  stone: string | null;
  freeText: string;
}

/** enrichPrompt tool çıktısı (backend-plan.md §3). */
export interface EnrichedPrompt {
  prompt: string;
  negativePrompt: string;
  attrs: {
    subject: string;
    metal: string;
    style: string;
    stone: string;
    mood: string;
  };
  promptVersion: string;
}

export interface RenderImage {
  url: string;
  seed: number;
}

/** renderJewelry tool çıktısı. */
export interface RenderResult {
  images: RenderImage[];
  cost: number;
  mock: boolean;
}

export interface DesignApiResponse {
  ok: boolean;
  enriched?: EnrichedPrompt;
  render?: RenderResult;
  guidelineApplied?: boolean;
  error?: string;
}
