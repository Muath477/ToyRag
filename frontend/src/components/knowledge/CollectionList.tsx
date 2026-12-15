import type { Collection } from "../../api/knowledge";

type CollectionListProps = { collections: Collection[]; chosenId: number | null; onChoose: (id: number) => void };

export default function CollectionList({ collections, chosenId, onChoose }: CollectionListProps) {
  if (collections.length === 0) return <p className="quiet-text">ما عندك مجموعات للحين. سوّ وحدة وارفع فيها ملفاتك.</p>;
  return (
    <ul className="collection-list">
      {collections.map((collection) => (
        <li key={collection.id}>
          <button type="button" className="collection-button" aria-pressed={collection.id === chosenId} onClick={() => onChoose(collection.id)}>
            <span>{collection.name}</span>
            <small>{collection.fileCount} ملف</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
