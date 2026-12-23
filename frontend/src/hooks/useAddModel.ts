import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { addProviderModel, fetchProviderModels, type Provider } from "../api/providers";
import { explainCount, MODEL_EMPTY, modelGroups, type PickerGroup, type PickerItem } from "../words/providerWords";

export type AddState = {
  step: "provider" | "key"; allProviders: boolean; providerRound: number; provider: Provider | null; key: string; askedKey: string;
  models: PickerGroup[]; modelEmpty: string; modelRound: number; modelOpen: boolean; model: string; status: string; fetching: boolean;
};

type Change = (part: Partial<AddState> | ((now: AddState) => Partial<AddState>)) => void;

const START: AddState = {
  step: "provider", allProviders: false, providerRound: 0, provider: null, key: "", askedKey: "",
  models: [], modelEmpty: MODEL_EMPTY.start, modelRound: 0, modelOpen: false, model: "", status: "", fetching: false,
};

function showModels(now: AddState, models: PickerGroup[], status: string): Partial<AddState> {
  const found = models.some((group) => group.items.length > 0);
  const modelEmpty = found ? MODEL_EMPTY.fetched : MODEL_EMPTY.waiting;
  return { models, status, modelEmpty, model: "", fetching: false, modelOpen: found, modelRound: now.modelRound + 1 };
}

function loadModels(change: Change, provider: Provider, key: string) {
  change({ status: `أجيب موديلات ${provider.label}...`, fetching: true, askedKey: key });
  const show = (models: PickerGroup[], status: string) =>
    change((now) => (now.provider?.id === provider.id ? showModels(now, models, status) : {}));
  fetchProviderModels(provider.id, key).then(
    (found) => show(modelGroups(found, provider.icon), explainCount(found.length)),
    (problem: Error) => show([], problem.message),
  );
}

function isNewKey(state: AddState) {
  return state.key.trim() !== "" && state.key.trim() !== state.askedKey;
}

function pickProvider(change: Change, item: PickerItem) {
  const provider = item.provider!;
  change((now) => ({ provider, step: "key", key: "", askedKey: "", status: "", fetching: false, model: "", models: [], modelOpen: false, modelEmpty: MODEL_EMPTY.waiting, modelRound: now.modelRound + 1 }));
  if (provider.saved || provider.id === "openrouter") loadModels(change, provider, "");
}

function showAllProviders(change: Change) {
  change((now) => ({ step: "provider", allProviders: true, model: "", providerRound: now.providerRound + 1 }));
}

function addModel(state: AddState, change: Change, onAdded: () => void) {
  if (!state.provider || !state.model) return;
  addProviderModel(state.provider.id, state.key.trim(), state.model).then(onAdded, (problem: Error) => change({ status: `ما انضاف: ${problem.message}` }));
}

export function useAddModel(onClose: () => void) {
  const queryClient = useQueryClient();
  const [state, setState] = useState(START);
  const change: Change = (part) => setState((now) => ({ ...now, ...(typeof part === "function" ? part(now) : part) }));
  const onAdded = () => { queryClient.invalidateQueries({ queryKey: ["providers"] }); queryClient.invalidateQueries({ queryKey: ["chat-models"] }); onClose(); };
  return {
    ...state,
    setKey: (key: string) => change({ key }),
    fetchModels: () => state.provider && loadModels(change, state.provider, state.key.trim()),
    keyDone: () => state.provider && isNewKey(state) && loadModels(change, state.provider, state.key.trim()),
    pickProvider: (item: PickerItem) => pickProvider(change, item),
    pickModel: (item: PickerItem) => change({ model: item.id, status: `اخترت ${item.id}` }),
    showAllProviders: () => showAllProviders(change),
    add: (event: FormEvent) => { event.preventDefault(); addModel(state, change, onAdded); },
  };
}

export type AddModel = ReturnType<typeof useAddModel>;
