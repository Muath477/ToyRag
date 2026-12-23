import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsPage from "../pages/SettingsPage";
import { fakeServer, renderPage } from "./pageHelpers";

const OLLAMA = { running: true, models: [], suggested: [{ name: "qwen2.5:3b", use: "خفيف" }] };
const SERVER = { "/api/ollama": OLLAMA, "/api/ollama/catalog": [], "/api/providers": [], "/api/chats": [] };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function serverWithPull() {
  const calls = fakeServer(SERVER);
  const answerOthers = globalThis.fetch;
  let stream: ReadableStreamDefaultController<Uint8Array>;
  const body = () => new ReadableStream<Uint8Array>({ start: (controller) => { stream = controller; } });
  vi.stubGlobal("fetch", (url: string, options: RequestInit = {}) => {
    if (url !== "/api/ollama/pull") return answerOthers(url, options);
    calls.push({ url, method: "POST", body: String(options.body) });
    return Promise.resolve(new Response(body()));
  });
  const send = (line: object) => act(async () => stream.enqueue(new TextEncoder().encode(`${JSON.stringify(line)}\n`)));
  const pulls = () => calls.filter((call) => call.url === "/api/ollama/pull").length;
  return { send, pulls, cut: () => act(async () => stream.error(new TypeError("network error"))) };
}

test("a download stays on screen after a tab change and cannot start twice", async () => {
  const server = serverWithPull();
  const user = userEvent.setup();
  renderPage(<SettingsPage />, "/settings?open=local");
  await user.click(await screen.findByRole("button", { name: "نزّله qwen2.5:3b" }));
  await server.send({ status: "pulling", total: 100, completed: 40 });
  expect(await screen.findByText("أنزّل qwen2.5:3b: 40٪")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "المظهر" }));
  await user.click(screen.getByRole("button", { name: "على جهازك" }));
  expect(await screen.findByText("أنزّل qwen2.5:3b: 40٪")).toBeTruthy();
  const button = await screen.findByRole("button", { name: "نزّله qwen2.5:3b" });
  expect((button as HTMLButtonElement).disabled).toBe(true);
  expect(server.pulls()).toBe(1);
});

test("a broken download says so and can continue", async () => {
  const server = serverWithPull();
  const user = userEvent.setup();
  renderPage(<SettingsPage />, "/settings?open=local");
  await user.click(await screen.findByRole("button", { name: "نزّله qwen2.5:3b" }));
  await server.send({ status: "pulling", total: 100, completed: 40 });
  await server.cut();
  expect(await screen.findByText("انقطع تنزيل qwen2.5:3b. كمّله ويبدأ من وين وقف.")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "كمّل التنزيل" }));
  expect(server.pulls()).toBe(2);
});
