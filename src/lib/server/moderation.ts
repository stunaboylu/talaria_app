import "server-only";

/**
 * Basit giriş moderasyonu (fail-closed ruhu). Gerçek üründe OpenAI moderation +
 * görsel policy (backend-plan.md §6). MVP: markadışı/uygunsuz serbest metin filtresi.
 */
const BLOCKLIST = [
  "silah", "weapon", "gun", "nazi", "porn", "nude", "child",
  "drug", "uyuşturucu", "terror",
];

export function moderateText(text: string): { allowed: boolean; reason?: string } {
  const lower = text.toLowerCase();
  const hit = BLOCKLIST.find((w) => lower.includes(w));
  if (hit) {
    return { allowed: false, reason: "Bu içerik marka güvenliği politikasına uymuyor." };
  }
  return { allowed: true };
}
