import DeleteCollection from "./DeleteCollection";
import FileDrop from "./FileDrop";
import FileList from "./FileList";
import UploadList from "./UploadList";
import type { Collection } from "../../api/knowledge";
import type { Upload } from "../../hooks/useUploads";

type CollectionFilesProps = {
  collection: Collection;
  uploads: Upload[];
  onFiles: (files: File[]) => void;
  setStatus: (text: string) => void;
  onDeleted: () => void;
};

export default function CollectionFiles({ collection, uploads, onFiles, setStatus, onDeleted }: CollectionFilesProps) {
  return (
    <section className="panel collection-files" aria-labelledby="files-title">
      <div className="files-title">
        <h2 id="files-title" dir="auto">{collection.name}</h2>
        <DeleteCollection collection={collection} setStatus={setStatus} onDeleted={onDeleted} />
      </div>
      <FileDrop onFiles={onFiles} />
      <UploadList uploads={uploads} />
      <FileList collectionId={collection.id} setStatus={setStatus} />
    </section>
  );
}
