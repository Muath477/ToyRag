import { useRef, useState } from "react";
import { useTabMemory } from "./useTabMemory";
import { uploadChatFile, type KnowledgeFile } from "../api/knowledge";

export function useChatFiles() {
  const picker = useRef<HTMLInputElement>(null);
  const [added, setAdded] = useTabMemory<KnowledgeFile[]>("toyrag-draft-files", []);
  const [trouble, setTrouble] = useState("");
  const [sending, setSending] = useState("");
  const remove = (id: number) => setAdded((before) => before.filter((file) => file.id !== id));
  const take = async (file: File) => {
    setSending(file.name);
    setTrouble("");
    try {
      const saved = await uploadChatFile(file);
      setAdded((before) => [...before.filter((old) => old.id !== saved.id), saved]);
    } catch (problem) {
      setTrouble(`ما انرفع ${file.name}: ${(problem as Error).message}`);
    }
    setSending("");
  };
  const open = () => picker.current?.click();
  return { picker, added, setAdded, trouble, setTrouble, sending, take, remove, open };
}

export type ChatFiles = ReturnType<typeof useChatFiles>;
