import { useRef, useState } from "react";
import { uploadChatFile, type KnowledgeFile } from "../api/knowledge";

export function useChatFiles() {
  const picker = useRef<HTMLInputElement>(null);
  const [added, setAdded] = useState<KnowledgeFile[]>([]);
  const [trouble, setTrouble] = useState("");
  const [sending, setSending] = useState(false);
  const take = async (file: File) => {
    setSending(true);
    setTrouble("");
    try {
      const saved = await uploadChatFile(file);
      setAdded((before) => [...before, saved]);
    } catch {
      setTrouble(`ما قدرت أرفع ${file.name}`);
    }
    setSending(false);
  };
  return { picker, added, trouble, sending, take, open: () => picker.current?.click() };
}
