import { vi } from "vitest";
import type { CardData } from "../chat/chatTypes";
import { runLocalAsk } from "../asks/localAsks";

type Reply = { status?: number; body: unknown };
export type Call = { url: string; method: string; body: Record<string, unknown> };

export async function ask(text: string, answer: (call: Call) => Reply) {
  const calls: Call[] = [];
  const said: string[] = [];
  const cards: CardData[] = [];
  const fakeFetch = async (url: string, options: RequestInit) => {
    const call = { url, method: String(options.method), body: JSON.parse(String(options.body || "{}")) };
    calls.push(call);
    const { status = 200, body } = answer(call);
    return new Response(JSON.stringify(body), { status });
  };
  vi.stubGlobal("fetch", fakeFetch);
  const talk = {
    say: (words: string) => (said.push(words), "1"),
    change: () => {}, userSays: () => {}, linkWhatsApp: () => {}, fillInput: () => {}, modelId: "m",
    showCard: (card: CardData) => void cards.push(card),
  };
  const handled = await runLocalAsk(talk, text);
  await new Promise((done) => setTimeout(done, 0));
  return { handled, calls, said, cards };
}

export async function press(card: CardData, label: string) {
  const notes: string[] = [];
  const control = { lock: () => {}, close: (note: string) => void notes.push(note) };
  card.actions.find((action) => action.label === label)!.run(control);
  await new Promise((done) => setTimeout(done, 0));
  return notes[0];
}
