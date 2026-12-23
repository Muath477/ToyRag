import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { addCollection, type Collection } from "../api/knowledge";

export function useNewCollection(onAdded: (collection: Collection) => void) {
  const queryClient = useQueryClient();
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setProblem("");
    setSaving(true);
    await addCollection(String(new FormData(form).get("name"))).then(async (collection) => {
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ["collections"] });
      onAdded(collection);
    }, (refused: Error) => setProblem(refused.message));
    setSaving(false);
  };
  return { problem, saving, save };
}
