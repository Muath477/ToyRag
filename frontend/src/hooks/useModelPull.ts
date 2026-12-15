import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { pullRefusal, startPull } from "../api/settings";
import { describePull, readPullLines, type PullNote } from "../helpers/pullProgress";

export type ModelPull = { note: PullNote | null; busy: boolean; setNote: (note: PullNote) => void; pull: (name: string) => Promise<void> };

export function useModelPull(): ModelPull {
  const queryClient = useQueryClient();
  const [note, setNote] = useState<PullNote | null>(null);
  const [busy, setBusy] = useState(false);
  const pull = async (name: string) => {
    setBusy(true);
    setNote({ text: `أبدأ تنزيل ${name}...` });
    const response = await startPull(name);
    if (response && response.ok) await readPullLines(response, (line) => setNote(describePull(line, name)));
    else setNote({ text: await pullRefusal(response) });
    setNote((last) => (last ? { text: last.text } : last));
    setBusy(false);
    queryClient.invalidateQueries({ queryKey: ["ollama"] });
  };
  return { note, busy, setNote, pull };
}
