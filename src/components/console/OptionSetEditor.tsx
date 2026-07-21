"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { OPTIONAL_SET_KEYS, type MerchantOptionSet } from "@/lib/server/store";

export function OptionSetEditor({
  merchantId, initialSets,
}: {
  merchantId: string;
  initialSets: MerchantOptionSet[];
}) {
  const [sets, setSets] = useState(initialSets);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function call(payload: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchantId, ...payload }),
      });
      const data = await res.json();
      if (data.ok) setSets(data.optionSets);
      else setError(data.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <p role="alert" className="rounded-button border border-primary/40 bg-surface-2 p-3 text-sm text-primary">{error}</p>}
      {sets.map((set) => (
        <SetCard key={set.key} set={set} busy={busy} onCall={call} />
      ))}
      <p className="text-xs text-muted">
        Widget yalnızca <span className="text-gold">açık</span> seçenekleri gösterir. Değişiklikler
        anında yayına girer; her sette en az bir seçenek açık kalmalı.
      </p>
    </div>
  );
}

function SetCard({
  set, busy, onCall,
}: {
  set: MerchantOptionSet;
  busy: boolean;
  onCall: (p: Record<string, unknown>) => void;
}) {
  const [label, setLabel] = useState("");
  const [hint, setHint] = useState("");
  const [emoji, setEmoji] = useState("");
  const enabledCount = set.options.filter((o) => o.enabled).length;
  // Yalnızca opsiyonel setler (örn. Tür adımı) bütünüyle kapatılabilir.
  const optional = OPTIONAL_SET_KEYS.includes(set.key);
  const setOff = optional && !set.enabled;

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-xl">{set.title}</h2>
          {optional && (
            <span className={`rounded-pill border px-2 text-[10px] ${setOff ? "border-border text-muted" : "border-primary/40 text-primary"}`}>
              {setOff ? "adım kapalı" : "opsiyonel adım"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">{enabledCount}/{set.options.length} açık</span>
          {optional && (
            // Set-level aç/kapat: tüm adımı widget'tan kaldırır/geri getirir.
            <button
              role="switch"
              aria-checked={set.enabled}
              aria-label={`${set.title} adımını ${set.enabled ? "kapat" : "aç"}`}
              disabled={busy}
              onClick={() => onCall({ action: "toggleSet", key: set.key, enabled: !set.enabled })}
              className={`relative h-6 w-11 shrink-0 rounded-pill transition-colors ${set.enabled ? "bg-primary" : "bg-border"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-pill bg-background transition-all ${set.enabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
          )}
        </div>
      </div>

      {setOff && (
        <p className="mb-3 rounded-button border border-border bg-surface-2 p-2 text-xs text-muted">
          Bu adım kapalı — son tüketici widget’ta görmez. Seçenekleri düzenlemek için adımı yeniden açın.
        </p>
      )}

      <ul className={`flex flex-col gap-2 ${setOff ? "pointer-events-none opacity-50" : ""}`}>
        {set.options.map((o) => (
          <li key={o.id} className="flex items-center gap-3 rounded-button border border-border bg-surface-2 px-3 py-2">
            <span className="text-xl" aria-hidden>{o.emoji}</span>
            <div className="flex-1">
              <p className="text-text">
                {o.label}
                {o.custom && <span className="ml-2 rounded-pill border border-primary/40 px-2 text-[10px] text-primary">özel</span>}
              </p>
              <p className="text-xs text-muted">{o.hint}</p>
            </div>
            {/* enable/disable toggle */}
            <button
              role="switch"
              aria-checked={o.enabled}
              aria-label={`${o.label} ${o.enabled ? "kapat" : "aç"}`}
              disabled={busy}
              onClick={() => onCall({ action: "toggle", key: set.key, optionId: o.id, enabled: !o.enabled })}
              className={`relative h-6 w-11 shrink-0 rounded-pill transition-colors ${o.enabled ? "bg-primary" : "bg-border"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-pill bg-background transition-all ${o.enabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </li>
        ))}
      </ul>

      {/* Özel seçenek ekle */}
      <div className={`mt-3 grid gap-2 sm:grid-cols-[auto_1fr_1.5fr_auto] ${setOff ? "pointer-events-none opacity-50" : ""}`}>
        <input value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="◆" maxLength={4}
          className="w-14 rounded-button bg-surface-2 border border-border p-2 text-center text-text focus:outline-none focus:ring-2 focus:ring-primary" />
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Etiket (örn: Antik Altın)"
          className="rounded-button bg-surface-2 border border-border p-2 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary" />
        <input value={hint} onChange={(e) => setHint(e.target.value)} placeholder="İngilizce betim (örn: antique brushed gold)"
          className="rounded-button bg-surface-2 border border-border p-2 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary" />
        <Button variant="secondary" disabled={busy || !label}
          onClick={() => { onCall({ action: "add", key: set.key, label, hint, emoji }); setLabel(""); setHint(""); setEmoji(""); }}>
          Ekle
        </Button>
      </div>
    </Card>
  );
}
