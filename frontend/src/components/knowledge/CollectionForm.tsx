import type { FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { addCollection, type Collection } from "../../api/knowledge";

type CollectionFormProps = { onAdded: (collection: Collection) => void; setStatus: (text: string) => void };

export default function CollectionForm({ onAdded, setStatus }: CollectionFormProps) {
  const queryClient = useQueryClient();
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    addCollection(String(new FormData(form).get("name"))).then((collection) => {
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      onAdded(collection);
    }, (problem: Error) => setStatus(problem.message));
  };
  return (
    <form className="collection-form" onSubmit={save}>
      <input name="name" required maxLength={60} placeholder="اسم مجموعة جديدة" aria-label="اسم مجموعة جديدة" />
      <button className="quiet-button" type="submit">أضف</button>
    </form>
  );
}
