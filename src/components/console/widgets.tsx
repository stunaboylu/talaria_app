import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
    </header>
  );
}

export function KPICard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl text-gold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </Card>
  );
}

/** Kredi metre — kalan kullanım (backend-plan.md §7 maliyet görünürlüğü). */
export function CreditMeter({ used, total }: { used: number; total: number }) {
  const pct = Math.min(100, Math.round((used / total) * 100));
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-muted">Kredi Kullanımı</p>
        <p className="text-sm text-text">{used} / {total}</p>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-pill bg-surface-2">
        <div
          className={cn("h-full rounded-pill", pct > 85 ? "bg-primary" : "bg-accent")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted">{total - used} render kredisi kaldı</p>
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "border-primary/50 text-primary",
    contacted: "border-accent/50 text-accent",
    archived: "border-border text-muted",
    ready: "border-primary/50 text-primary",
    training: "border-accent/50 text-accent",
    queued: "border-border text-muted",
    failed: "border-red-500/50 text-red-400",
  };
  const label: Record<string, string> = {
    new: "Yeni", contacted: "İletişime geçildi", archived: "Arşiv",
    ready: "Hazır", training: "Eğitiliyor", queued: "Kuyrukta", failed: "Başarısız",
  };
  return (
    <span className={cn("rounded-pill border px-2 py-0.5 text-xs", map[status] ?? "border-border text-muted")}>
      {label[status] ?? status}
    </span>
  );
}
