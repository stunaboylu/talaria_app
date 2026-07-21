"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StepProgress } from "./StepProgress";
import { OptionCardGrid } from "./OptionCardGrid";
import type { OptionSet } from "@/lib/catalog";
import type { Selections, DesignApiResponse, RenderResult } from "@/lib/types";

type SelectionKey = "type" | "metal" | "style" | "stone";

export function StudioFlow({
  merchantId, merchantName, logoUrl, whiteLabel, optionSets,
}: {
  merchantId: string;
  merchantName: string;
  logoUrl?: string;
  whiteLabel?: boolean;
  optionSets: OptionSet[];
}) {
  // Merchant'a özel seçenek setinden label çöz (Studio Ayarları M3 — custom dahil).
  const labelOf = (key: string, id: string | null) => {
    if (!id) return "—";
    return optionSets.find((s) => s.key === key)?.options.find((o) => o.id === id)?.label ?? id;
  };
  // Adım akışı merchant'ın açık setlerinden türetilir (Tür adımı kapalıysa hiç görünmez).
  const selectionSteps = optionSets;
  const N = selectionSteps.length; // seçim adımı sayısı
  const WISH_STEP = N; // serbest dilek
  const RENDER_STEP = N + 1; // render sonucu
  const STEP_LABELS = [...selectionSteps.map((s) => s.title), "Dilek", "Render"];

  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<Selections>({
    type: null, metal: null, style: null, stone: null, freeText: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RenderResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leadSent, setLeadSent] = useState(false);
  const [embedded, setEmbedded] = useState(false);

  // Chatbox iframe içinde mi? (parent'a mesaj gönderebilmek için)
  useEffect(() => {
    try { setEmbedded(window.self !== window.top); } catch { setEmbedded(true); }
  }, []);
  function postToParent(type: string) {
    if (embedded) window.parent.postMessage({ type }, "*");
  }

  // Analytics event (fire-and-forget; funnel için — product-spec M6)
  function track(type: string, meta?: Record<string, string | null>) {
    const clean: Record<string, string> = {};
    if (meta) for (const [k, v] of Object.entries(meta)) if (v) clean[k] = v;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ merchantId, type, meta: clean }),
      keepalive: true,
    }).catch(() => {});
  }

  useEffect(() => { track("widget_open"); /* eslint-disable-next-line */ }, []);

  // Seçim adımında ilgili seçim yapıldıysa; dilek adımında her zaman ilerlenebilir.
  const canNext = step < N ? Boolean(sel[selectionSteps[step].key as SelectionKey]) : true;

  async function runRender() {
    setLoading(true);
    setError(null);
    setStep(RENDER_STEP);
    try {
      const res = await fetch("/api/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...sel, merchantId }),
      });
      const data: DesignApiResponse = await res.json();
      if (!data.ok || !data.render) {
        setError(data.error ?? "Render başarısız oldu.");
      } else {
        setResult(data.render);
        track("render_done", { type: sel.type, metal: sel.metal, style: sel.style, stone: sel.stone });
      }
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep(0);
    setSel({ type: null, metal: null, style: null, stone: null, freeText: "" });
    setResult(null);
    setError(null);
    setLeadSent(false);
  }

  return (
    <Card elevated className="mx-auto w-full max-w-2xl p-6">
      {/* Başlık + ilerleme */}
      <div className="mb-6 flex flex-col items-center gap-4">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={merchantName} className="mx-auto max-h-10 w-auto" />
        ) : (
          <p className="font-display text-lg text-gold">{merchantName}</p>
        )}
        {!whiteLabel && (
          <p className="text-[10px] uppercase tracking-widest text-muted">Talaria ile</p>
        )}
        <StepProgress steps={STEP_LABELS} current={step} />
      </div>

      {/* Guided seçim adımları (merchant'ın açık setleri) */}
      {step < N && (
        <div>
          <h2 className="font-display text-2xl mb-1">{selectionSteps[step].title}</h2>
          <p className="text-muted mb-4">{selectionSteps[step].subtitle}</p>
          <OptionCardGrid
            ariaLabel={selectionSteps[step].title}
            options={selectionSteps[step].options}
            value={sel[selectionSteps[step].key as SelectionKey]}
            onChange={(id) =>
              setSel((s) => ({
                ...s,
                [selectionSteps[step].key]: id,
              }))
            }
          />
        </div>
      )}

      {/* Serbest dilek (opsiyonel) */}
      {step === WISH_STEP && (
        <div>
          <h2 className="font-display text-2xl mb-1">Bir dileğiniz var mı?</h2>
          <p className="text-muted mb-4">
            İsteğe bağlı. Örn: “ince olsun, annemin yüzüğüne benzesin”. Prompt yazmanıza gerek yok.
          </p>
          <textarea
            value={sel.freeText}
            onChange={(e) => setSel((s) => ({ ...s, freeText: e.target.value }))}
            maxLength={500}
            rows={4}
            placeholder="Hayalinizi birkaç kelimeyle anlatın…"
            className="w-full rounded-button bg-surface-2 border border-border p-3 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      )}

      {/* Render sonucu */}
      {step === RENDER_STEP && (
        <div>
          <h2 className="font-display text-2xl mb-4 text-center">
            {loading ? "Hayaliniz altına dönüşüyor…" : "İşte tasarımınız"}
          </h2>

          {loading && (
            <div aria-live="polite" className="py-10 text-center text-muted">
              <div className="mx-auto mb-3 h-10 w-10 animate-pulse rounded-full border-2 border-primary" />
              gpt-4o-mini zenginleştiriyor → Flux.1 Dev render ediyor…
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-button border border-primary/40 bg-surface-2 p-3 text-center">
              {error}
            </p>
          )}

          {result && (
            <>
              {result.mock && (
                <p className="mb-3 text-center text-xs text-muted">
                  Demo modu: anahtar yok, placeholder render gösteriliyor.
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                {result.images.map((img) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={img.seed}
                    src={img.url}
                    alt={`${labelOf("style", sel.style)} ${labelOf("stone", sel.stone)} tasarım varyasyonu`}
                    className="rounded-card border border-primary/30"
                  />
                ))}
              </div>

              {!leadSent ? (
                <LeadForm
                  merchantId={merchantId}
                  sel={sel}
                  renderUrl={result.images[0]?.url}
                  onSent={() => { setLeadSent(true); track("lead_created"); postToParent("talaria:lead"); }}
                />
              ) : (
                <div className="mt-6 rounded-button border border-primary/40 bg-surface-2 p-4 text-center">
                  <p className="text-gold">Talebiniz markaya iletildi. Kısa süre içinde sizinle iletişime geçecekler.</p>
                  {embedded && (
                    <button
                      onClick={() => postToParent("talaria:close")}
                      className="mt-3 rounded-button border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-primary/50 hover:text-text"
                    >
                      Kapat
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Gezinme */}
      <div className="mt-6 flex items-center justify-between">
        {step > 0 && step < RENDER_STEP ? (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>Geri</Button>
        ) : <span />}

        {step < WISH_STEP && (
          <Button
            variant="primary"
            disabled={!canNext}
            onClick={() => {
              track(`step_${selectionSteps[step].key}`);
              setStep((s) => s + 1);
            }}
          >
            Devam
          </Button>
        )}
        {step === WISH_STEP && (
          <Button variant="primary" onClick={() => { track("step_wish"); runRender(); }}>
            Tasarımı Oluştur
          </Button>
        )}
        {step === RENDER_STEP && !loading && (
          <Button variant="secondary" onClick={reset}>Yeniden Başla</Button>
        )}
      </div>
    </Card>
  );
}

function LeadForm({
  merchantId, sel, renderUrl, onSent,
}: {
  merchantId: string;
  sel: Selections;
  renderUrl?: string;
  onSent: () => void;
}) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setErr(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchantId, name, contact, spec: sel, renderUrl }),
      });
      const data = await res.json();
      if (data.ok) onSent();
      else setErr(data.error ?? "Gönderilemedi.");
    } catch {
      setErr("Bağlantı hatası.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 border-t border-border pt-6">
      <h3 className="font-display text-lg mb-3 text-gold">Bu tasarımı markaya gönderin</h3>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          required value={name} onChange={(e) => setName(e.target.value)}
          placeholder="Adınız"
          className="flex-1 rounded-button bg-surface-2 border border-border p-3 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <input
          required value={contact} onChange={(e) => setContact(e.target.value)}
          placeholder="E-posta / telefon"
          className="flex-1 rounded-button bg-surface-2 border border-border p-3 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      {err && <p role="alert" className="mt-2 text-sm text-primary">{err}</p>}
      <div className="mt-3">
        <Button type="submit" variant="primary" loading={sending}>Markaya Gönder</Button>
      </div>
    </form>
  );
}
