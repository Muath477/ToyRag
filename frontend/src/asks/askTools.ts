import type { CardData } from "../chat/chatTypes";

export type Talk = {
  say: (text: string) => string;
  change: (id: string, text: string) => void;
  userSays: (text: string) => void;
  showCard: (card: CardData) => void;
  linkWhatsApp: () => void;
  fillInput: (text: string) => void;
  modelId: string;
};

export type ServerAnswer = { ok: boolean; status: number; answer: Record<string, unknown> };

export async function callServer(path: string, method: string, body?: unknown): Promise<ServerAnswer> {
  const headers = { "Content-Type": "application/json" };
  const options = { method, headers, body: body === undefined ? undefined : JSON.stringify(body) };
  const response = await fetch(path, options).catch(() => null);
  const answer = response ? await response.json().catch(() => ({})) : {};
  return { ok: Boolean(response && response.ok), status: response ? response.status : 0, answer };
}

export function problemText(result: ServerAnswer) {
  const detail = result.answer.detail;
  return typeof detail === "string" ? detail : "Toyrag ما رد، تأكد إنه شغال.";
}

export function cardLine(text: string, className: string) {
  return { text, className };
}
