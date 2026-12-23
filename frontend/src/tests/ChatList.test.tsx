import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AppShell from "../components/shell/AppShell";
import { fakeServer, renderPage } from "./pageHelpers";

const NOW = Date.now() / 1000;
const CHATS = [
  { id: 3, title: "خطة أحمد", updatedAt: NOW },
  { id: 2, title: "رحلة جدة", updatedAt: NOW },
  { id: 1, title: "كود قديم", updatedAt: 1000 },
];

function openList(answers: Record<string, unknown> = {}) {
  const calls = fakeServer({ "/api/chats": CHATS, ...answers });
  renderPage(<AppShell title="المحادثة">الصفحة</AppShell>);
  return calls;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the list shows day headings and the search ignores hamza", async () => {
  openList();
  expect(await screen.findByRole("heading", { name: "اليوم" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "أقدم" })).toBeTruthy();
  await userEvent.type(screen.getByRole("searchbox"), "احمد");
  expect(screen.getByText("خطة أحمد")).toBeTruthy();
  expect(screen.queryByText("رحلة جدة")).toBeNull();
  await userEvent.keyboard("{Escape}");
  expect(screen.getByText("رحلة جدة")).toBeTruthy();
});

test("a search with no match can be cleared", async () => {
  openList();
  await userEvent.type(await screen.findByRole("searchbox"), "زززز");
  expect(screen.getByText("ما لقيت محادثة بهذا الاسم.")).toBeTruthy();
  await userEvent.click(screen.getByText("امسح البحث"));
  expect(screen.getByText("خطة أحمد")).toBeTruthy();
});

test("a chat is renamed in place with the keyboard", async () => {
  const chats = CHATS.map((chat) => ({ ...chat }));
  const calls = openList({ "/api/chats": chats, "/api/chats/2": { id: 2, title: "سفرة أبها" } });
  await userEvent.click(await screen.findByLabelText("غيّر اسم محادثة رحلة جدة"));
  chats[1].title = "سفرة أبها";
  await userEvent.keyboard("سفرة أبها{Enter}");
  expect(await screen.findByText("سفرة أبها")).toBeTruthy();
  const sent = calls.find((call) => call.method === "PATCH");
  expect(sent).toMatchObject({ url: "/api/chats/2", body: JSON.stringify({ title: "سفرة أبها" }) });
  expect(document.activeElement?.getAttribute("aria-label")).toBe("غيّر اسم محادثة سفرة أبها");
});

test("escape keeps the old name and a refused name says why", async () => {
  const calls = openList();
  await userEvent.click(await screen.findByLabelText("غيّر اسم محادثة رحلة جدة"));
  await userEvent.keyboard("جديد{Escape}");
  expect(calls.some((call) => call.method === "PATCH")).toBe(false);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("غيّر اسم محادثة رحلة جدة");
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("جديد{Enter}");
  expect((await screen.findByRole("alert")).textContent).toBe("مو موجود");
});

test("deleting asks first and moves focus to the next chat", async () => {
  const calls = openList({ "/api/chats/3": { deleted: 3 } });
  await userEvent.click(await screen.findByLabelText("احذف محادثة خطة أحمد"));
  await userEvent.click(screen.getByText("خلها"));
  expect(document.activeElement?.getAttribute("aria-label")).toBe("احذف محادثة خطة أحمد");
  await userEvent.keyboard("{Enter}");
  await userEvent.click(screen.getByText("احذف المحادثة"));
  await waitFor(() => expect(document.activeElement?.textContent).toBe("رحلة جدة"));
  expect(calls.filter((call) => call.method === "DELETE").map((call) => call.url)).toEqual(["/api/chats/3"]);
});

test("a failed delete keeps the question and says why", async () => {
  openList();
  await userEvent.click(await screen.findByLabelText("احذف محادثة خطة أحمد"));
  await userEvent.click(screen.getByText("احذف المحادثة"));
  expect((await screen.findByRole("alert")).textContent).toBe("مو موجود");
  expect(screen.getByText("خلها")).toBeTruthy();
});

test("a list that fails to load says so and retries", async () => {
  fakeServer({});
  renderPage(<AppShell title="المحادثة">الصفحة</AppShell>);
  expect(await screen.findByText("ما قدرت أجيب محادثاتك.")).toBeTruthy();
  fakeServer({ "/api/chats": CHATS });
  await userEvent.click(screen.getByText("جرّب مرة ثانية"));
  expect(await screen.findByText("خطة أحمد")).toBeTruthy();
});
