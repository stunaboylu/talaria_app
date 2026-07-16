"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { deriveVars, type Branding } from "@/lib/theme";

export function EmbedManager({
  merchantId, apiKey, initialDomains, initialBranding,
}: {
  merchantId: string;
  apiKey: string;
  initialDomains: string[];
  initialBranding: Branding;
}) {
  const [domains, setDomains] = useState(initialDomains);
  const [newDomain, setNewDomain] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [branding, setBranding] = useState<Branding>(initialBranding);
  const [saved, setSaved] = useState(false);

  async function saveBranding(patch: Partial<Branding>) {
    const next = { ...branding, ...patch };
    setBranding(next);
    const res = await fetch("/api/branding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (data.ok) { setSaved(true); setTimeout(() => setSaved(false), 1500); }
  }

  const snippet = `<script src="https://talaria.studio/embed.js"\n        data-merchant="${merchantId}"\n        data-position="right"\n        data-label="Hayalindeki takıyı tasarla" async></script>`;

  async function mutate(action: "add" | "remove", domain: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, merchantId, domain }),
      });
      const data = await res.json();
      if (data.ok) setDomains(data.domains);
    } finally {
      setBusy(false);
      setNewDomain("");
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Snippet */}
      <Card>
        <h2 className="font-display text-xl mb-2">Chatbox Gömme Kodu</h2>
        <p className="text-sm text-muted mb-3">
          Bu tek satırı sitenin &lt;body&gt; sonuna ekle — sağ altta bir tasarım baloncuğu belirir.
          <a href="/demo-site" target="_blank" className="ml-1 text-primary underline">Canlı örneği gör →</a>
        </p>
        <pre className="overflow-x-auto rounded-button border border-border bg-surface-2 p-3 text-xs text-gold whitespace-pre-wrap">{snippet}</pre>
        <div className="mt-3">
          <Button
            variant="secondary"
            onClick={() => {
              navigator.clipboard?.writeText(snippet);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? "Kopyalandı ✓" : "Kodu Kopyala"}
          </Button>
        </div>
      </Card>

      {/* API Key */}
      <Card>
        <h2 className="font-display text-xl mb-2">API Anahtarı</h2>
        <p className="text-sm text-muted mb-3">Sunucu-taraflı entegrasyonlar için. Gizli tut.</p>
        <code className="block overflow-x-auto rounded-button border border-border bg-surface-2 p-3 text-sm text-text">
          {apiKey}
        </code>
        <p className="mt-3 text-xs text-muted">
          Güvenlik: anahtar yalnızca server-side kullanılmalı; widget bundle'ına eklenmez.
        </p>
      </Card>

      {/* White-label markalama */}
      <Card className="lg:col-span-2">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl">White-label Markalama</h2>
          {saved && <span className="text-sm text-gold">Kaydedildi ✓</span>}
        </div>
        <p className="text-sm text-muted mb-4">
          Widget'ı satacağın markaya göre boyanır. Palet ve logo tüm tasarım stüdyosuna uygulanır.
        </p>

        <div className="grid gap-6 md:grid-cols-[1fr_auto]">
          {/* Kontroller */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ColorField label="Accent (buton)" value={branding.accent} onSave={(v) => saveBranding({ accent: v })} />
              <ColorField label="Arka plan" value={branding.bg} onSave={(v) => saveBranding({ bg: v })} />
              <ColorField label="Yüzey (kart)" value={branding.surface} onSave={(v) => saveBranding({ surface: v })} />
              <ColorField label="Metin" value={branding.text} onSave={(v) => saveBranding({ text: v })} />
            </div>

            <label className="block">
              <span className="text-xs uppercase text-muted">Logo URL (boşsa marka adı gösterilir)</span>
              <input
                value={branding.logoUrl}
                onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                onBlur={(e) => saveBranding({ logoUrl: e.target.value })}
                placeholder="https://markam.com/logo.svg"
                className="mt-1 w-full rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            <label className="flex items-center gap-3">
              <button
                role="switch"
                aria-checked={branding.whiteLabel}
                onClick={() => saveBranding({ whiteLabel: !branding.whiteLabel })}
                className={`relative h-6 w-11 shrink-0 rounded-pill transition-colors ${branding.whiteLabel ? "bg-primary" : "bg-border"}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-pill bg-background transition-all ${branding.whiteLabel ? "left-[22px]" : "left-0.5"}`} />
              </button>
              <span className="text-sm text-text">"Talaria ile" ibaresini gizle (tam white-label)</span>
            </label>
          </div>

          {/* Canlı önizleme */}
          <div>
            <p className="mb-2 text-xs uppercase text-muted">Önizleme</p>
            <div
              style={{ ...(deriveVars(branding) as React.CSSProperties), width: 220 }}
              className="rounded-card border p-4"
            >
              <div style={{ background: "var(--color-background)" }} className="rounded-card p-3">
                <div className="mb-3 text-center">
                  {branding.logoUrl
                    ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={branding.logoUrl} alt="" className="mx-auto max-h-8" />
                    : <span style={{ color: "var(--color-primary)" }} className="font-display text-lg">Marka</span>}
                  {!branding.whiteLabel && <p style={{ color: "var(--color-muted)" }} className="text-[10px] uppercase tracking-widest">Talaria ile</p>}
                </div>
                <div style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }} className="mb-2 rounded-card border p-2 text-center">
                  <span style={{ color: "var(--color-text)" }} className="text-sm">Metal · Stil · Taş</span>
                </div>
                <div style={{ background: "var(--color-primary)", color: "var(--color-on-primary)" }} className="rounded-button py-2 text-center text-sm font-medium">
                  Tasarımı Oluştur
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Domain allowlist */}
      <Card className="lg:col-span-2">
        <h2 className="font-display text-xl mb-2">Domain Allowlist</h2>
        <p className="text-sm text-muted mb-3">
          Widget yalnızca bu alan adlarında çalışır (frame-ancestors + origin doğrulama).
          <code className="text-gold"> localhost</code> geliştirme için her zaman izinlidir.
        </p>

        <ul className="mb-3 flex flex-wrap gap-2">
          {domains.map((d) => (
            <li key={d} className="flex items-center gap-2 rounded-pill border border-border bg-surface-2 px-3 py-1 text-sm">
              <span>{d}</span>
              <button
                aria-label={`${d} kaldır`}
                onClick={() => mutate("remove", d)}
                disabled={busy}
                className="text-muted hover:text-primary"
              >
                ✕
              </button>
            </li>
          ))}
          {domains.length === 0 && <li className="text-sm text-muted">Henüz domain eklenmedi.</li>}
        </ul>

        <div className="flex gap-2">
          <input
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            placeholder="örn: markaniz.com"
            className="flex-1 rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button variant="primary" disabled={busy || !newDomain} onClick={() => mutate("add", newDomain)}>
            Ekle
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ColorField({ label, value, onSave }: { label: string; value: string; onSave: (v: string) => void }) {
  const [local, setLocal] = useState(value);
  return (
    <div>
      <span className="text-xs uppercase text-muted">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="color" value={local}
          onChange={(e) => { setLocal(e.target.value); onSave(e.target.value); }}
          aria-label={label}
          className="h-9 w-10 shrink-0 cursor-pointer rounded border border-border bg-surface-2"
        />
        <input
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={(e) => /^#[0-9a-fA-F]{6}$/.test(e.target.value) && onSave(e.target.value)}
          className="w-full rounded-button bg-surface-2 border border-border p-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    </div>
  );
}
