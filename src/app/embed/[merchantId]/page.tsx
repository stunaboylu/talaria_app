import { notFound } from "next/navigation";
import { StudioFlow } from "@/components/studio/StudioFlow";
import { getMerchant, enabledOptionSets } from "@/lib/server/store";
import { deriveVars } from "@/lib/theme";

export const dynamic = "force-dynamic"; // Studio Ayarları + branding değişiklikleri anında yansısın

/**
 * Gömülebilir Design Studio Widget (product-spec.md B / W1–W6).
 * White-label: merchant paleti CSS değişkeni olarak KÖK'e uygulanır → tüm stüdyo re-theme olur.
 */
export default function EmbedPage({ params }: { params: { merchantId: string } }) {
  const merchant = getMerchant(params.merchantId);
  if (!merchant) notFound();
  const optionSets = enabledOptionSets(params.merchantId);
  const b = merchant.branding;
  const vars = deriveVars(b) as React.CSSProperties;

  return (
    <main
      style={vars}
      className="min-h-screen bg-background px-4 py-8 flex items-center"
    >
      <StudioFlow
        merchantId={params.merchantId}
        merchantName={merchant.name}
        logoUrl={b.logoUrl}
        whiteLabel={b.whiteLabel}
        optionSets={optionSets}
      />
    </main>
  );
}
