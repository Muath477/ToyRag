import { useState, type FormEvent } from "react";
import { searchKnowledge, type Found } from "../api/knowledge";

export function useKnowledgeSearch() {
  const [found, setFound] = useState<Found[] | null>(null);
  const [problem, setProblem] = useState("");
  const [searching, setSearching] = useState(false);
  const search = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = String(new FormData(event.currentTarget).get("question"));
    setProblem("");
    setFound(null);
    setSearching(true);
    await searchKnowledge(question).then(setFound, (failed: Error) => setProblem(`ما قدرت أبحث: ${failed.message}`));
    setSearching(false);
  };
  return { found, problem, searching, search };
}
