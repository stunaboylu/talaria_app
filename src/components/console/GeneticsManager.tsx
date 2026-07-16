"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "./widgets";
import type { LoraJob } from "@/lib/server/store";

export function GeneticsManager({
  merchantId, plan, initialActiveLora,
}: {
  merchantId: string;
  plan: string;
  initialActiveLora: string | null;
}) {
  const [imageCount, setImageCount] = useState(0);
  const [label, setLabel] = useState("");
  const [job, setJob] = useState<LoraJob | null>(null);
  const [activeLora, setActiveLora] = useState(initialActiveLora);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isPremium = plan === "premium" || plan === "enterprise";

  // Eğitim durumunu poll et
  useEffect(() => {
    if (!job || job.status === "ready" || job.status === "failed") return;
    pollRef.current = setInterval(async () => {
      const res = await fetch(`/api/lora/status?jobId=${job.id}`);
      const data = await res.json();
      if (data.ok) setJob(data.job);
    }, 2000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [job]);

  async function startTraining() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/lora/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchantId, label, imageCount }),
      });
      const data = await res.json();
      if (data.ok) setJob(data.job);
      else setError(data.error);
    } finally {
      setBusy(false);
    }
  }

  async function activate() {
    if (!job?.loraId) return;
    const res = await fetch("/api/lora/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: job.id }),
    });
    const data = await res.json();
    if (data.ok) setActiveLora(data.activeLoraId);
  }

  if (!isPremium) {
    return (
      <Card>
        <p className="text-muted">
          Brand Genetics (marka-özel LoRA) <span className="text-primary">Premium</span> özelliğidir.
          Yükseltmek için Billing'e gidin.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Katalog yükle + eğit */}
      <Card>
        <h2 className="font-display text-xl mb-2">Katalog ile Eğit</h2>
        <p className="text-sm text-muted mb-4">
          Markanın geçmiş ürün görsellerini yükle; Talaria bunlardan markana özel bir
          “tasarım genetiği” (LoRA) çıkarır. En az 5 görsel.
        </p>

        <label className="mb-3 block">
          <span className="text-xs uppercase text-muted">LoRA adı</span>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="örn: 2025 Koleksiyonu"
            className="mt-1 w-full rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label className="mb-4 block">
          <span className="text-xs uppercase text-muted">Katalog görselleri</span>
          <input
            type="file" accept="image/*" multiple
            onChange={(e) => setImageCount(e.target.files?.length ?? 0)}
            className="mt-1 block w-full text-sm text-muted file:mr-3 file:rounded-button file:border-0 file:bg-primary file:px-3 file:py-2 file:text-on-primary"
          />
          <span className="mt-1 block text-xs text-muted">{imageCount} görsel seçildi (MVP: yalnızca sayılır, yükleme simüle edilir)</span>
        </label>

        {error && <p role="alert" className="mb-3 text-sm text-primary">{error}</p>}

        <Button
          variant="primary"
          disabled={busy || imageCount < 5 || (!!job && job.status !== "ready" && job.status !== "failed")}
          onClick={startTraining}
        >
          {job && job.status !== "ready" && job.status !== "failed" ? "Eğitim sürüyor…" : "Eğitimi Başlat"}
        </Button>
      </Card>

      {/* Durum + aktivasyon */}
      <Card elevated>
        <h2 className="font-display text-xl mb-2">Eğitim Durumu</h2>
        {!job && (
          <p className="text-sm text-muted">
            Aktif LoRA: {activeLora ? <span className="text-gold">{activeLora}</span> : "yok (baz Flux.1 Dev)"}
          </p>
        )}
        {job && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">{job.label}</span>
              <StatusBadge status={job.status} />
            </div>
            <div className="h-2 w-full overflow-hidden rounded-pill bg-surface-2">
              <div className="h-full rounded-pill bg-accent transition-all" style={{ width: `${job.progress}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted">{job.imageCount} görsel · {job.progress}%</p>

            {job.status === "ready" && (
              <div className="mt-4">
                <p className="mb-2 text-sm text-gold">✦ LoRA hazır: {job.loraId}</p>
                {activeLora === job.loraId ? (
                  <p className="text-sm text-primary">Bu LoRA aktif — render'lar artık markanızın genetiğini kullanıyor.</p>
                ) : (
                  <Button variant="primary" onClick={activate}>Aktif Et</Button>
                )}
              </div>
            )}
          </div>
        )}
        <p className="mt-4 text-xs text-muted">
          Veri izolasyonu: katalogunuz yalnızca sizin LoRA'nız için kullanılır; çapraz-marka paylaşımı yoktur.
        </p>
      </Card>
    </div>
  );
}
