import type { Found } from "../../api/knowledge";
import { KIND_NAMES } from "../../words/knowledgeWords";

export default function FoundList({ found }: { found: Found[] | null }) {
  if (found && found.length === 0) return <p className="empty-note" role="status">ما لقيت شي يطابق سؤالك.</p>;
  return (
    <ol className="found-list">
      {(found || []).map((piece) => (
        <li key={piece.chunkId}>
          <strong dir="auto">{piece.title}</strong> <small>{KIND_NAMES[piece.kind] || piece.kind}</small>
          <p dir="auto">{piece.text}</p>
        </li>
      ))}
    </ol>
  );
}
