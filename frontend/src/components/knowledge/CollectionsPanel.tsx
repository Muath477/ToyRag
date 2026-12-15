import CollectionForm from "./CollectionForm";
import CollectionList from "./CollectionList";
import type { Collection } from "../../api/knowledge";

type CollectionsPanelProps = { collections: Collection[]; chosenId: number | null; onChoose: (id: number) => void; setStatus: (text: string) => void };

export default function CollectionsPanel({ collections, chosenId, onChoose, setStatus }: CollectionsPanelProps) {
  return (
    <aside className="panel collections-panel" aria-label="المجموعات">
      <CollectionList collections={collections} chosenId={chosenId} onChoose={onChoose} />
      <CollectionForm onAdded={(collection) => onChoose(collection.id)} setStatus={setStatus} />
    </aside>
  );
}
