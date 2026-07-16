import Link from "next/link";
import { PageHeader } from "@/components/console/widgets";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getMerchant } from "@/lib/server/store";
import { getAnalytics } from "@/lib/server/analytics";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

const PLAN_LABEL: Record<string, string> = { standart: "Standart", premium: "Premium", enterprise: "Enterprise" };
const PLAN_QUOTA: Record<string, number> = { standart: 500, premium: 2000, enterprise: 10000 };

const INVOICES = [
  { id: "TAL-2026-07", date: "01.07.2026", amount: "₺7.900", status: "Ödendi" },
  { id: "TAL-2026-06", date: "01.06.2026", amount: "₺7.900", status: "Ödendi" },
  { id: "TAL-2026-05", date: "01.05.2026", amount: "₺7.900", status: "Ödendi" },
];

export default function BillingPage() {
  const MERCHANT_ID = requireSession().mid;
  const m = getMerchant(MERCHANT_ID)!;
  const a = getAnalytics(MERCHANT_ID);
  const quota = PLAN_QUOTA[m.plan];
  const used = quota - m.credits;
  const pct = Math.min(100, Math.round((used / quota) * 100));

  return (
    <>
      <PageHeader title="Billing" subtitle="Paketiniz, kullanımınız ve faturalarınız." />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Plan */}
        <Card elevated>
          <p className="text-xs uppercase tracking-wider text-muted">Mevcut Paket</p>
          <p className="mt-1 font-display text-3xl text-gold">{PLAN_LABEL[m.plan]}</p>
          <p className="mt-2 text-sm text-muted">
            {quota.toLocaleString("tr-TR")} render/ay · Brand Genetics {m.plan === "standart" ? "kapalı" : "açık"}
          </p>
          <div className="mt-4">
            <Link href="/pricing"><Button variant="secondary">Paketi Değiştir</Button></Link>
          </div>
        </Card>

        {/* Kullanım */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted">Bu Dönem Kullanım</p>
            <p className="text-sm text-text">{used.toLocaleString("tr-TR")} / {quota.toLocaleString("tr-TR")}</p>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-pill bg-surface-2">
            <div className={pct > 85 ? "h-full rounded-pill bg-primary" : "h-full rounded-pill bg-accent"} style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-muted">Tahmini maliyet</p><p className="text-gold">${a.cost.totalCost}</p></div>
            <div><p className="text-muted">Lead başına</p><p className="text-gold">${a.cost.costPerLead}</p></div>
          </div>
        </Card>
      </div>

      {/* Faturalar */}
      <Card className="mt-4">
        <h2 className="font-display text-xl mb-3">Faturalar</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-2 text-left font-normal">Fatura</th>
                <th className="py-2 text-left font-normal">Tarih</th>
                <th className="py-2 text-right font-normal">Tutar</th>
                <th className="py-2 text-right font-normal">Durum</th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50">
                  <td className="py-2 text-text">{inv.id}</td>
                  <td className="py-2 text-muted">{inv.date}</td>
                  <td className="py-2 text-right tabular-nums text-text">{inv.amount}</td>
                  <td className="py-2 text-right"><span className="rounded-pill border border-primary/50 px-2 py-0.5 text-xs text-primary">{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">MVP: örnek faturalar. Prod'da ödeme sağlayıcı (Stripe vb.) entegrasyonu.</p>
      </Card>
    </>
  );
}
