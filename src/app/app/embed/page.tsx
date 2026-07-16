import { PageHeader } from "@/components/console/widgets";
import { EmbedManager } from "@/components/console/EmbedManager";
import { getMerchant } from "@/lib/server/store";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default function EmbedApiPage() {
  const m = getMerchant(requireSession().mid)!;
  return (
    <>
      <PageHeader title="Embed & API" subtitle="Widget'ını sitene göm, anahtarını ve izinli domainleri yönet." />
      <EmbedManager merchantId={m.id} apiKey={m.apiKey} initialDomains={m.allowedDomains} initialBranding={m.branding} />
    </>
  );
}
