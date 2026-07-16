import { PageHeader } from "@/components/console/widgets";
import { GeneticsManager } from "@/components/console/GeneticsManager";
import { getMerchant } from "@/lib/server/store";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default function GeneticsPage() {
  const m = getMerchant(requireSession().mid)!;
  return (
    <>
      <PageHeader
        title="Brand Genetics"
        subtitle="Markanızın kataloğundan tasarım genetiği (LoRA) eğitin — Premium."
      />
      <GeneticsManager merchantId={m.id} plan={m.plan} initialActiveLora={m.activeLoraId} />
    </>
  );
}
