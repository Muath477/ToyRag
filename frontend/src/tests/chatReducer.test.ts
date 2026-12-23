import { expect, test } from "vitest";
import { chatReducer, type ChatAction } from "../chat/chatReducer";
import { EMPTY_CHAT, type ChatState } from "../chat/chatTypes";

function play(...actions: ChatAction[]): ChatState {
  return actions.reduce(chatReducer, EMPTY_CHAT);
}

const server = (message: Record<string, unknown>): ChatAction => ({ type: "server", message: { type: "", ...message } });

test("streamed text builds one reply and done finishes it", () => {
  const state = play({ type: "send", text: "هلا" }, server({ type: "text", text: "أهلاً " }), server({ type: "text", text: "فيك" }), server({ type: "done" }));
  expect(state.busy).toBe(false);
  expect(state.items.map((item) => item.kind)).toEqual(["user", "reply"]);
  expect(state.items[1]).toMatchObject({ text: "أهلاً فيك", writing: false });
});

test("a tool update drops the empty reply and updates the same line", () => {
  const state = play(
    { type: "send", text: "ابحث" },
    server({ type: "tool", id: "t1", title: "search", status: "in_progress" }),
    server({ type: "tool", id: "t1", status: "completed" }),
  );
  expect(state.items.map((item) => item.kind)).toEqual(["user", "tool"]);
  expect(state.items[1]).toMatchObject({ title: "search", status: "completed" });
});

test("sources stick to the reply that cites them", () => {
  const source = { number: 1, title: "notes.md", text: "..." };
  const state = play(
    { type: "send", text: "سؤال" },
    server({ type: "sources", items: [source] }),
    server({ type: "text", text: "الجواب [1]" }),
    server({ type: "citations", used: [1] }),
  );
  expect(state.items[1]).toMatchObject({ sources: [source], used: [1] });
});

test("a dropped connection mid reply shows an error and frees the composer", () => {
  const state = play({ type: "send", text: "هلا" }, { type: "drop" });
  expect(state.busy).toBe(false);
  expect(state.items[1]).toMatchObject({ text: "", problem: expect.stringContaining("انقطع الاتصال") });
  expect(play({ type: "drop" }).items).toEqual([]);
});

test("a dropped connection keeps the text that already arrived", () => {
  const state = play({ type: "send", text: "هلا" }, server({ type: "text", text: "نص وصل" }), { type: "drop" });
  expect(state.items[1]).toMatchObject({ text: "نص وصل", writing: false, problem: expect.stringContaining("انقطع الاتصال") });
});

test("a chat that is still answering waits, then adds only the new messages", () => {
  const asked = { role: "user" as const, text: "سؤال" };
  const waiting = play({ type: "open", chatId: 3 }, { type: "loaded", chatId: 3, messages: [asked], running: true });
  expect(waiting.away).toBe(true);
  const done = chatReducer(waiting, { type: "caughtUp", chatId: 3, messages: [asked, { role: "assistant", text: "الجواب" }] });
  expect(done.away).toBe(false);
  expect(done.items[0]).toBe(waiting.items[0]);
  expect(done.items[1]).toMatchObject({ kind: "reply", text: "الجواب" });
});

test("an open permission closes when the reply ends", () => {
  const state = play(
    { type: "send", text: "افتح" },
    server({ type: "permission", requestId: "r1", title: "browser", options: [] }),
    server({ type: "done" }),
  );
  expect(state.items[1]).toMatchObject({ result: "انتهى الرد قبل ما تختار." });
});

test("a file made without any reply text keeps its card", () => {
  const report = { folder: "work", names: ["a.py"], more: 0, warning: "" };
  const state = play(
    { type: "send", text: "سو ملف" },
    server({ type: "tool", id: "t1", title: "write", status: "completed" }),
    server({ type: "files", report }),
    server({ type: "done" }),
  );
  expect(state.items.at(-1)).toMatchObject({ kind: "reply", fileReport: report });
});
