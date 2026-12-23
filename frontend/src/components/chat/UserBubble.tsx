import EditMessage from "./EditMessage";
import Icon from "../shell/Icon";
import { useSwapBack } from "../../hooks/useSwapBack";
import type { UserItem } from "../../chat/chatTypes";

const COMMAND_WORD = /([@/#][\w:.-]+)/;

export type SendEdited = (asked: UserItem, text: string) => Promise<boolean>;
type UserBubbleProps = { asked: UserItem; canEdit: boolean; onEdit: SendEdited };

function CommandText({ text }: { text: string }) {
  const parts = text.split(COMMAND_WORD).filter(Boolean);
  return parts.map((part, index) =>
    COMMAND_WORD.test(part) ? <bdi key={index} className="command-word">{part}</bdi> : part,
  );
}

export default function UserBubble({ asked, canEdit, onEdit }: UserBubbleProps) {
  const editor = useSwapBack();
  const send = async (text: string) => {
    if (!(await onEdit(asked, text))) return;
    editor.setOpen(false);
    document.getElementById("message-input")?.focus();
  };
  if (editor.open && canEdit) return <EditMessage text={asked.text} onSend={send} onCancel={editor.goBack} />;
  return (
    <div className="user-turn">
      <div className="bubble user" dir="auto"><CommandText text={asked.text} /></div>
      {asked.files?.map((file) => <span key={file.id} className="file-chip"><Icon name="file" /><bdi>{file.name}</bdi></span>)}
      {canEdit && <button ref={editor.opener} type="button" className="action-button edit-button" onClick={() => editor.setOpen(true)}>عدّل</button>}
    </div>
  );
}
