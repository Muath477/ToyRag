import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChatPage from "../pages/ChatPage";
import { fakeServer, renderPage } from "./pageHelpers";
import { FakeSocket, useFakeSocket } from "./fakeSocket";

const MODEL = { id: "local:qwen", model: "qwen3.5:4b", provider: "ollama", where: "local" };
const ANSWERS = {
  "/api/models": [MODEL],
  "/api/skills": [{ name: "simple-arabic", description: "يشرح بعربي بسيط" }],
  "/api/agents": [{ name: "arabic-ad-copy", category: "arabic-writing", description: "نسخ إعلانية" }],
  "/api/workflows": [],
  "/api/chats": [{ id: 7, title: "رحلة جدة" }],
  "/api/auth/me": { name: "Muath", email: "m@example.com" },
};

beforeEach(() => {
  localStorage.clear();
  useFakeSocket();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("sending a message streams the reply from the socket", async () => {
  fakeServer(ANSWERS);
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  const sidebar = await screen.findByRole("complementary", { name: "القائمة" });
  expect(await within(sidebar).findByText("رحلة جدة")).toBeTruthy();
  await screen.findByText("qwen3.5:4b");
  await user.type(screen.getByLabelText("رسالتك"), "هلا{Enter}");
  expect(FakeSocket.last!.sent[0]).toMatchObject({ type: "message", text: "هلا", modelId: "local:qwen" });
  act(() => FakeSocket.last!.answer({ type: "text", text: "**أهلاً** فيك" }));
  act(() => FakeSocket.last!.answer({ type: "done" }));
  expect(screen.getByText("أهلاً").tagName).toBe("STRONG");
  expect(screen.getByText("اسأل مرة ثانية")).toBeTruthy();
});

test("typing slash shows skills and enter picks the first one", async () => {
  fakeServer(ANSWERS);
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  await screen.findByText("qwen3.5:4b");
  await user.type(screen.getByLabelText("رسالتك"), "/sim");
  expect(await screen.findByText("/simple-arabic")).toBeTruthy();
  await user.keyboard("{Enter}");
  expect(screen.getByLabelText("شيل السكل").textContent).toBe("/simple-arabic ×");
  await user.type(screen.getByLabelText("رسالتك"), "اشرح{Enter}");
  expect(FakeSocket.last!.sent[0]).toMatchObject({ skill: "simple-arabic", text: "اشرح" });
});

test("a memory ask is answered here without the model", async () => {
  const calls = fakeServer({ ...ANSWERS, "/api/memories": [{ id: 1, text: "أحب الردود القصيرة" }] });
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  await screen.findByText("qwen3.5:4b");
  await user.type(screen.getByLabelText("رسالتك"), "وش تتذكر عني{Enter}");
  expect(await screen.findByText(/أحب الردود القصيرة/)).toBeTruthy();
  expect(FakeSocket.last!.sent).toEqual([]);
  expect(calls.some((call) => call.url === "/api/memories")).toBe(true);
});

test("a permission card sends the chosen answer", async () => {
  fakeServer(ANSWERS);
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  await screen.findByText("qwen3.5:4b");
  await user.type(screen.getByLabelText("رسالتك"), "افتح الموقع{Enter}");
  const options = [{ id: "o1", kind: "allow_once", name: "Allow" }];
  act(() => FakeSocket.last!.answer({ type: "permission", requestId: "r1", title: "browser_navigate", options }));
  await user.click(screen.getByText("اسمح هالمرة"));
  expect(FakeSocket.last!.sent[1]).toMatchObject({ type: "permission_answer", requestId: "r1", optionId: "o1" });
  expect(screen.getByText("اخترت: اسمح هالمرة")).toBeTruthy();
});
