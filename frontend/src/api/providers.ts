import { getJson, sendJson } from "./client";

export type Provider = { id: string; label: string; popular: boolean; icon: string; saved: boolean; keyEnd: string; models: string[] };
export type CatalogModel = { id: string; name: string };

export const listProviders = () => getJson<Provider[]>("/api/providers");

export const fetchProviderModels = (provider: string, key: string) =>
  sendJson<CatalogModel[]>(`/api/providers/${provider}/catalog`, "POST", { key });

export const addProviderModel = (provider: string, key: string, model: string) =>
  sendJson(`/api/providers/${provider}/models`, "POST", { key, model });

export const removeProviderModel = (provider: string, model: string) =>
  sendJson(`/api/providers/${provider}/models/${encodeURIComponent(model)}`, "DELETE");

export const deleteProviderKey = (provider: string) => sendJson(`/api/providers/${provider}`, "DELETE");
