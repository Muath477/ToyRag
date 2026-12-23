import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ChatPage from "../pages/ChatPage";
import { FakeSocket, useFakeSocket } from "./fakeSocket";
import { fakeServer } from "./pageHelpers";

const MODEL = { id: "local:qwen", model: "qwen3.5:4b", provider: "ollama", where: "local" };
const ANSWERS = {
  "/api/models": [MODEL],
  "/api/skills": [{ name: "simple-arabic", description: "يشرح بعربي بسيط" }],
  "/api/agents": [{ name: "contrast-checker", category: "design", description: "يفحص الألوان" }],
  "/api/workflows": [],
  "/api/chats": [{ id: 5, title: "شات قديم" }],
  "/api/auth/me": { name: "Muath", email: "m@example.com" },
};

export function serverMessage(message: Record<string, unknown>) {
  act(() => FakeSocket.last!.answer(message));
}

export function lastSent() {
  return FakeSocket.last!.sent.at(-1);
}

export async function openChatScreen(path: string, answers: Record<string, unknown> = {}) {
  localStorage.clear();
  sessionStorage.clear();
  useFakeSocket();
  const calls = fakeServer({ ...ANSWERS, ...answers });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/c/:chatId" element={<ChatPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByText("qwen3.5:4b");
  return calls;
}
