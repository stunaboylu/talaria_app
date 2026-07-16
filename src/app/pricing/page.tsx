import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const PLANS = [
  { name: "Standart", price: "₺2.900/ay", features: ["Guided widget", "Sınırsız tasarım", "500 render/ay", "Design Feed"], cta: "Başla", featured: false },
  { name: "Premium", price: "₺7.900/ay", features: ["Standart + her şey", "2.000 render/ay", "Brand Genetics (LoRA)", "Öncelikli render"], cta: "Premium'a Geç", featured: true },
  { name: "Enterprise", price: "Görüşelim", features: ["Premium + her şey", "SLA + SSO", "RBAC & yönetişim", "Özel maliyet modeli"], cta: "İletişime Geç", featured: false },
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-9">
      <div className="mb-8 text-center">
        <Link href="/" className="text-gold font-display text-2xl">Talaria</Link>
        <h1 className="mt-4 font-display text-4xl">Words to Gold — her ölçekte</h1>
        <p className="mt-2 text-muted">Butik kuyumcudan kurumsal markaya.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <Card key={p.name} elevated className={p.featured ? "border-primary" : ""}>
            {p.featured && <p className="mb-2 text-xs uppercase tracking-widest text-gold">En popüler</p>}
            <h2 className="font-display text-2xl">{p.name}</h2>
            <p className="mt-1 text-gold text-xl">{p.price}</p>
            <ul className="my-4 flex flex-col gap-2 text-sm text-muted">
              {p.features.map((f) => <li key={f}>✓ {f}</li>)}
            </ul>
            <Link href="/app/onboarding">
              <Button variant={p.featured ? "primary" : "secondary"} className="w-full">{p.cta}</Button>
            </Link>
          </Card>
        ))}
      </div>
    </main>
  );
}
