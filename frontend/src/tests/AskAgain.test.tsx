import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lastSent, openChatScreen, serverMessage } from "./chatScreen";

const SAVED = [
  { role: "user", text: "@contrast-checker /simple-arabic راجع الألوان" },
  { role: "assistant", text: "الألوان واضحة" },
];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("asking again sends at once with the same agents and skill", async () => {
  await openChatScreen("/c/5", { "/api/chats/5/messages": SAVED });
  await userEvent.type(screen.getByLabelText("رسالتك"), "مسودة");
  await userEvent.click(await screen.findByText("اسأل مرة ثانية"));
  expect(lastSent()).toMatchObject({ text: "راجع الألوان", agents: ["contrast-checker"], skill: "simple-arabic", chatId: 5 });
  expect(screen.getByLabelText<HTMLTextAreaElement>("رسالتك").value).toBe("مسودة");
});

test("editing the last message sends the new words with the same agent", async () => {
  await openChatScreen("/c/5", { "/api/chats/5/messages": SAVED });
  await userEvent.click(await screen.findByText("عدّل"));
  await userEvent.type(screen.getByLabelText("عدّل رسالتك"), " والخطوط");
  await userEvent.click(screen.getByText("أرسل المعدّلة"));
  expect(lastSent()).toMatchObject({ text: "راجع الألوان والخطوط", agents: ["contrast-checker"] });
});

test("only the last message can be edited, and not during a reply", async () => {
  await openChatScreen("/c/5", { "/api/chats/5/messages": [...SAVED, { role: "user", text: "سؤال أخير" }, SAVED[1]] });
  await screen.findByText("سؤال أخير");
  expect(screen.getAllByText("عدّل").length).toBe(1);
  await userEvent.type(screen.getByLabelText("رسالتك"), "جديد{Enter}");
  serverMessage({ type: "text", text: "أكتب" });
  expect(screen.queryByText("عدّل")).toBeNull();
});
