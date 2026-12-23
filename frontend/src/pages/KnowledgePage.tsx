import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppShell from "../components/shell/AppShell";
import CollectionsPanel from "../components/knowledge/CollectionsPanel";
import CollectionFiles from "../components/knowledge/CollectionFiles";
import KnowledgeSearch from "../components/knowledge/KnowledgeSearch";
import LoadState from "../components/knowledge/LoadState";
import { listCollections } from "../api/knowledge";
import { useUploads } from "../hooks/useUploads";
import "../styles/knowledge.css";
import "../styles/knowledge-files.css";
import "../styles/collection-form.css";
import "../styles/upload-list.css";
import "../styles/load-state.css";
import "../styles/page-frame.css";

function KnowledgeCollections() {
  const { data: collections, error, refetch } = useQuery({ queryKey: ["collections"], queryFn: listCollections });
  const { uploads, send } = useUploads();
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  if (!collections) return <LoadState problem={error} onRetry={refetch} />;
  const chosen = collections.find((collection) => collection.id === chosenId) || collections[0];
  return (
    <div className="knowledge-layout" data-empty={!chosen}>
      <CollectionsPanel collections={collections} chosenId={chosen?.id ?? null} onChoose={setChosenId} />
      {chosen && <CollectionFiles key={chosen.id} collection={chosen} setStatus={setStatus} onDeleted={() => setChosenId(null)}
        uploads={uploads.filter((upload) => upload.collectionId === chosen.id)} onFiles={(files) => send(chosen.id, files)} />}
      <p className="knowledge-status" role="status">{status}</p>
    </div>
  );
}

export default function KnowledgePage() {
  return (
    <AppShell title="المعرفة">
      <div className="page-frame knowledge-body">
        <header className="page-header"><div><h1>المعرفة</h1><p>ارفع ملفاتك في مجموعات، والموديل يبحث فيها ويذكر مصدره لما تسأله في المحادثة.</p></div></header>
        <KnowledgeCollections />
        <KnowledgeSearch />
      </div>
    </AppShell>
  );
}
