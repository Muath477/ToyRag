import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PluginsPage from "../pages/PluginsPage";
import { fakeServer, renderPage } from "./pageHelpers";

const PART = { name: "writer", description: "يكتب معك", version: "1.0.0", author: "معاذ", keywords: ["كتابة"],
  skills: [{ name: "draft", description: "مسودة", path: "skills/draft/SKILL.md" }], commands: [], agents: [], mcp: [] };
const DETAILS = { name: "writer", part: "", parts: [PART], looseSkills: [], files: ["skills/draft/SKILL.md"], turnedOn: true, changedAt: 0 };
const SERVER = {
  "/api/plugins": [{ name: "writer", description: "يكتب معك", turnedOn: true }],
  "/api/plugins/writer": DETAILS,
  "/api/plugins/writer/file": { content: "---\nname: draft\n---\n# مسودة" },
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the plugin list shows each plugin and its state", async () => {
  fakeServer(SERVER);
  renderPage(<PluginsPage />, "/plugins");
  expect(await screen.findByText("writer")).toBeTruthy();
  expect(screen.getByText("شغّال")).toBeTruthy();
});

test("opening a skill shows its file as readable text", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<PluginsPage />, "/plugins");
  await user.click(await screen.findByText("writer"));
  await user.click(await screen.findByRole("tab", { name: /السكلز/ }));
  await user.click(screen.getByText("/draft"));
  expect(await screen.findByRole("heading", { name: "مسودة" })).toBeTruthy();
});

test("turning a plugin off tells the server", async () => {
  const calls = fakeServer({ ...SERVER, "/api/plugins/writer/switch": {} });
  const user = userEvent.setup();
  renderPage(<PluginsPage />, "/plugins");
  await user.click(await screen.findByText("writer"));
  await user.click(await screen.findByRole("switch"));
  const switchCall = calls.find((call) => call.url.endsWith("/switch"));
  expect(switchCall?.body).toBe(JSON.stringify({ turnedOn: false }));
});

test("the switch follows the server after reopening the plugin", async () => {
  let turnedOn = true;
  const answer = (url: string, options: RequestInit = {}) => {
    if (options.method === "PUT") turnedOn = JSON.parse(String(options.body)).turnedOn;
    const answers: Record<string, unknown> = { ...SERVER, "/api/plugins/writer": { ...DETAILS, turnedOn }, "/api/plugins/writer/switch": {} };
    return Promise.resolve(new Response(JSON.stringify(answers[url] || {}), { status: url in answers ? 200 : 404 }));
  };
  vi.stubGlobal("fetch", vi.fn(answer));
  const user = userEvent.setup();
  renderPage(<PluginsPage />, "/plugins");
  await user.click(await screen.findByText("writer"));
  await user.click(await screen.findByRole("switch"));
  await waitFor(() => expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false"));
  expect(screen.queryByText("جرّبه في المحادثة")).toBeNull();
  await user.click(screen.getByText("رجوع للبلوقنات"));
  await user.click(await screen.findByText("writer"));
  expect((await screen.findByRole("switch")).getAttribute("aria-checked")).toBe("false");
});

test("a failed switch keeps its state and says why", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<PluginsPage />, "/plugins");
  await user.click(await screen.findByText("writer"));
  await user.click(await screen.findByRole("switch"));
  expect(await screen.findByText("ما تغيّر writer: مو موجود")).toBeTruthy();
  expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
});

test("trying a plugin opens the chat with its first skill", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<PluginsPage />, "/plugins");
  await user.click(await screen.findByText("writer"));
  const link = await screen.findByText("جرّبه في المحادثة");
  expect(link.getAttribute("href")).toBe("/?use=%2Fwriter%3Adraft");
});

test("a failed plugin delete stays on the plugin and says why", async () => {
  const calls = fakeServer({ "/api/plugins": SERVER["/api/plugins"], "/api/plugins/writer": DETAILS });
  const user = userEvent.setup();
  renderPage(<PluginsPage />, "/plugins");
  await user.click(await screen.findByText("writer"));
  await screen.findByRole("switch");
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ detail: "مقفول" }), { status: 500 }))));
  await user.click(screen.getByLabelText("خيارات أكثر"));
  await user.click(screen.getByText("احذف البلوقن"));
  await user.click(screen.getByText("احذفه"));
  expect(await screen.findByText("ما انحذف writer: مقفول")).toBeTruthy();
  expect(screen.getByRole("switch")).toBeTruthy();
  expect(calls.some((call) => call.method === "DELETE")).toBe(false);
});

test("a failed plugin list says so instead of looking empty", async () => {
  fakeServer({});
  renderPage(<PluginsPage />, "/plugins");
  expect(await screen.findByText("جرّب مرة ثانية")).toBeTruthy();
  expect(screen.queryByText(/ما فيه بلوقنات/)).toBeNull();
});
