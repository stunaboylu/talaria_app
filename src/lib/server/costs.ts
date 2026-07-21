/**
 * Talaria birim maliyet modeli — tek kaynak. Para birimi: EUR.
 *
 * Sağlayıcılar USD faturalar (Gemini, GCP); USD→EUR ~0.92 varsayımıyla EUR'a çevrildi.
 * Değişken maliyet = talep/render başına. Sabit maliyet = platform geneli aylık (merchant'a
 * bölünmez; fiyat tabanı ve marj analizinde kullanılır).
 */

export const EUR_PER_USD = 0.92;

/** Değişken maliyet — design request / render başına (EUR). */
export const VARIABLE_COST = {
  /** AI çıkarım: Gemini Nano Banana render, görsel başına (~$0.039). */
  renderPerImage: 0.036,
  /** GCP Cloud Run: design request başına compute (1 vCPU/512Mi, ~10s AI-bekleme). */
  cloudRunPerRequest: 0.0003,
  /** GCP çıkış bandı: ~4MB/yanıt (2×~2MB base64 görsel), internet egress @ $0.12/GB. */
  egressPerRequest: 0.0005,
} as const;

/** Sabit aylık maliyet — GCP platform tabanı (EUR). Merchant başına DEĞİL, toplam. */
export const FIXED_MONTHLY = {
  /** Cloud SQL Postgres: küçük instance, HA yok, ~10GB SSD. */
  cloudSqlPostgres: 18,
  /** Secret Manager + Artifact Registry + Cloud Logging (ilk 50GB ücretsiz). */
  secretsRegistryLogging: 1,
} as const;

export const FIXED_MONTHLY_TOTAL =
  FIXED_MONTHLY.cloudSqlPostgres + FIXED_MONTHLY.secretsRegistryLogging;

/**
 * Bir design request'in toplam değişken maliyeti (EUR).
 * @param variations Bu istekte üretilen görsel/varyasyon sayısı (varsayılan 2).
 */
export function variableCostPerRequest(variations = 2): number {
  return (
    variations * VARIABLE_COST.renderPerImage +
    VARIABLE_COST.cloudRunPerRequest +
    VARIABLE_COST.egressPerRequest
  );
}
