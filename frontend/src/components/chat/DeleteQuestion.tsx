type DeleteQuestionProps = { title: string; onYes: () => void; onNo: () => void };

export default function DeleteQuestion({ title, onYes, onNo }: DeleteQuestionProps) {
  return (
    <li className="chat-delete-confirm">
      <p className="chat-delete-question">تحذف محادثة «{title}»؟ ما تقدر ترجعها.</p>
      <button type="button" className="chat-delete-yes" onClick={onYes}>احذف المحادثة</button>
      <button type="button" className="chat-delete-no" onClick={onNo} autoFocus>خلها</button>
    </li>
  );
}
