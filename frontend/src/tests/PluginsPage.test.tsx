import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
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
