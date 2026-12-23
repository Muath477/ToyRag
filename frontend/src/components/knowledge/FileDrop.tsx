import { useState, type ChangeEvent, type DragEvent } from "react";
import { FILE_TYPES } from "../../words/knowledgeWords";

function useDropBox(onFiles: (files: File[]) => void) {
  const [over, setOver] = useState(false);
  const onDragOver = (event: DragEvent) => {
    event.preventDefault();
    setOver(true);
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    onFiles([...event.dataTransfer.files]);
  };
  return { over, handlers: { onDragOver, onDrop, onDragLeave: () => setOver(false) } };
}

export default function FileDrop({ onFiles }: { onFiles: (files: File[]) => void }) {
  const { over, handlers } = useDropBox(onFiles);
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    onFiles([...(event.target.files || [])]);
    event.target.value = "";
  };
  return (
    <label className="file-drop" data-over={over} {...handlers}>
      <input type="file" multiple accept={FILE_TYPES} onChange={choose} />
      <strong>اسحب ملفاتك هنا أو اضغط واختر</strong>
      <span>PDF أو Word (docx) أو نص أو Markdown أو كود، لحد 10 ميقا للملف.</span>
    </label>
  );
}
