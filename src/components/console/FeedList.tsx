"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "./widgets";
import type { Lead } from "@/lib/server/store";

// Feed page'te server-side çözülen görünüm etiketleri (custom seçenekler dahil).
type LeadView = Lead & { labels: { type: string; metal: string; style: string; stone: string } };

export function FeedList({ leads }: { leads: LeadView[] }) {
  const [selected, setSelected] = useState<LeadView | null>(leads[0] ?? null);

  if (leads.length === 0) {
    return (
      <Card>
        <p className="text-muted">Henüz tasarım talebi yok. Widget'ınız yayına alındığında lead'ler burada belirir.</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
      {/* Liste */}
      <ul className="flex flex-col gap-2">
        {leads.map((l) => (
          <li key={l.id}>
            <button
              onClick={() => setSelected(l)}
              className={`w-full rounded-card border p-3 text-left transition-colors ${
                selected?.id === l.id ? "border-primary bg-surface-2" : "border-border bg-surface hover:border-primary/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{l.name}</span>
                <StatusBadge status={l.status} />
              </div>
              <p className="mt-1 text-sm text-muted">
                {l.labels.style} · {l.labels.stone} · {l.labels.metal}
              </p>
            </button>
          </li>
        ))}
      </ul>

      {/* Detay */}
      {selected && (
        <Card elevated>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl">{selected.name}</h2>
            <StatusBadge status={selected.status} />
          </div>
          <p className="mt-1 text-sm text-gold">{selected.contact}</p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {selected.spec.type && <Detail k="Tür" v={selected.labels.type} />}
            <Detail k="Metal" v={selected.labels.metal} />
            <Detail k="Stil" v={selected.labels.style} />
            <Detail k="Taş" v={selected.labels.stone} />
            <Detail k="Tarih" v={new Date(selected.createdAt).toLocaleDateString("tr-TR")} />
          </dl>

          {selected.spec.freeText && (
            <div className="mt-4">
              <p className="text-xs uppercase text-muted">Dilek</p>
              <p className="mt-1 rounded-button bg-surface-2 p-3 text-text">“{selected.spec.freeText}”</p>
            </div>
          )}

          <p className="mt-4 text-xs text-muted">
            Üretim köprüsü: bu spec, kuyumcuya fiyatlama/üretim için hazır brief olarak iletilir.
          </p>
        </Card>
      )}
    </div>
  );
}

function Detail({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs uppercase text-muted">{k}</dt>
      <dd className="mt-0.5 text-text">{v}</dd>
    </div>
  );
}
