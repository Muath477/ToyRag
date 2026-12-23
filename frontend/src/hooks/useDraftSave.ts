import { useState } from "react";

const NO_PROBLEM = { name: "", other: "" };

function sortProblem(text: string) {
  return text.includes("الاسم") ? { name: text, other: "" } : { name: "", other: text };
}

export function useDraftSave(onSaved: (name: string) => void) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState(NO_PROBLEM);
  const save = async (sending: Promise<{ name: string }>) => {
    setSaving(true);
    setProblem(NO_PROBLEM);
    await sending.then((saved) => onSaved(saved.name), (failure: Error) => setProblem(sortProblem(failure.message)));
    setSaving(false);
  };
  return { saving, problem, save };
}
