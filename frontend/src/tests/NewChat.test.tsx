import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ChatPage from "../pages/ChatPage";
import { fakeServer } from "./pageHelpers";
import { useFakeSocket } from "./fakeSocket";

const MODEL = { id: "local:qwen", model: "qwen3.5:4b", provider: "ollama", where: "local" };
const ANSWERS = {
  "/api/models": [MODEL],
  "/api/skills": [],
  "/api/agents": [],
  "/api/workflows": [],
  "/api/chats": [{ id: 5, title: "شات قديم" }],
  "/api/chats/5/messages": [
    { role: "user", text: "السلام" },
    { role: "assistant", text: "وعليكم السلام" },
  ],
  "/api/auth/me": { name: "Muath", email: "m@example.com" },
};

function renderChatAt(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/c/:chatId" element={<ChatPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  useFakeSocket();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("a saved chat opens from its own address", async () => {
  fakeServer(ANSWERS);
  renderChatAt("/c/5");
  expect(await screen.findByText("وعليكم السلام")).toBeTruthy();
});

test("starting a new chat does not bounce back to the open one", async () => {
  fakeServer(ANSWERS);
  const user = userEvent.setup();
  renderChatAt("/c/5");
  await screen.findByText("وعليكم السلام");
  await user.click(screen.getByText("محادثة جديدة"));
  expect(await screen.findByText("وش نبني اليوم؟")).toBeTruthy();
  expect(screen.queryByText("وعليكم السلام")).toBeNull();
});
