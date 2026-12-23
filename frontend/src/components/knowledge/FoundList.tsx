import type { Found } from "../../api/knowledge";
import { KIND_NAMES } from "../../words/knowledgeWords";

export default function FoundList({ found }: { found: Found[] | null }) {
  if (found && found.length === 0) return <p className="quiet-text" role="status">ما لقيت شي يطابق سؤالك. جرّب كلمات من الملف نفسه.</p>;
  return (
    <ol className="found-list">
      {(found || []).map((piece) => (
        <li key={piece.chunkId}>
          <strong><bdi>{piece.title}</bdi></strong> <small>{KIND_NAMES[piece.kind] || piece.kind}</small>
          <p dir="auto">{piece.text}</p>
        </li>
      ))}
    </ol>
  );
}
