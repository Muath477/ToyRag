import { useQueryClient } from "@tanstack/react-query";
import { deleteCollection, type Collection } from "../../api/knowledge";
import { useSwapBack } from "../../hooks/useSwapBack";
import { deleteQuestion } from "../../words/knowledgeWords";

type DeleteCollectionProps = { collection: Collection; onDeleted: () => void; setStatus: (text: string) => void };

export default function DeleteCollection({ collection, onDeleted, setStatus }: DeleteCollectionProps) {
  const queryClient = useQueryClient();
  const question = useSwapBack();
  const remove = () => {
    question.setOpen(false);
    return deleteCollection(collection.id).then(() => {
      setStatus(`حذفت مجموعة ${collection.name}.`);
      onDeleted();
    }, (problem: Error) => setStatus(`ما انحذفت المجموعة: ${problem.message}`))
      .finally(() => queryClient.invalidateQueries({ queryKey: ["collections"] }));
  };
  if (!question.open) return <button ref={question.opener} type="button" className="quiet-button danger-button" onClick={() => question.setOpen(true)}>احذف المجموعة</button>;
  return (
    <div className="delete-question" role="group" aria-label="تأكيد الحذف">
      <p role="status">{deleteQuestion(collection.fileCount)}</p>
      <button type="button" className="quiet-button danger-button" onClick={remove}>إي، احذفها</button>
      <button type="button" className="quiet-button" autoFocus onClick={question.goBack}>لا، خلها</button>
    </div>
  );
}
