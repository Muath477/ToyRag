import CollectionForm from "./CollectionForm";
import CollectionList from "./CollectionList";
import type { Collection } from "../../api/knowledge";

type CollectionsPanelProps = { collections: Collection[]; chosenId: number | null; onChoose: (id: number) => void };

export default function CollectionsPanel({ collections, chosenId, onChoose }: CollectionsPanelProps) {
  return (
    <section className="panel collections-panel" aria-labelledby="collections-title">
      <h2 id="collections-title">مجموعاتك</h2>
      <CollectionList collections={collections} chosenId={chosenId} onChoose={onChoose} />
      <CollectionForm onAdded={(collection) => onChoose(collection.id)} />
    </section>
  );
}
