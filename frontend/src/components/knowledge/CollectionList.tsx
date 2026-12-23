import type { Collection } from "../../api/knowledge";
import { fileCountText } from "../../words/knowledgeWords";

type CollectionListProps = { collections: Collection[]; chosenId: number | null; onChoose: (id: number) => void };

export default function CollectionList({ collections, chosenId, onChoose }: CollectionListProps) {
  if (collections.length === 0) return <p className="empty-note">ما عندك مجموعات للحين. اكتب اسم أول مجموعة تحت، وبعدها ارفع ملفاتك فيها.</p>;
  return (
    <ul className="collection-list">
      {collections.map((collection) => (
        <li key={collection.id}>
          <button type="button" className="collection-button" aria-pressed={collection.id === chosenId} onClick={() => onChoose(collection.id)}>
            <span dir="auto">{collection.name}</span>
            <small>{fileCountText(collection.fileCount)}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
