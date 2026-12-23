import type { Upload } from "../../hooks/useUploads";
import { UPLOAD_NAMES } from "../../words/knowledgeWords";

function UploadRow({ upload }: { upload: Upload }) {
  return (
    <li className="upload-row" data-state={upload.state}>
      <bdi className="file-name">{upload.file.name}</bdi>
      <span className="upload-state">{UPLOAD_NAMES[upload.state]}</span>
      {upload.reason && <p className="upload-reason">{upload.reason}</p>}
    </li>
  );
}

export default function UploadList({ uploads }: { uploads: Upload[] }) {
  if (uploads.length === 0) return null;
  const finished = uploads.filter((upload) => upload.state === "done" || upload.state === "failed");
  const saved = uploads.filter((upload) => upload.state === "done").length;
  const isOver = finished.length === uploads.length;
  const shown = isOver ? finished.filter((upload) => upload.state === "failed") : uploads;
  return (
    <div className="upload-box">
      <p role="status">{isOver ? `ارتفع ${saved} من ${uploads.length}.` : `أرفع ملفاتك: خلصت ${finished.length} من ${uploads.length}.`}</p>
      {!isOver && <progress aria-label="رفع الملفات" value={finished.length} max={uploads.length} />}
      <ul className="file-list">{shown.map((upload) => <UploadRow key={upload.id} upload={upload} />)}</ul>
    </div>
  );
}
