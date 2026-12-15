import { useQuery, useQueryClient } from "@tanstack/react-query";
import FileRow from "./FileRow";
import { deleteFile, listFiles } from "../../api/knowledge";
import { stillIndexing } from "../../words/knowledgeWords";

export default function FileList({ collectionId }: { collectionId: number }) {
  const queryClient = useQueryClient();
  const { data: files = [] } = useQuery({
    queryKey: ["files", collectionId], queryFn: () => listFiles(collectionId),
    refetchInterval: (query) => (stillIndexing(query.state.data) ? 3000 : false),
  });
  const remove = (id: number) => deleteFile(id).finally(() => queryClient.invalidateQueries({ queryKey: ["files", collectionId] }));
  if (files.length === 0) return <p className="quiet-text">المجموعة فاضية. ارفع أول ملف.</p>;
  return <ul className="file-list">{files.map((file) => <FileRow key={file.id} file={file} onRemove={() => remove(file.id)} />)}</ul>;
}
