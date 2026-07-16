"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Role } from "@/lib/server/auth";

interface PublicUser { id: string; email: string; name: string; role: Role }

const ROLE_LABEL: Record<Role, string> = { owner: "Sahip", admin: "Yönetici", member: "Üye" };

export function TeamManager({
  initialUsers, currentUserId,
}: {
  initialUsers: PublicUser[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Davet formu
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("member");

  async function call(payload: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) { setUsers(data.users); return true; }
      setError(data.error);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    const ok = await call({ action: "invite", name, email, password, role });
    if (ok) { setName(""); setEmail(""); setPassword(""); setRole("member"); }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <p role="alert" className="rounded-button border border-primary/40 bg-surface-2 p-3 text-sm text-primary">{error}</p>}

      {/* Üye tablosu */}
      <Card>
        <h2 className="font-display text-xl mb-3">Ekip Üyeleri ({users.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-2 text-left font-normal">İsim</th>
                <th className="py-2 text-left font-normal">E-posta</th>
                <th className="py-2 text-left font-normal">Rol</th>
                <th className="py-2 text-right font-normal">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isOwner = u.role === "owner";
                const isSelf = u.id === currentUserId;
                const locked = isOwner || isSelf;
                return (
                  <tr key={u.id} className="border-b border-border/50">
                    <td className="py-2 text-text">{u.name}{isSelf && <span className="ml-2 text-xs text-muted">(siz)</span>}</td>
                    <td className="py-2 text-muted">{u.email}</td>
                    <td className="py-2">
                      {locked ? (
                        <span className="rounded-pill border border-border px-2 py-0.5 text-xs text-muted">{ROLE_LABEL[u.role]}</span>
                      ) : (
                        <select
                          value={u.role}
                          disabled={busy}
                          onChange={(e) => call({ action: "role", userId: u.id, role: e.target.value })}
                          className="rounded-button bg-surface-2 border border-border px-2 py-1 text-text focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="admin">Yönetici</option>
                          <option value="member">Üye</option>
                        </select>
                      )}
                    </td>
                    <td className="py-2 text-right">
                      {locked ? (
                        <span className="text-xs text-muted">—</span>
                      ) : (
                        <button
                          disabled={busy}
                          onClick={() => call({ action: "remove", userId: u.id })}
                          className="text-sm text-muted transition-colors hover:text-primary"
                        >
                          Kaldır
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">Sahip (owner) rolü değiştirilemez veya kaldırılamaz.</p>
      </Card>

      {/* Davet */}
      <Card>
        <h2 className="font-display text-xl mb-3">Üye Davet Et</h2>
        <form onSubmit={invite} className="grid gap-3 sm:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="İsim"
            className="rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" placeholder="E-posta"
            className="rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" placeholder="Geçici şifre (min 8)"
            className="rounded-button bg-surface-2 border border-border p-2.5 text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}
            className="rounded-button bg-surface-2 border border-border p-2.5 text-text focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="member">Üye</option>
            <option value="admin">Yönetici</option>
          </select>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" loading={busy}>Davet Et</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
