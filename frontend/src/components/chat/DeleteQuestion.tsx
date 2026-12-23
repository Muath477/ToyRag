import { onEscape } from "../../helpers/onEscape";
import { useDeleteChat } from "../../hooks/useChatChanges";

type DeleteQuestionProps = { id: number; title: string; onNo: () => void };

export default function DeleteQuestion({ id, title, onNo }: DeleteQuestionProps) {
  const remove = useDeleteChat(id);
  return (
    <div className="chat-delete-confirm" role="group" aria-labelledby={`delete-chat-${id}`} onKeyDown={onEscape(onNo)}>
      <p id={`delete-chat-${id}`} className="chat-delete-question">تحذف محادثة «<bdi>{title}</bdi>»؟ ما تقدر ترجعها.</p>
      <button type="button" className="chat-delete-yes" disabled={remove.isPending} onClick={() => remove.mutate()}>احذف المحادثة</button>
      <button type="button" className="chat-delete-no" onClick={onNo} autoFocus>خلها</button>
      {remove.error && <p className="chat-change-error" role="alert">{remove.error.message}</p>}
    </div>
  );
}
