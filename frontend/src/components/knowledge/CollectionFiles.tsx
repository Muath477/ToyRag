import { useQueryClient } from "@tanstack/react-query";
import FileDrop from "./FileDrop";
import FileList from "./FileList";
import { deleteCollection, type Collection } from "../../api/knowledge";

type CollectionFilesProps = { collection: Collection; setStatus: (text: string) => void; onDeleted: () => void };

export default function CollectionFiles({ collection, setStatus, onDeleted }: CollectionFilesProps) {
  const queryClient = useQueryClient();
  const remove = () => deleteCollection(collection.id).then(() => {
    queryClient.invalidateQueries({ queryKey: ["collections"] });
    onDeleted();
  });
  return (
    <section className="panel collection-files" aria-labelledby="files-title">
      <div className="panel-title">
        <h2 id="files-title">{collection.name}</h2>
        <button type="button" className="quiet-button danger-button" onClick={remove}>احذف المجموعة</button>
      </div>
      <FileDrop collectionId={collection.id} setStatus={setStatus} />
      <FileList collectionId={collection.id} />
    </section>
  );
}
