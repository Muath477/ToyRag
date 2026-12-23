import { useQuery } from "@tanstack/react-query";
import FileRow from "./FileRow";
import LoadState from "./LoadState";
import { listFiles } from "../../api/knowledge";
import { useFileRemoval } from "../../hooks/useFileRemoval";
import { INDEXING_NOTE, stillIndexing } from "../../words/knowledgeWords";

type FileListProps = { collectionId: number; setStatus: (text: string) => void };

export default function FileList({ collectionId, setStatus }: FileListProps) {
  const { data: files, error, refetch } = useQuery({
    queryKey: ["files", collectionId], queryFn: () => listFiles(collectionId),
    refetchInterval: (query) => (stillIndexing(query.state.data) ? 3000 : false),
  });
  const remove = useFileRemoval(collectionId, setStatus);
  if (!files) return <LoadState problem={error} onRetry={refetch} />;
  if (files.length === 0) return <p className="empty-note">المجموعة فاضية. ارفع أول ملف.</p>;
  return (
    <>
      {stillIndexing(files) && <p className="quiet-text indexing-note">{INDEXING_NOTE}</p>}
      <ul className="file-list">{files.map((file) => <FileRow key={file.id} file={file} onRemove={() => remove(file)} />)}</ul>
    </>
  );
}
