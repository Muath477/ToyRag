import type { ChatFiles } from "../../hooks/useChatFiles";

export default function FileChips({ files }: { files: ChatFiles }) {
  if (files.added.length === 0 && !files.trouble && !files.sending) return null;
  return (
    <div className="file-chips">
      {files.added.map((file) => (
        <button key={file.id} type="button" className="file-chip" aria-label={`شيل ${file.name}`} title={file.name} onClick={() => files.remove(file.id)}>
          <bdi>{file.name}</bdi> ×
        </button>
      ))}
      {files.sending && <span className="file-chip" role="status">أرفع <bdi>{files.sending}</bdi>...</span>}
      {files.trouble && <span className="file-chip bad" role="alert">{files.trouble}</span>}
    </div>
  );
}
