import type { KnowledgeFile } from "../../api/knowledge";
import { sizeText, STATUS_NAMES } from "../../words/knowledgeWords";

export default function FileRow({ file, onRemove }: { file: KnowledgeFile; onRemove: () => void }) {
  return (
    <li className="file-row">
      <span dir="auto" className="file-name">{file.name}</span>
      <small>{sizeText(file.size)}</small>
      <span className="file-status" data-status={file.status}>{STATUS_NAMES[file.status]}</span>
      <button type="button" className="quiet-button" aria-label={`احذف ${file.name}`} onClick={onRemove}>احذف</button>
    </li>
  );
}
