"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StepProgress } from "@/components/studio/StepProgress";

const STEPS = ["Marka", "Seçenek Setleri", "Embed", "Test"];

export function OnboardingFlow({ merchantId }: { merchantId: string }) {
  const [step, setStep] = useState(0);
  const [brand, setBrand] = useState("");

  return (
    <Card elevated className="p-6">
      <div className="mb-6 flex justify-center">
        <StepProgress steps={STEPS} current={step} />
      </div>

      {step === 0 && (
        <div>
          <h2 className="font-display text-2xl mb-1">Markanı tanıt</h2>
          <p className="text-muted mb-4">Widget'ta görünecek marka adın.</p>
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Örn: Atölye Altın"
            className="w-full rounded-button bg-surface-2 border border-border p-3 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      )}

      {step === 1 && (
        <div>
          <h2 className="font-display text-2xl mb-1">Seçenek setleri</h2>
          <p className="text-muted mb-4">
            Son tüketicinin göreceği metal / stil / taş seçenekleri. Varsayılan set hazır;
            dilersen “Studio Ayarları”ndan özelleştirirsin.
          </p>
          <ul className="grid gap-2 text-sm">
            {["Metal: Sarı/Beyaz/Rose Altın, Platin", "Stil: Solitaire, Vintage, Minimal, Statement", "Taş: Pırlanta, Zümrüt, Safir, Yakut"].map((x) => (
              <li key={x} className="rounded-button border border-border bg-surface-2 p-3">✓ {x}</li>
            ))}
          </ul>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2 className="font-display text-2xl mb-1">Siteye göm</h2>
          <p className="text-muted mb-4">Tek satır script — sitende sağ altta bir tasarım chatbox'ı belirir:</p>
          <pre className="overflow-x-auto rounded-button border border-border bg-surface-2 p-3 text-xs text-gold">
{`<script src="https://talaria.studio/embed.js"
        data-merchant="${merchantId}"
        data-position="right"
        data-label="Hayalindeki takıyı tasarla" async></script>`}
          </pre>
          <p className="mt-3 text-sm text-muted">
            Detaylı yönetim ve domain allowlist için <Link href="/app/embed" className="text-primary underline">Embed &amp; API</Link>.
          </p>
        </div>
      )}

      {step === 3 && (
        <div className="text-center">
          <h2 className="font-display text-2xl mb-1">Hazırsın 🎉</h2>
          <p className="text-muted mb-4">Widget'ını canlı test et.</p>
          <Link href={`/embed/${merchantId}`} target="_blank">
            <Button variant="primary" size="lg">Widget'ı Aç</Button>
          </Link>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>Geri</Button>
        ) : <span />}
        {step < STEPS.length - 1 && (
          <Button variant="primary" disabled={step === 0 && !brand} onClick={() => setStep((s) => s + 1)}>
            Devam
          </Button>
        )}
      </div>
    </Card>
  );
}
