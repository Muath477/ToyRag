import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AgentsPage from "../pages/AgentsPage";
import { fakeServer, renderPage } from "./pageHelpers";

const MINE = { name: "trip-planner", description: "يرتب رحلة", tools: ["web"], instructions: "Plan trips." };
const READY = [
  { name: "css-fixer", category: "web", description: "يصلح مشكلة CSS" },
  { name: "logo-brief-writer", category: "design", description: "يكتب موجز شعار" },
  { name: "trip-planner", category: "mine", description: "يرتب رحلة" },
];
const SERVER = { "/api/my-agents": [MINE], "/api/agents": READY };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function findGallery() {
  return within(await screen.findByRole("region", { name: "وكلاء جاهزين" }));
}

test("ready agents show with a link that opens the chat with them", async () => {
  fakeServer(SERVER);
  renderPage(<AgentsPage />, "/agents");
  const link = await screen.findByRole("link", { name: "جرّب css-fixer" });
  expect(link.getAttribute("href")).toBe("/?use=%40css-fixer");
  expect((await findGallery()).queryByText("@trip-planner")).toBeNull();
});

test("the gallery is searched in Arabic and filtered by category", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await screen.findByText("@css-fixer");
  await user.type(screen.getByRole("searchbox"), "شعار");
  expect(screen.queryByText("@css-fixer")).toBeNull();
  expect(screen.getByText("@logo-brief-writer")).toBeTruthy();
  await user.clear(screen.getByRole("searchbox"));
  await user.click(screen.getByRole("button", { name: "الويب" }));
  expect(screen.queryByText("@logo-brief-writer")).toBeNull();
  expect(screen.getByText("@css-fixer")).toBeTruthy();
});

test("a failed load says so and offers a retry", async () => {
  fakeServer({});
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await waitFor(() => expect(screen.getAllByText("جرّب مرة ثانية")).toHaveLength(2));
  const buttons = screen.getAllByText("جرّب مرة ثانية");
  expect(screen.queryByText(/ما سويت وكيل/)).toBeNull();
  fakeServer(SERVER);
  for (const button of buttons) await user.click(button);
  expect(await screen.findByText("@css-fixer")).toBeTruthy();
});

test("deleting asks first and reports a failure honestly", async () => {
  const calls = fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await user.click(await screen.findByRole("button", { name: "احذف الوكيل trip-planner" }));
  expect(calls.some((call) => call.method === "DELETE")).toBe(false);
  await user.click(screen.getByRole("button", { name: "احذفه" }));
  expect(await screen.findByText("ما انحذف trip-planner: مو موجود")).toBeTruthy();
  expect(screen.queryByText("حذفت trip-planner.")).toBeNull();
});

test("a new agent form is empty after an edit was cancelled", async () => {
  fakeServer(SERVER);
  const user = userEvent.setup();
  renderPage(<AgentsPage />, "/agents");
  await user.click(await screen.findByText("عدّله"));
  expect(screen.getByRole("heading", { name: "تعدّل trip-planner" })).toBeTruthy();
  expect((screen.getByLabelText("الاسم") as HTMLInputElement).readOnly).toBe(true);
  await user.click(screen.getByText("إلغاء"));
  await user.click(screen.getByText("وكيل جديد"));
  expect((screen.getByLabelText("الاسم") as HTMLInputElement).value).toBe("");
});
