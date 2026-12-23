import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import McpPage from "../pages/McpPage";
import { fakeServer, renderPage } from "./pageHelpers";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("saved servers are listed with their address", async () => {
  fakeServer({ "/api/mcp-servers": [{ name: "github", url: "https://example.com/mcp" }] });
  renderPage(<McpPage />, "/mcp");
  expect(await screen.findByText("https://example.com/mcp")).toBeTruthy();
});

test("a command server is sent as a command", async () => {
  const calls = fakeServer({ "/api/mcp-servers": [] });
  const user = userEvent.setup();
  renderPage(<McpPage />, "/mcp");
  await user.type(screen.getByLabelText("الاسم"), "files");
  await user.selectOptions(screen.getByLabelText("نوعه"), "command");
  await user.type(screen.getByLabelText("الأمر"), "npx -y files-mcp");
  await user.click(screen.getByText("أضف السيرفر"));
  const sent = calls.find((call) => call.method === "POST");
  expect(sent?.body).toBe(JSON.stringify({ name: "files", command: "npx -y files-mcp" }));
});

test("the browser command shows only when the server sends one", async () => {
  fakeServer({ "/api/mcp-servers": [], "/api/mcp-servers/page": { browserCommand: "", whatsappLinked: false } });
  renderPage(<McpPage />, "/mcp");
  await screen.findByText(/ما أضفت أي سيرفر/);
  expect(document.querySelector(".browser-command")).toBeNull();
  cleanup();
  fakeServer({ "/api/mcp-servers": [], "/api/mcp-servers/page": { browserCommand: "npx browser", whatsappLinked: false } });
  renderPage(<McpPage />, "/mcp");
  expect(await screen.findByText("npx browser")).toBeTruthy();
});

test("the result sits in the same box and says the browser is not running", async () => {
  fakeServer({ "/api/mcp-servers": [], "/api/mcp-servers/browser": { name: "browser" }, "/api/mcp-servers/states": { browser: "down" } });
  renderPage(<McpPage />, "/mcp");
  await userEvent.setup().click(screen.getByText("وصّل المتصفح"));
  const note = await screen.findByText("حفظت المتصفح، بس عنوانه ما يرد الحين. شغّله قبل رسالتك الجاية.");
  expect(note.closest(".ready-box")!.textContent).toContain("تحكم المتصفح");
});

test("adding WhatsApp tools says linking is still needed", async () => {
  fakeServer({ "/api/mcp-servers": [], "/api/mcp-servers/whatsapp": { name: "whatsapp" }, "/api/mcp-servers/states": { whatsapp: "unlinked" } });
  renderPage(<McpPage />, "/mcp");
  await userEvent.setup().click(screen.getByText("أضف أدوات الواتساب"));
  expect(await screen.findByText(/باقي الربط: اكتب في المحادثة/)).toBeTruthy();
});

test("a taken name offers to replace the old server", async () => {
  const taken = "عندك واحد بنفس الاسم. غيّر الاسم أو عدّل القديم.";
  const bodies: string[] = [];
  fakeServer({ "/api/mcp-servers": [] });
  const answer = globalThis.fetch;
  const save = (url: string, options: RequestInit = {}) => {
    if (options.method !== "POST") return answer(url, options);
    bodies.push(String(options.body));
    const isFirst = bodies.length === 1;
    return Promise.resolve(new Response(JSON.stringify(isFirst ? { detail: taken } : { name: "notes" }), { status: isFirst ? 409 : 200 }));
  };
  vi.stubGlobal("fetch", save);
  const user = userEvent.setup();
  renderPage(<McpPage />, "/mcp");
  await user.type(screen.getByLabelText("الاسم"), "notes");
  await user.type(screen.getByLabelText("الرابط"), "http://localhost:1/mcp");
  await user.click(screen.getByText("أضف السيرفر"));
  expect(await screen.findByText(taken)).toBeTruthy();
  await user.click(screen.getByText("استبدل القديم"));
  expect(JSON.parse(bodies[1])).toEqual({ name: "notes", url: "http://localhost:1/mcp", replace: true });
});

test("the name rule is written before sending and its pattern is valid", () => {
  fakeServer({ "/api/mcp-servers": [] });
  renderPage(<McpPage />, "/mcp");
  const field = screen.getByLabelText<HTMLInputElement>("الاسم");
  expect(screen.getByText(/حروف إنجليزية وأرقام/)).toBeTruthy();
  const rule = new RegExp(`^(?:${field.pattern})$`, "v");
  expect([rule.test("my_notes-2"), rule.test("ملاحظات"), rule.test("a b")]).toEqual([true, false, false]);
});

test("a failed remove keeps the server and shows the reason", async () => {
  fakeServer({ "/api/mcp-servers": [{ name: "github", url: "https://example.com/mcp" }] });
  renderPage(<McpPage />, "/mcp");
  await userEvent.setup().click(await screen.findByLabelText("شيل github"));
  expect(await screen.findByText("ما انشال github: مو موجود")).toBeTruthy();
});
