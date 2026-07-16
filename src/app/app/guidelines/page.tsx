import { PageHeader } from "@/components/console/widgets";
import { GuidelinesManager } from "@/components/console/GuidelinesManager";
import { getGuidelines } from "@/lib/server/store";
import { requireRole } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default function GuidelinesPage() {
  const session = requireRole("admin"); // member erişemez
  const g = getGuidelines(session.mid);
  const embedded = (g?.embeddings.length ?? 0) > 0 && g?.embeddings.length === g?.chunks.length;
  return (
    <>
      <PageHeader
        title="Brand Guidelines"
        subtitle="Markanın yazılı tasarım kurallarını yükle (PDF/metin); RAG ile her tasarıma uygulanır."
      />
      <GuidelinesManager
        initialText={g?.text ?? ""}
        initialChunks={g?.chunks.length ?? 0}
        initialEmbedded={embedded}
      />
    </>
  );
}
