import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AgentsPage from "../pages/AgentsPage";
import WorkflowsPage from "../pages/WorkflowsPage";
import { renderPage } from "./pageHelpers";

const TAKEN = "عندك واحد بنفس الاسم. غيّر الاسم أو عدّل القديم.";
const AGENT = { name: "trip-planner", description: "يرتب رحلة", tools: ["web"], instructions: "Plan trips." };
const WORKFLOW = { name: "my-report", description: "تقرير", mine: true, steps: [{ agent: "researcher", model: "", mcp: [], task: "ابحث" }] };
const LISTS: Record<string, unknown> = { "/api/my-agents": [AGENT], "/api/workflows": [WORKFLOW], "/api/agents": [{ name: "researcher", category: "research", description: "يبحث" }] };

function takenServer() {
  const sent: Record<string, unknown>[] = [];
  const answer = (url: string, options: RequestInit = {}) => {
    if (options.method !== "POST") return Promise.resolve(new Response(JSON.stringify(LISTS[url] || {}), { status: url in LISTS ? 200 : 404 }));
    sent.push(JSON.parse(String(options.body)));
    return Promise.resolve(new Response(JSON.stringify({ detail: TAKEN }), { status: 409 }));
  };
  vi.stubGlobal("fetch", vi.fn(answer));
  return sent;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("a used agent name is reported at the name field and the text stays", async () => {
  const sent = takenServer();
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await user.click(screen.getByText("وكيل جديد"));
  await user.type(screen.getByLabelText("الاسم"), "trip-planner");
  await user.type(screen.getByLabelText("وش يسوي"), "يساعد");
  await user.type(screen.getByLabelText("التعليمات"), "Help.");
  await user.click(screen.getByText("احفظ الوكيل"));
  await screen.findByText(TAKEN);
  const field = screen.getByLabelText("الاسم") as HTMLInputElement;
  expect(field.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBe(TAKEN);
  expect(field.value).toBe("trip-planner");
  expect(sent[0].replace).toBe(false);
});

test("saving an edited workflow asks the server to replace it", async () => {
  const sent = takenServer();
  const user = userEvent.setup();
  renderPage(<WorkflowsPage />, "/workflows");
  await user.click(await screen.findByText("عدّله"));
  await user.click(await screen.findByText("احفظ الورك فلو"));
  await screen.findByText(TAKEN);
  expect(sent[0].replace).toBe(true);
});

test("saving a copy of a workflow never replaces another one", async () => {
  LISTS["/api/workflows"] = [{ ...WORKFLOW, mine: false }];
  const sent = takenServer();
  const user = userEvent.setup();
  renderPage(<WorkflowsPage />, "/workflows");
  await user.click(await screen.findByText("انسخه"));
  await user.click(await screen.findByText("احفظ الورك فلو"));
  await screen.findByText(TAKEN);
  expect(sent[0].replace).toBe(false);
});
