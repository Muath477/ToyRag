import type { Collection } from "../../api/knowledge";
import { useNewCollection } from "../../hooks/useNewCollection";

export default function CollectionForm({ onAdded }: { onAdded: (collection: Collection) => void }) {
  const { problem, saving, save } = useNewCollection(onAdded);
  return (
    <form className="collection-form" onSubmit={save}>
      <input name="name" required maxLength={60} dir="auto" placeholder="اسم مجموعة جديدة" aria-label="اسم مجموعة جديدة" />
      <button className="quiet-button" type="submit" disabled={saving}>أضف</button>
      <p className="form-problem" role="alert">{problem}</p>
    </form>
  );
}
