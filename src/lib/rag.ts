/**
 * Hafif RAG — Brand Design Guidelines dokümanından retrieval.
 * Client-safe, saf fonksiyonlar. Varsayılan: lexical (kelime örtüşmesi) — anahtarsız çalışır.
 * (Gelecek: GEMINI_API_KEY ile embeddings tabanlı semantik retrieval'a yükseltilebilir.)
 */

/** Metni anlamlı parçalara böl (madde/paragraf bazlı, ~cümle grupları). */
export function chunkText(text: string): string[] {
  return text
    .split(/\n{2,}|\r\n\r\n|(?:^|\n)\s*[-*•]\s+/) // boş satır veya madde işareti
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 12)
    .flatMap((block) =>
      block.length > 320
        ? block.match(/[^.!?]+[.!?]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [block]
        : [block],
    )
    .map((s) => s.slice(0, 400))
    .slice(0, 200); // güvenlik üst sınırı
}

const STOP = new Set([
  "ve", "ile", "için", "bir", "bu", "da", "de", "the", "a", "an", "and", "or", "of", "to",
  "in", "on", "with", "must", "should", "gibi", "olan", "olarak",
]);

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

/**
 * Sorguya (seçim + serbest metin) en ilgili k parçayı döndür.
 * Skor: sorgu terimlerinin parça içindeki örtüşmesi (idf benzeri nadirlik ağırlığı ile).
 */
export function retrieve(chunks: string[], query: string, k = 3): { text: string; score: number }[] {
  if (chunks.length === 0) return [];
  const qTerms = Array.from(new Set(tokens(query)));
  if (qTerms.length === 0) return [];

  // Terim başına kaç parçada geçtiği (idf için)
  const df: Record<string, number> = {};
  const chunkTokenSets = chunks.map((c) => new Set(tokens(c)));
  for (const term of qTerms) {
    df[term] = chunkTokenSets.reduce((n, set) => n + (set.has(term) ? 1 : 0), 0);
  }

  const scored = chunks.map((text, i) => {
    let score = 0;
    for (const term of qTerms) {
      if (chunkTokenSets[i].has(term)) {
        const idf = Math.log((chunks.length + 1) / ((df[term] || 0) + 1)) + 1;
        score += idf;
      }
    }
    return { text, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

// ---- Semantik retrieval (embeddings) ----

/** Kosinüs benzerliği. */
export function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9);
}

/**
 * Sorgu vektörüne en yakın k parça (kosinüs). minScore altındakiler elenir.
 * Semantik olduğu için diller arası çalışır (İngilizce sorgu ↔ Türkçe kural).
 */
export function retrieveByVectors(
  chunks: string[], vecs: number[][], queryVec: number[], k = 3, minScore = 0.4,
): { text: string; score: number }[] {
  return chunks
    .map((text, i) => ({ text, score: vecs[i] ? cosine(queryVec, vecs[i]) : 0 }))
    .filter((s) => s.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
