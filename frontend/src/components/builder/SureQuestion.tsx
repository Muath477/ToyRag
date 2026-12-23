import { useState } from "react";

type SureQuestionProps = { question: string; onYes: () => Promise<unknown>; onNo: () => void };

export default function SureQuestion({ question, onYes, onNo }: SureQuestionProps) {
  const [busy, setBusy] = useState(false);
  const remove = () => {
    setBusy(true);
    onYes().finally(onNo);
  };
  return (
    <div className="sure-question" role="group" aria-label={question}>
      <p>{question}</p>
      <button type="button" className="remove-button" disabled={busy} onClick={remove}>احذفه</button>
      <button type="button" className="small-button" disabled={busy} onClick={onNo} autoFocus>خله</button>
    </div>
  );
}
