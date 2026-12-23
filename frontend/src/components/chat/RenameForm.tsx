import { useState, type FormEvent } from "react";
import Icon from "../shell/Icon";
import { useRenameChat } from "../../hooks/useChatChanges";
import { onEscape } from "../../helpers/onEscape";
import { TITLE_MAX_LENGTH } from "../../words/chatListWords";

type RenameFormProps = { id: number; title: string; onDone: () => void };

export default function RenameForm({ id, title, onDone }: RenameFormProps) {
  const [name, setName] = useState(title);
  const rename = useRenameChat(id, onDone);
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim() === title) onDone();
    else if (name.trim()) rename.mutate(name.trim());
  };
  return (
    <form className="chat-rename-form" onSubmit={save} onKeyDown={onEscape(onDone)}>
      <input dir="auto" aria-label="اسم المحادثة" value={name} maxLength={TITLE_MAX_LENGTH} autoFocus autoComplete="off"
        onFocus={(event) => event.target.select()} onChange={(event) => setName(event.target.value)} />
      <button type="submit" className="chat-rename-save" aria-label="احفظ الاسم" title="احفظ" disabled={!name.trim() || rename.isPending}><Icon name="check" /></button>
      <button type="button" className="chat-rename-cancel" aria-label="خل الاسم القديم" title="خل القديم" onClick={onDone}><Icon name="close" /></button>
      {rename.error && <p className="chat-change-error" role="alert">{rename.error.message}</p>}
    </form>
  );
}
