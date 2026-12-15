import { useState } from "react";

export default function KeyDeleteButton({ onDelete }: { onDelete: () => void }) {
  const [sure, setSure] = useState(false);
  const click = () => {
    if (sure) onDelete();
    setSure(true);
  };
  return <button type="button" className="quiet-button danger-button" onClick={click}>{sure ? "متأكد؟ اضغط مرة ثانية" : "احذف المفتاح"}</button>;
}
