import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { pullRefusal, startPull } from "../api/settings";
import { brokenPull, describePull, readPullLines, type PullLine, type PullNote } from "../helpers/pullProgress";

type PullState = { note: PullNote | null; busy: boolean };

export type ModelPull = PullState & { setNote: (note: PullNote) => void; pull: (name: string) => Promise<void> };

const PULL_KEY = ["model-pull"];
const NO_PULL: PullState = { note: null, busy: false };

async function followPull(name: string, show: (note: PullNote) => void): Promise<PullNote> {
  const response = await startPull(name);
  if (!response?.ok) return { text: await pullRefusal(response) };
  let last: PullLine = {};
  await readPullLines(response, (line) => {
    last = line;
    show(describePull(line, name));
  });
  return last.error || last.status === "success" ? describePull(last, name) : brokenPull(name);
}

async function pullModel(queryClient: QueryClient, name: string) {
  const change = (state: PullState) => queryClient.setQueryData(PULL_KEY, state);
  if (queryClient.getQueryData<PullState>(PULL_KEY)?.busy) return;
  change({ busy: true, note: { text: `أبدأ تنزيل ${name}...` } });
  const note = await followPull(name, (shown) => change({ busy: true, note: shown })).catch(() => brokenPull(name));
  change({ busy: false, note });
  queryClient.invalidateQueries({ queryKey: ["ollama"] });
  queryClient.invalidateQueries({ queryKey: ["chat-models"] });
}

export function useModelPull(): ModelPull {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: PULL_KEY, queryFn: () => NO_PULL, enabled: false, initialData: NO_PULL, gcTime: Infinity });
  const setNote = (note: PullNote) => queryClient.setQueryData(PULL_KEY, { busy: false, note });
  return { ...data, setNote, pull: (name) => pullModel(queryClient, name) };
}
