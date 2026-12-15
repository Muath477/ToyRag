import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("نسخ");
  const copy = async () => {
    const copied = await navigator.clipboard.writeText(text).then(() => true, () => false);
    setLabel(copied ? "انتسخ" : "ما قدرت أنسخ");
    setTimeout(() => setLabel("نسخ"), 1500);
  };
  return <button type="button" className="action-button" onClick={copy}>{label}</button>;
}
