import { useState } from "react";
import CardMessages from "./CardMessages";
import type { CardData } from "../../chat/chatTypes";

export default function ActionCard({ card }: { card: CardData }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const control = {
    lock: (text: string) => { setBusy(true); setNote(text); },
    close: (text: string) => { setBusy(false); setNote(text); },
  };
  return (
    <div className="action-card" aria-busy={busy || undefined}>
      {card.lines.map((line, index) => <p key={index} className={line.className} dir="auto">{line.text}</p>)}
      {card.messages && <CardMessages messages={card.messages} />}
      <div className="action-row">
        {note ? <p className="action-note" role="status" dir="auto">{note}</p> : card.actions.map((action) => (
          <button key={action.label} type="button" className={action.primary ? "action-button primary" : "action-button"} onClick={() => action.run(control)}>{action.label}</button>
        ))}
      </div>
    </div>
  );
}
