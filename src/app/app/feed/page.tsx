import { PageHeader } from "@/components/console/widgets";
import { FeedList } from "@/components/console/FeedList";
import { listLeads, resolveLabel } from "@/lib/server/store";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic"; // her istekte güncel lead'ler

export default function FeedPage() {
  const MERCHANT_ID = requireSession().mid;
  const leads = listLeads(MERCHANT_ID).map((l) => ({
    ...l,
    labels: {
      type: resolveLabel(MERCHANT_ID, "type", l.spec.type),
      metal: resolveLabel(MERCHANT_ID, "metal", l.spec.metal),
      style: resolveLabel(MERCHANT_ID, "style", l.spec.style),
      stone: resolveLabel(MERCHANT_ID, "stone", l.spec.stone),
    },
  }));
  return (
    <>
      <PageHeader
        title="Design Feed"
        subtitle="Son tüketicilerin oluşturduğu tasarım talepleri ve toplanan spec'ler."
      />
      <FeedList leads={leads} />
    </>
  );
}
