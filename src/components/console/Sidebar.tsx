"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<string, string> = { owner: "Sahip", admin: "Yönetici", member: "Üye" };

const NAV: { href: string; label: string; icon: string; badge?: string; adminOnly?: boolean }[] = [
  { href: "/app", label: "Dashboard", icon: "◆" },
  { href: "/app/feed", label: "Design Feed", icon: "✉" },
  { href: "/app/analytics", label: "Analytics", icon: "◔" },
  { href: "/app/studio", label: "Studio Ayarları", icon: "⚙" },
  { href: "/app/genetics", label: "Brand Genetics", icon: "✦", badge: "Premium" },
  { href: "/app/guidelines", label: "Brand Guidelines", icon: "📖", adminOnly: true },
  { href: "/app/embed", label: "Embed & API", icon: "</>" },
  { href: "/app/team", label: "Team & Roles", icon: "👥", adminOnly: true },
  { href: "/app/billing", label: "Billing", icon: "▤" },
  { href: "/app/onboarding", label: "Onboarding", icon: "◐" },
];

export function Sidebar({ userName, role }: { userName: string; role: string }) {
  const path = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface md:h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="p-4">
        <Link href="/" className="font-display text-2xl text-gold tracking-wide">
          Talaria
        </Link>
        <p className="text-xs text-muted">Merchant Console</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:overflow-visible">
        {NAV.filter((item) => !item.adminOnly || role !== "member").map((item) => {
          const active = path === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap rounded-button px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-surface-2 text-primary"
                  : "text-muted hover:bg-surface-2 hover:text-text",
              )}
            >
              <span aria-hidden className="w-5 text-center">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto rounded-pill border border-primary/50 px-2 text-[10px] text-primary">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Kullanıcı + çıkış */}
      <div className="mt-auto hidden border-t border-border p-4 md:block">
        <p className="text-sm text-text">{userName}</p>
        <p className="text-xs text-muted">{ROLE_LABEL[role] ?? role}</p>
        <button
          onClick={logout}
          className="mt-3 w-full rounded-button border border-border px-3 py-2 text-sm text-muted transition-colors hover:border-primary/50 hover:text-text"
        >
          Çıkış Yap
        </button>
      </div>
    </aside>
  );
}
