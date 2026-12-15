import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { addProviderModel, fetchProviderModels, type Provider } from "../api/providers";
import { explainCount, MODEL_EMPTY, modelGroups, type PickerGroup, type PickerItem } from "../words/providerWords";

export type AddState = {
  step: "provider" | "key"; allProviders: boolean; providerRound: number; provider: Provider | null; key: string;
  models: PickerGroup[]; modelEmpty: string; modelRound: number; modelOpen: boolean; model: string; status: string; fetching: boolean;
};

type Change = (part: Partial<AddState> | ((now: AddState) => Partial<AddState>)) => void;

const START: AddState = {
  step: "provider", allProviders: false, providerRound: 0, provider: null, key: "",
  models: [], modelEmpty: MODEL_EMPTY.start, modelRound: 0, modelOpen: false, model: "", status: "", fetching: false,
};

function loadModels(change: Change, provider: Provider, key: string) {
  change({ status: `أجيب موديلات ${provider.label}...`, fetching: true });
  const show = (models: PickerGroup[], status: string) =>
    change((now) => ({ models, status, model: "", fetching: false, modelOpen: true, modelEmpty: MODEL_EMPTY.fetched, modelRound: now.modelRound + 1 }));
  fetchProviderModels(provider.id, key).then(
    (found) => show(modelGroups(found, provider.icon), explainCount(found.length)),
    (problem: Error) => show([], problem.message),
  );
}

function pickProvider(change: Change, item: PickerItem) {
  const provider = item.provider!;
  change((now) => ({ provider, step: "key", key: "", model: "", models: [], modelOpen: false, modelEmpty: MODEL_EMPTY.waiting, modelRound: now.modelRound + 1 }));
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
  const onAdded = () => { queryClient.invalidateQueries({ queryKey: ["providers"] }); onClose(); };
  return {
    ...state,
    setKey: (key: string) => change({ key }),
    fetchModels: () => state.provider && loadModels(change, state.provider, state.key.trim()),
    keyDone: () => state.provider && state.key.trim() && loadModels(change, state.provider, state.key.trim()),
    pickProvider: (item: PickerItem) => pickProvider(change, item),
    pickModel: (item: PickerItem) => change({ model: item.id, status: `اخترت ${item.id}` }),
    showAllProviders: () => showAllProviders(change),
    add: (event: FormEvent) => { event.preventDefault(); addModel(state, change, onAdded); },
  };
}

export type AddModel = ReturnType<typeof useAddModel>;
