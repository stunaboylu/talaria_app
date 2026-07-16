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
