import type { KnowledgeFile } from "../../api/knowledge";
import { sizeText, STATUS_NAMES } from "../../words/knowledgeWords";

export default function FileRow({ file, onRemove }: { file: KnowledgeFile; onRemove: () => void }) {
  return (
    <li className="file-row">
      <bdi className="file-name">{file.name}</bdi>
      <small>{sizeText(file.size)}</small>
      <span className="file-status" data-status={file.status}>{STATUS_NAMES[file.status]}</span>
      <button type="button" className="quiet-button file-remove" aria-label={`احذف ${file.name}`} onClick={onRemove}>احذف</button>
      {file.reason && <p className="quiet-text file-reason">{file.reason}</p>}
    </li>
  );
}
