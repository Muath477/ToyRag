import { useState } from "react";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("نسخ");
  const copy = async () => {
    setLabel((await copyText(text)) ? "انتسخ" : "ما قدرت أنسخ");
    setTimeout(() => setLabel("نسخ"), 1500);
  };
  return <button type="button" className="action-button copy-button" onClick={copy}>{label}</button>;
}
