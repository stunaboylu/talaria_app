import { Sidebar } from "@/components/console/Sidebar";
import { requireSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic"; // session cookie okunur

/** Merchant Console kabuğu — auth guard + sidebar + içerik (product-spec.md A). */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const session = requireSession(); // oturum yoksa /login'e yönlendirir
  return (
    <div className="min-h-screen bg-background md:flex">
      <Sidebar userName={session.name} role={session.role} />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
