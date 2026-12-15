import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppShell from "../components/shell/AppShell";
import CollectionsPanel from "../components/knowledge/CollectionsPanel";
import CollectionFiles from "../components/knowledge/CollectionFiles";
import KnowledgeSearch from "../components/knowledge/KnowledgeSearch";
import { listCollections } from "../api/knowledge";
import "../styles/knowledge.css";
import "../styles/knowledge-files.css";

export default function KnowledgePage() {
  const { data: collections = [] } = useQuery({ queryKey: ["collections"], queryFn: listCollections });
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const chosen = collections.find((collection) => collection.id === chosenId) || collections[0];
  return (
    <AppShell title="المعرفة">
      <div className="page-body">
        <header className="page-header"><div><h1>المعرفة</h1><p>ارفع ملفاتك في مجموعات، والموديل يبحث فيها ويذكر مصدره لما تسأله في المحادثة.</p></div></header>
        <div className="knowledge-layout">
          <CollectionsPanel collections={collections} chosenId={chosen?.id ?? null} onChoose={setChosenId} setStatus={setStatus} />
          {chosen && <CollectionFiles collection={chosen} setStatus={setStatus} onDeleted={() => setChosenId(null)} />}
        </div>
        <p className="knowledge-status" role="status">{status}</p>
        <KnowledgeSearch />
      </div>
    </AppShell>
  );
}
