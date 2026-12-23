import { useQueryClient } from "@tanstack/react-query";
import { deleteFile, type KnowledgeFile } from "../api/knowledge";

export function useFileRemoval(collectionId: number, setStatus: (text: string) => void) {
  const queryClient = useQueryClient();
  return async (file: KnowledgeFile) => {
    await deleteFile(file.id).then(
      () => setStatus(`حذفت ${file.name}.`),
      (problem: Error) => setStatus(`ما انحذف ${file.name}: ${problem.message}`),
    );
    queryClient.invalidateQueries({ queryKey: ["files", collectionId] });
    queryClient.invalidateQueries({ queryKey: ["collections"] });
  };
}
