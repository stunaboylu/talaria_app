import { PageHeader } from "@/components/console/widgets";
import { OptionSetEditor } from "@/components/console/OptionSetEditor";
import { getOptionSets } from "@/lib/server/store";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default function StudioSettingsPage() {
  const MERCHANT_ID = requireSession().mid;
  const sets = getOptionSets(MERCHANT_ID) ?? [];
  return (
    <>
      <PageHeader
        title="Studio Ayarları"
        subtitle="Son tüketicinin göreceği tür / metal / stil / taş seçeneklerini yönet. Tür adımını tümüyle aç/kapat, taşsız seçeneğini yönet, özel seçenek ekle."
      />
      <OptionSetEditor merchantId={MERCHANT_ID} initialSets={sets} />
    </>
  );
}
