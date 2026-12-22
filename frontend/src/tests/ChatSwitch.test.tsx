import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ChatPage from "../pages/ChatPage";
import { fakeServer } from "./pageHelpers";
import { FakeSocket, useFakeSocket } from "./fakeSocket";

const ANSWERS = {
  "/api/models": [{ id: "local:qwen", model: "qwen3.5:4b", provider: "ollama", where: "local" }],
  "/api/skills": [],
  "/api/agents": [],
  "/api/workflows": [],
  "/api/chats": [{ id: 1, title: "شات قديم" }, { id: 9, title: "شات محذوف" }],
  "/api/chats/1/messages": [{ role: "user", text: "سؤال أول" }],
  "/api/chats/2/messages": [{ role: "user", text: "سؤال ثاني" }],
  "/api/auth/me": { name: "Muath", email: "m@example.com" },
};

function renderChat() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/c/:chatId" element={<ChatPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function answer(message: Record<string, unknown>) {
  act(() => FakeSocket.last!.answer(message));
}

async function askInNewChat(text: string, chatId: number) {
  await userEvent.type(screen.getByLabelText("رسالتك"), `${text}{Enter}`);
  answer({ type: "chat", chatId, title: text });
}

beforeEach(async () => {
  localStorage.clear();
  useFakeSocket();
  fakeServer(ANSWERS);
  renderChat();
  await screen.findByText("qwen3.5:4b");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the first message keeps its working sign after the chat gets its address", async () => {
  await askInNewChat("سؤال أول", 1);
  await act(async () => {});
  expect(screen.getByTestId("working-row")).toBeTruthy();
});

test("the second new chat opens empty and starts its own chat", async () => {
  await askInNewChat("سؤال أول", 1);
  answer({ type: "text", text: "رد أول" });
  answer({ type: "done" });
  await userEvent.click(screen.getByText("محادثة جديدة"));
  await askInNewChat("سؤال ثاني", 2);
  answer({ type: "text", text: "رد ثاني" });
  answer({ type: "done" });
  await userEvent.click(screen.getByText("محادثة جديدة"));
  expect(screen.queryByText("رد ثاني")).toBeNull();
  await userEvent.type(screen.getByLabelText("رسالتك"), "سؤال ثالث{Enter}");
  expect(FakeSocket.last!.sent.at(-1)).toMatchObject({ text: "سؤال ثالث", chatId: null });
});

test("a reply still running never writes into the next chat", async () => {
  await askInNewChat("سؤال أول", 1);
  const oldSocket = FakeSocket.last!;
  await userEvent.click(screen.getByText("محادثة جديدة"));
  act(() => oldSocket.answer({ type: "text", text: "رد متأخر" }));
  expect(screen.queryByText("رد متأخر")).toBeNull();
  await userEvent.type(screen.getByLabelText("رسالتك"), "سؤال ثاني{Enter}");
  expect(FakeSocket.last).not.toBe(oldSocket);
  expect(FakeSocket.last!.sent.at(-1)).toMatchObject({ text: "سؤال ثاني", chatId: null });
});

test("a message waits until the chosen chat is loaded", async () => {
  await askInNewChat("سؤال ثاني", 2);
  answer({ type: "done" });
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  await userEvent.click(screen.getByText("شات قديم"));
  const sentBefore = FakeSocket.last!.sent.length;
  await userEvent.type(screen.getByLabelText("رسالتك"), "مبكر{Enter}");
  expect(FakeSocket.last!.sent.length).toBe(sentBefore);
  expect(screen.queryByText("سؤال ثاني")).toBeNull();
});

test("a missing chat says so and frees the message box", async () => {
  await askInNewChat("سؤال ثاني", 2);
  await userEvent.click(screen.getByText("شات محذوف"));
  expect(await screen.findByText(/ما قدرت أفتح هالمحادثة/)).toBeTruthy();
  expect(screen.queryByTestId("working-row")).toBeNull();
  await userEvent.type(screen.getByLabelText("رسالتك"), "من جديد{Enter}");
  expect(FakeSocket.last!.sent.at(-1)).toMatchObject({ text: "من جديد", chatId: null });
});
