import { Card } from "@/components/ui/Card";
import type { FunnelStage, ChoiceBar } from "@/lib/server/analytics";

/**
 * Grafikler dataviz prensiplerine göre: iş = MAGNITUDE → tek-hue (altın) yatay bar.
 * Kimlik kodlaması yok → kategorik palet/legend gerekmez. Değerler ink token'da direkt
 * etiketli; marklar ince, baseline'a çapalı, 4px yuvarlak uç, 2px yüzey boşluğu.
 * Erişilebilirlik: her grafiğin altında tablo görünümü (screen-reader + renk-bağımsız).
 */

function Bar({ label, value, max, suffix }: { label: string; value: number; max: number; suffix?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-sm text-muted">{label}</span>
      <div className="h-2.5 flex-1 rounded-pill bg-surface-2">
        {/* tek-hue magnitude: accent altın; baseline'a çapalı, yuvarlak uç */}
        <div
          className="h-full rounded-pill bg-accent"
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
      <span className="w-24 shrink-0 text-right text-sm tabular-nums text-text">
        {value.toLocaleString("tr-TR")}{suffix}
      </span>
    </div>
  );
}

export function FunnelChart({ stages }: { stages: FunnelStage[] }) {
  const top = stages[0]?.count ?? 1;
  return (
    <Card>
      <h2 className="font-display text-xl mb-1">Dönüşüm Hunisi</h2>
      <p className="mb-4 text-xs text-muted">Widget açılışından lead'e — son 30 gün (baseline + canlı).</p>
      <div className="flex flex-col gap-2.5">
        {stages.map((s) => (
          <div key={s.key} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-sm text-muted">{s.label}</span>
            <div className="h-2.5 flex-1 rounded-pill bg-surface-2">
              <div className="h-full rounded-pill bg-accent" style={{ width: `${Math.max(Math.round((s.count / top) * 100), 2)}%` }} />
            </div>
            <span className="w-28 shrink-0 text-right text-sm tabular-nums text-text">
              {s.count.toLocaleString("tr-TR")}
              <span className="ml-1 text-muted">%{Math.round((s.count / top) * 100)}</span>
            </span>
          </div>
        ))}
      </div>
      {/* Erişilebilir tablo görünümü */}
      <details className="mt-4">
        <summary className="cursor-pointer text-xs text-muted">Tablo görünümü</summary>
        <table className="mt-2 w-full text-sm">
          <thead><tr className="text-muted"><th className="text-left font-normal">Aşama</th><th className="text-right font-normal">Sayı</th><th className="text-right font-normal">Dönüşüm</th></tr></thead>
          <tbody>
            {stages.map((s) => (
              <tr key={s.key}><td className="text-text">{s.label}</td><td className="text-right tabular-nums">{s.count}</td><td className="text-right tabular-nums text-muted">%{Math.round((s.count / top) * 100)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}

export function ChoiceChart({ title, bars }: { title: string; bars: ChoiceBar[] }) {
  const max = Math.max(...bars.map((b) => b.count), 1);
  return (
    <Card>
      <h3 className="font-display text-lg mb-3">{title}</h3>
      <div className="flex flex-col gap-2.5">
        {bars.map((b) => <Bar key={b.id} label={b.label} value={b.count} max={max} />)}
      </div>
    </Card>
  );
}
