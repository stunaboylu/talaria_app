import { PageHeader, KPICard, CreditMeter } from "@/components/console/widgets";
import { Card } from "@/components/ui/Card";
import { getMerchant, listLeads } from "@/lib/server/store";
import { requireSession } from "@/lib/server/auth";

export default function Dashboard() {
  const MERCHANT_ID = requireSession().mid;
  const m = getMerchant(MERCHANT_ID)!;
  const leads = listLeads(MERCHANT_ID);
  const newLeads = leads.filter((l) => l.status === "new").length;

  return (
    <>
      <PageHeader
        title={`Merhaba, ${m.name}`}
        subtitle="Words to Gold — tasarım motorunuzun genel görünümü."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard label="Toplam Tasarım" value={String(leads.length + 128)} hint="son 30 gün" />
        <KPICard label="Yeni Lead" value={String(newLeads)} hint="işlem bekliyor" />
        <KPICard label="Dönüşüm" value="7.4%" hint="tasarım → lead" />
        <CreditMeter used={1000 - m.credits} total={1000} />
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-xl mb-3">Popüler Seçimler</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { k: "Metal", v: "Rose Altın", p: "42%" },
            { k: "Stil", v: "Vintage", p: "38%" },
            { k: "Taş", v: "Zümrüt", p: "29%" },
          ].map((s) => (
            <div key={s.k}>
              <p className="text-xs uppercase text-muted">{s.k}</p>
              <p className="font-display text-lg text-text">{s.v}</p>
              <p className="text-sm text-gold">{s.p}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">
          Not: Analytics verileri MVP'de örnek değerlerdir; prod'da event-tabanlı funnel'a bağlanır.
        </p>
      </Card>
    </>
  );
}
