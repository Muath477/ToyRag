import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listChatModels, type ChatModel } from "../api/chat";

const SAVED_MODEL = "toyrag-model";
const RETRY_EVERY = 5000;
const CHECK_EVERY = 30000;

export function readSavedModel() {
  return localStorage.getItem(SAVED_MODEL) || "";
}

export function findChosen(models: ChatModel[], savedId: string) {
  const saved = models.find((model) => model.id === savedId);
  return saved || models.find((model) => model.where === "local") || null;
}

export function useChosenModel() {
  const [pickedId, setPickedId] = useState(readSavedModel);
  const models = useQuery({
    queryKey: ["chat-models"],
    queryFn: listChatModels,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => (findChosen(query.state.data || [], pickedId) ? CHECK_EVERY : RETRY_EVERY),
  });
  const list = models.data || [];
  const chosen = findChosen(list, pickedId);
  const choose = (id: string) => {
    localStorage.setItem(SAVED_MODEL, id);
    setPickedId(id);
  };
  return { models: list, chosen, choose, loading: models.isPending };
}

export type ChosenModel = ReturnType<typeof useChosenModel>;
