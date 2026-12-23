import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChatPage from "../pages/ChatPage";
import { fakeServer, renderPage } from "./pageHelpers";
import { FakeSocket, useFakeSocket } from "./fakeSocket";

const LOCAL = { id: "ollama/qwen3.5:4b", model: "qwen3.5:4b", provider: "ollama", where: "local" };
const API = { id: "openai/gpt-x", model: "gpt-x", provider: "openai", where: "api" };
const DOWN = { running: false, models: [], suggested: [] };
const UP = { running: true, models: [], suggested: [] };
const REST = { "/api/skills": [], "/api/agents": [], "/api/workflows": [], "/api/chats": [], "/api/auth/me": { name: "Muath", email: "m@example.com" } };

beforeEach(() => {
  localStorage.clear();
  useFakeSocket();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const modelButton = () => document.querySelector("#model-button")!;

test("a local choice never becomes an API model while Ollama is down", async () => {
  localStorage.setItem("toyrag-model", LOCAL.id);
  fakeServer({ ...REST, "/api/models": [API], "/api/ollama": DOWN });
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  expect(await screen.findByText("Ollama مو شغال. شغّله و qwen3.5:4b يرجع لحاله.")).toBeTruthy();
  expect(modelButton().textContent).toBe("qwen3.5:4b");
  await user.type(screen.getByLabelText("رسالتك"), "رقمي السري{Enter}");
  expect(FakeSocket.last!.sent).toEqual([]);
  expect(localStorage.getItem("toyrag-model")).toBe(LOCAL.id);
});

test("retry brings the local model back", async () => {
  localStorage.setItem("toyrag-model", LOCAL.id);
  const answers = { ...REST, "/api/models": [API], "/api/ollama": DOWN };
  fakeServer(answers);
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  const retry = await screen.findByRole("button", { name: "جرّب الحين" });
  Object.assign(answers, { "/api/models": [LOCAL, API], "/api/ollama": UP });
  await user.click(retry);
  await waitFor(() => expect(modelButton().getAttribute("data-where")).toBe("local"));
  expect(screen.queryByRole("button", { name: "جرّب الحين" })).toBeNull();
});

test("an API model is used only after it is picked", async () => {
  fakeServer({ ...REST, "/api/models": [API], "/api/ollama": UP });
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  expect(await screen.findByText("اختر الموديل اللي يرد عليك من الزر تحت الصندوق.")).toBeTruthy();
  await user.click(modelButton());
  await user.click(screen.getByRole("option", { name: /gpt-x/ }));
  expect(modelButton().getAttribute("data-where")).toBe("api");
});

test("a deleted local model gives way to another local one only", async () => {
  localStorage.setItem("toyrag-model", "ollama/gone:3b");
  fakeServer({ ...REST, "/api/models": [API, LOCAL], "/api/ollama": UP });
  renderPage(<ChatPage />, "/");
  await waitFor(() => expect(modelButton().textContent).toBe("qwen3.5:4b"));
});

test("with no model at all the link opens the models tab", async () => {
  fakeServer({ ...REST, "/api/models": [], "/api/ollama": UP });
  renderPage(<ChatPage />, "/");
  const link = await screen.findByRole("link", { name: "نزّل أول موديل" });
  expect(link.getAttribute("href")).toBe("/settings?open=local");
});
