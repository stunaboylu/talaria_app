import { PageHeader } from "@/components/console/widgets";
import { TeamManager } from "@/components/console/TeamManager";
import { listUsers } from "@/lib/server/store";
import { requireRole } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default function TeamPage() {
  const session = requireRole("admin"); // member erişemez → /app'e yönlenir
  const users = listUsers(session.mid).map((u) => ({
    id: u.id, email: u.email, name: u.name, role: u.role,
  }));
  return (
    <>
      <PageHeader title="Team & Roles" subtitle="Ekip üyelerini yönet, rol ata, davet et." />
      <TeamManager initialUsers={users} currentUserId={session.uid} />
    </>
  );
}
