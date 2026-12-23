import { useQuery } from "@tanstack/react-query";
import { listChatModels } from "../api/chat";
import type { ModelTrouble } from "../words/modelTroubleWords";
import { readSavedModel } from "./useChosenModel";
import { useOllama } from "./useOllama";

export function useModelTrouble() {
  const models = useQuery({ queryKey: ["chat-models"], queryFn: listChatModels });
  const ollama = useOllama();
  const findTrouble = (): ModelTrouble => {
    if (models.isError) return "server";
    if (models.isPending || !ollama.data) return "checking";
    if (models.data.length && !readSavedModel()) return "pick";
    if (!ollama.data.running) return "ollama";
    return models.data.length ? "gone" : "empty";
  };
  const retry = () => {
    ollama.refetch();
    models.refetch();
  };
  return { trouble: findTrouble(), retry, retrying: ollama.isFetching || models.isFetching };
}
