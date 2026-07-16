import { PageHeader, KPICard } from "@/components/console/widgets";
import { FunnelChart, ChoiceChart } from "@/components/console/Charts";
import { getAnalytics } from "@/lib/server/analytics";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic"; // canlı event'ler

export default function AnalyticsPage() {
  const a = getAnalytics(requireSession().mid);
  const openToLead = a.funnel[0].count > 0
    ? ((a.cost.leads / a.funnel[0].count) * 100).toFixed(1)
    : "0";

  return (
    <>
      <PageHeader title="Analytics" subtitle="Funnel, popüler seçimler ve render maliyeti." />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard label="Toplam Render" value={a.cost.renders.toLocaleString("tr-TR")} hint="son 30 gün" />
        <KPICard label="Lead" value={String(a.cost.leads)} hint={`%${openToLead} açılış→lead`} />
        <KPICard label="Render Maliyeti" value={`$${a.cost.totalCost}`} hint="tahmini (Flux+enrich)" />
        <KPICard label="Lead Başına" value={`$${a.cost.costPerLead}`} hint="maliyet / lead" />
      </div>

      <div className="mb-4">
        <FunnelChart stages={a.funnel} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ChoiceChart title="Metal" bars={a.choices.metal} />
        <ChoiceChart title="Stil" bars={a.choices.style} />
        <ChoiceChart title="Taş" bars={a.choices.stone} />
      </div>

      <p className="mt-4 text-xs text-muted">
        Not: 30-günlük baseline + canlı event'ler. Widget'ta seçim yaptıkça sayılar artar.
        Prod'da event-tabanlı warehouse'a bağlanır (playbook: observability).
      </p>
    </>
  );
}
