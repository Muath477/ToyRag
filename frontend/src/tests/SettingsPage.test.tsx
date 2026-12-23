import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsPage from "../pages/SettingsPage";
import { fakeServer, renderPage } from "./pageHelpers";

const ENGINE = { engine: "goose", installed: { goose: true, hermes: true } };
const OLLAMA = { running: true, models: [{ name: "qwen3.5:4b", fits: true }], suggested: [{ name: "qwen2.5:3b", use: "محادثة خفيفة" }] };
const CATALOG = [
  { name: "qwen3", kind: "chat", about: "عام", sizes: [{ tag: "qwen3:4b", size: "4b", billions: 4 }, { tag: "qwen3:235b", size: "235b", billions: 235 }] },
  { name: "deepseek-coder", kind: "code", about: "كود", sizes: [{ tag: "deepseek-coder:6.7b", size: "6.7b", billions: 6.7 }] },
];
const OPENAI = { id: "openai", label: "OpenAI", popular: true, icon: "/static/brand/providers/openai.svg", saved: false, keyEnd: "", models: [] };
const SERVER = { "/api/engine": ENGINE, "/api/ollama": OLLAMA, "/api/ollama/catalog": CATALOG, "/api/providers": [OPENAI] };

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function close() { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

test("the page opens on the engine section", async () => {
  fakeServer(SERVER);
  renderPage(<SettingsPage />, "/settings");
  expect(await screen.findByText("المحرّك الحالي: goose. التغيير يبدأ من رسالتك الجاية.")).toBeTruthy();
  expect(screen.queryByText("2 من 2 موديل")).toBeNull();
});

test("the local section shows the models and the catalog count", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<SettingsPage />, "/settings");
  await user.click(await screen.findByRole("button", { name: "على جهازك" }));
  expect(await screen.findByText("qwen3.5:4b")).toBeTruthy();
  expect(await screen.findByText("2 من 2 موديل")).toBeTruthy();
});

test("filtering by kind and a small device hides what does not fit", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<SettingsPage />, "/settings");
  await user.click(await screen.findByRole("button", { name: "على جهازك" }));
  await screen.findByText("2 من 2 موديل");
  await user.selectOptions(screen.getByLabelText("يناسب جهازك؟"), "good");
  expect(screen.queryByLabelText(/qwen3:235b/)).toBeNull();
  await user.selectOptions(screen.getByLabelText("النوع"), "code");
  expect(screen.getByText("ما لقيت موديل بهالبحث. جرّب كلمة ثانية أو اختر كل الأنواع.")).toBeTruthy();
});

test("adding an API model sends the key and the typed model name", async () => {
  const calls = fakeServer({ ...SERVER, "/api/providers/openai/catalog": [], "/api/providers/openai/models": { saved: "openai/gpt-x" } });
  const user = userEvent.setup();
  renderPage(<SettingsPage />, "/settings");
  await user.click(await screen.findByRole("button", { name: "مزوّدو API" }));
  await user.click(await screen.findByText("أضف موديل"));
  await user.click(screen.getByText("اختر المزود"));
  await user.click(await screen.findByText("OpenAI"));
  await user.type(screen.getByLabelText("المفتاح"), "sk-test-key");
  await user.click(screen.getByText("جيب الموديلات"));
  await user.type(await screen.findByLabelText("دوّر على الموديل أو اكتب اسمه"), "gpt-x");
  await user.click(screen.getByText("استخدم «gpt-x»"));
  await user.click(screen.getByText("أضف"));
  const sent = calls.find((call) => call.url === "/api/providers/openai/models");
  expect(JSON.parse(sent?.body || "{}")).toEqual({ key: "sk-test-key", model: "gpt-x" });
});
