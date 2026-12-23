import { useState } from "react";

type EditMessageProps = { text: string; onSend: (text: string) => void; onCancel: () => void };

export default function EditMessage({ text, onSend, onCancel }: EditMessageProps) {
  const [draft, setDraft] = useState(text);
  return (
    <form className="user-turn edit-message" onSubmit={(event) => { event.preventDefault(); onSend(draft); }}
      onKeyDown={(event) => event.key === "Escape" && onCancel()}>
      <textarea aria-label="عدّل رسالتك" dir="auto" rows={2} autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} />
      <div className="edit-actions">
        <button type="submit" className="action-button primary" disabled={!draft.trim()}>أرسل المعدّلة</button>
        <button type="button" className="action-button" onClick={onCancel}>خلها</button>
      </div>
      <small>تنرسل كرسالة جديدة، والقديمة تبقى في المحادثة.</small>
    </form>
  );
}
