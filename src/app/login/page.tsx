"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@talaria.studio");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.ok) {
        router.push("/app");
        router.refresh();
      } else {
        setError(data.error);
      }
    } catch {
      setError("Bağlantı hatası.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card elevated className="w-full max-w-sm p-6">
        <Link href="/" className="font-display text-3xl text-gold">Talaria</Link>
        <p className="mt-1 mb-6 text-sm text-muted">Merchant Console — giriş yap</p>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="block">
            <span className="text-xs uppercase text-muted">E-posta</span>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-button bg-surface-2 border border-border p-2.5 text-text focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase text-muted">Şifre</span>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-button bg-surface-2 border border-border p-2.5 text-text focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          {error && <p role="alert" className="text-sm text-primary">{error}</p>}
          <Button type="submit" variant="primary" loading={busy} className="mt-2 w-full">Giriş Yap</Button>
        </form>

        <p className="mt-4 text-xs text-muted">
          Demo: <span className="text-gold">demo@talaria.studio</span> / <span className="text-gold">demo1234</span>
        </p>
      </Card>
    </main>
  );
}
