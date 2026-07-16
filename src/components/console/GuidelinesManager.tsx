"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface Hit { text: string; score: number }

export function GuidelinesManager({
  initialText, initialChunks,
}: {
  initialText: string;
  initialChunks: number;
}) {
  const [text, setText] = useState(initialText);
  const [chunks, setChunks] = useState(initialChunks);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("rose gold vintage emerald ince");
  const [hits, setHits] = useState<Hit[] | null>(null);

  async function call(payload: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/guidelines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return await res.json();
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const d = await call({ action: "save", text });
    if (d.ok) { setChunks(d.chunks); setSaved(true); setTimeout(() => setSaved(false), 1500); }
  }
  async function clear() {
    const d = await call({ action: "clear" });
    if (d.ok) { setText(""); setChunks(0); setHits(null); }
  }
  async function preview() {
    const d = await call({ action: "preview", query });
    if (d.ok) setHits(d.hits);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Doküman */}
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xl">Marka Tasarım Rehberi</h2>
          <span className="text-xs text-muted">{chunks} parça</span>
        </div>
        <p className="text-sm text-muted mb-3">
          Markanın yazılı kurallarını yapıştır (izinli metaller, imza motifler, yasaklar, ton,
          malzeme). Bu kurallar her tasarımda ilgili kısımları çekilip prompt'a enjekte edilir (RAG).
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          placeholder={"Örn:\n- Sadece 18k ve 22k altın kullan; gümüş kullanma.\n- İmza detayımız el işi milgrain kenardır.\n- Renkli taşlarda yalnızca zümrüt ve safir; sentetik taş yok.\n- Estetik: zamansız, zarif, abartısız. Kalın statement parçalardan kaçın.\n- Ton: lüks, mirasa saygılı."}
          className="w-full rounded-button bg-surface-2 border border-border p-3 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <div className="mt-3 flex items-center gap-2">
          <Button variant="primary" loading={busy} onClick={save}>Kaydet</Button>
          <Button variant="ghost" disabled={busy || !text} onClick={clear}>Temizle</Button>
          {saved && <span className="text-sm text-gold">Kaydedildi ✓</span>}
        </div>
        <p className="mt-3 text-xs text-muted">
          Veri markana izole tutulur (LoRA gibi). PDF yükleme sonraki adımda; şimdilik metin/markdown yapıştır.
        </p>
      </Card>

      {/* Retrieval önizleme */}
      <Card elevated>
        <h2 className="font-display text-xl mb-2">Retrieval Önizleme</h2>
        <p className="text-sm text-muted mb-3">
          Bir seçim/dilek gir; bu tasarım için hangi kuralların çekileceğini gör.
        </p>
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="örn: beyaz altın solitaire pırlanta"
            className="flex-1 rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button variant="secondary" disabled={busy || chunks === 0} onClick={preview}>Çek</Button>
        </div>

        <div className="mt-4">
          {hits === null && <p className="text-sm text-muted">Henüz sorgu çalıştırılmadı.</p>}
          {hits && hits.length === 0 && <p className="text-sm text-muted">Bu sorgu için eşleşen kural yok.</p>}
          {hits && hits.length > 0 && (
            <ul className="flex flex-col gap-2">
              {hits.map((h, i) => (
                <li key={i} className="rounded-button border border-primary/30 bg-surface-2 p-3 text-sm">
                  <span className="text-gold">✦</span> {h.text}
                  <span className="ml-2 text-xs text-muted">skor {h.score.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-4 text-xs text-muted">
          Bu parçalar tasarım anında gpt/Gemini enrich adımının sistem talimatına eklenir → marka kurallarına uyum.
        </p>
      </Card>
    </div>
  );
}
