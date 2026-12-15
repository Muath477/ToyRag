import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listChatModels } from "../api/chat";

const SAVED_MODEL = "toyrag-model";

export function useChosenModel() {
  const models = useQuery({ queryKey: ["chat-models"], queryFn: listChatModels });
  const [pickedId, setPickedId] = useState(() => localStorage.getItem(SAVED_MODEL) || "");
  const list = models.data || [];
  const chosen = list.find((model) => model.id === pickedId) || list[0] || null;
  const choose = (id: string) => {
    localStorage.setItem(SAVED_MODEL, id);
    setPickedId(id);
  };
  return { models: list, chosen, choose, loading: models.isPending };
}

export type ChosenModel = ReturnType<typeof useChosenModel>;
