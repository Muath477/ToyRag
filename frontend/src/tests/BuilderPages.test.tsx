import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AgentsPage from "../pages/AgentsPage";
import WorkflowsPage from "../pages/WorkflowsPage";
import { fakeServer, renderPage } from "./pageHelpers";

const AGENT = { name: "trip-planner", description: "يرتب رحلة", tools: ["web"], instructions: "Plan trips." };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("editing an agent fills the form with its details", async () => {
  fakeServer({ "/api/my-agents": [AGENT] });
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await user.click(await screen.findByText("عدّله"));
  expect((screen.getByLabelText("الاسم") as HTMLInputElement).value).toBe("trip-planner");
  expect((screen.getByLabelText("ويب") as HTMLInputElement).checked).toBe(true);
});

test("a new agent with no tools is saved with none", async () => {
  const calls = fakeServer({ "/api/my-agents": [], "/api/agents": [], "POST /api/agents": { name: "helper" } });
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await user.click(screen.getByText("وكيل جديد"));
  await user.type(screen.getByLabelText("الاسم"), "helper");
  await user.type(screen.getByLabelText("وش يسوي"), "يساعد");
  await user.type(screen.getByLabelText("التعليمات"), "Help.");
  await user.click(screen.getByText("احفظ الوكيل"));
  const sent = calls.find((call) => call.method === "POST");
  expect(JSON.parse(sent?.body || "{}").tools).toEqual(["none"]);
  expect(await screen.findByText("حفظت @helper. تلقاه في قائمة @ بالمحادثة.")).toBeTruthy();
});

test("copying a ready workflow keeps its steps and adds -mine", async () => {
  const ready = { name: "report", description: "تقرير", steps: [{ agent: "researcher", model: "", mcp: [], task: "ابحث" }], mine: false };
  fakeServer({ "/api/workflows": [ready], "/api/agents": [{ name: "researcher" }], "/api/models": [], "/api/mcp-servers": [] });
  const user = userEvent.setup();
  renderPage(<WorkflowsPage />, "/workflows");
  await user.click(await screen.findByText("انسخه"));
  expect((await screen.findByLabelText("الاسم") as HTMLInputElement).value).toBe("report-mine");
  expect((screen.getByLabelText("وش دورها") as HTMLInputElement).value).toBe("ابحث");
});
