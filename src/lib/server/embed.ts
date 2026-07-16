import "server-only";

/**
 * Gemini embeddings (gemini-embedding-001, 3072-dim) — semantik RAG için.
 * Anahtar yoksa / hata olursa null döner → çağıran lexical retrieval'a düşer.
 */
const MODEL = "gemini-embedding-001";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:batchEmbedContents`;
const BATCH = 100;

export async function embedTexts(texts: string[]): Promise<number[][] | null> {
  if (texts.length === 0) return null;

  // Önce FastAPI backend'i tüket (AI proxy orada); erişilemezse yerel Gemini'ye düş.
  const api = process.env.TALARIA_API_URL;
  if (api) {
    try {
      const res = await fetch(`${api}/embed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.ok && d.embeddings) return d.embeddings;
        if (d.ok === false) return null; // servis çalıştı ama embedding üretemedi
      }
    } catch {
      // ağ hatası → yerel Gemini
    }
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const out: number[][] = [];
  try {
    for (let i = 0; i < texts.length; i += BATCH) {
      const slice = texts.slice(i, i + BATCH);
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          requests: slice.map((t) => ({
            model: `models/${MODEL}`,
            content: { parts: [{ text: t.slice(0, 2000) }] },
          })),
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const embs: { values?: number[] }[] = data?.embeddings ?? [];
      if (embs.length !== slice.length) return null;
      for (const e of embs) {
        if (!e.values) return null;
        out.push(e.values);
      }
    }
    return out;
  } catch {
    return null;
  }
}

/** Tek sorgu için kısayol. */
export async function embedOne(text: string): Promise<number[] | null> {
  const r = await embedTexts([text]);
  return r?.[0] ?? null;
}
