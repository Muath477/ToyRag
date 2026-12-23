import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SettingsPage from "../pages/SettingsPage";
import { fakeServer } from "./pageHelpers";

const provider = (id: string, label: string, saved: boolean) => ({ id, label, saved, popular: true, icon: "", keyEnd: "9999", models: [] });
const PROVIDERS = [provider("openai", "OpenAI", true), provider("groq", "Groq", false)];
const ENGINE = { engine: "goose", installed: { goose: true, hermes: true } };
const SERVER = { "/api/engine": ENGINE, "/api/providers": PROVIDERS, "/api/chats": [] };

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function close() { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function openFromChat() {
  const chat = <Link id="opener" to="/settings" state={{ returnTo: "opener" }}>من المحادثة</Link>;
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/c/1"]}>
        <Routes>
          <Route path="/c/1" element={chat} />
          <Route path="/" element={<p>البداية</p>} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

test("focus enters settings, and escape goes back to the same chat and link", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  openFromChat();
  await user.click(screen.getByText("من المحادثة"));
  expect(document.activeElement).toBe(await screen.findByRole("dialog", { name: "الإعدادات" }));
  expect(document.getElementById("sidebar")!.hasAttribute("inert")).toBe(true);
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(await screen.findByText("من المحادثة"));
});

test("escape inside the add-model dialog leaves settings open", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  openFromChat();
  await user.click(screen.getByText("من المحادثة"));
  await user.click(await screen.findByRole("button", { name: "مزوّدو API" }));
  await user.click(await screen.findByText("أضف موديل"));
  await user.click(screen.getByText("اختر المزود"));
  await user.keyboard("{Escape}");
  expect(document.querySelector(".search-picker")!.getAttribute("data-open")).toBe("false");
  await user.keyboard("{Escape}");
  expect(screen.getByRole("dialog", { name: "الإعدادات" })).toBeTruthy();
});

test("a late answer from the first company does not fill the second one", async () => {
  fakeServer(SERVER);
  const answerOthers = globalThis.fetch;
  let answerLate = (_reply: Response) => {};
  vi.stubGlobal("fetch", (url: string, options: RequestInit) =>
    url.endsWith("openai/catalog") ? new Promise<Response>((resolve) => { answerLate = resolve; }) : answerOthers(url, options));
  const user = userEvent.setup();
  openFromChat();
  await user.click(screen.getByText("من المحادثة"));
  await user.click(await screen.findByRole("button", { name: "مزوّدو API" }));
  await user.click(await screen.findByText("أضف موديل"));
  await user.click(screen.getByText("اختر المزود"));
  await user.click(screen.getByRole("button", { name: /^OpenAI/ }));
  await user.click(screen.getByRole("button", { name: /^OpenAI/, expanded: false }));
  await user.click(screen.getByRole("button", { name: /^Groq/ }));
  answerLate(new Response(JSON.stringify([{ id: "gpt-only", name: "gpt-only" }])));
  await waitFor(() => expect((screen.getByText("جيب الموديلات") as HTMLButtonElement).disabled).toBe(false));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.queryByText("gpt-only")).toBeNull();
});

test("a refused key is shown and the model list stays closed", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  openFromChat();
  await user.click(screen.getByText("من المحادثة"));
  await user.click(await screen.findByRole("button", { name: "مزوّدو API" }));
  await user.click(await screen.findByText("أضف موديل"));
  await user.click(screen.getByText("اختر المزود"));
  await user.click(screen.getByRole("button", { name: /^Groq/ }));
  await user.type(screen.getByLabelText("المفتاح"), "bad");
  await user.click(screen.getByText("جيب الموديلات"));
  expect(await screen.findByText("مو موجود")).toBeTruthy();
  expect(document.querySelector(".model-step .search-picker")!.getAttribute("data-open")).toBe("false");
});
