import type { useChatFiles } from "../../hooks/useChatFiles";

export default function FileChips({ files }: { files: ReturnType<typeof useChatFiles> }) {
  if (files.added.length === 0 && !files.trouble) return null;
  return (
    <div className="file-chips">
      {files.added.map((file) => (
        <span key={file.id} className="file-chip">{file.name}</span>
      ))}
      {files.trouble && <span className="file-chip bad" role="status">{files.trouble}</span>}
    </div>
  );
}
