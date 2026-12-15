import { useState, type DragEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { uploadFile } from "../../api/knowledge";
import { FILE_TYPES, uploadedText } from "../../words/knowledgeWords";

type FileDropProps = { collectionId: number; setStatus: (text: string) => void };

async function uploadAll(collectionId: number, files: File[]) {
  const names: string[] = [];
  const problems: string[] = [];
  for (const file of files) {
    await uploadFile(collectionId, file).then(() => names.push(file.name), (problem: Error) => problems.push(`${file.name}: ${problem.message}`));
  }
  return uploadedText(names, problems);
}

export default function FileDrop({ collectionId, setStatus }: FileDropProps) {
  const queryClient = useQueryClient();
  const [over, setOver] = useState(false);
  const send = async (files: File[]) => {
    setStatus("أرفع الملفات...");
    setStatus(await uploadAll(collectionId, files));
    queryClient.invalidateQueries({ queryKey: ["files", collectionId] });
    queryClient.invalidateQueries({ queryKey: ["collections"] });
  };
  const drop = (event: DragEvent) => { event.preventDefault(); setOver(false); send([...event.dataTransfer.files]); };
  return (
    <label className="file-drop" data-over={over} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <input type="file" multiple accept={FILE_TYPES} onChange={(event) => send([...(event.target.files || [])])} />
      <strong>اسحب ملفاتك هنا أو اضغط عشان تختار</strong>
      <span>نص، Markdown، أو كود، لحد 10 ميقا للملف.</span>
    </label>
  );
}
