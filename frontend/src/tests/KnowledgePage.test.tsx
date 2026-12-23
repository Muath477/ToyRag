import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import KnowledgePage from "../pages/KnowledgePage";
import { fakeServer, renderPage } from "./pageHelpers";

const TRIPS = { id: 1, name: "رحلات", fileCount: 1 };
const NOTES = { id: 5, name: "notes.md", size: 2048, status: "ready" };
const FOUND = { chunkId: 9, title: "notes.md", kind: "file", text: "موعد الرحلة يوم الخميس" };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the first collection opens with its files and status", async () => {
  fakeServer({ "/api/collections": [TRIPS], "/api/collections/1/files": [NOTES] });
  renderPage(<KnowledgePage />, "/knowledge");
  expect(await screen.findByText("notes.md")).toBeTruthy();
  expect(screen.getByText("جاهز للبحث")).toBeTruthy();
  expect(screen.getByText("2 كيلو")).toBeTruthy();
});

test("choosing a file uploads it to the open collection", async () => {
  const calls = fakeServer({ "/api/collections": [TRIPS], "/api/collections/1/files": [] });
  const user = userEvent.setup();
  renderPage(<KnowledgePage />, "/knowledge");
  await screen.findByText("المجموعة فاضية. ارفع أول ملف.");
  const picker = document.querySelector<HTMLInputElement>(".file-drop input")!;
  await user.upload(picker, new File(["# hi"], "plan.md", { type: "text/markdown" }));
  expect(calls.some((call) => call.method === "POST" && call.url === "/api/collections/1/files")).toBe(true);
  expect(await screen.findByText("ارتفع 1 من 1.")).toBeTruthy();
});

test("the search box shows what the model would read", async () => {
  fakeServer({ "/api/collections": [], "/api/knowledge/search": [FOUND] });
  const user = userEvent.setup();
  renderPage(<KnowledgePage />, "/knowledge");
  await user.type(screen.getByLabelText("سؤالك"), "موعد الرحلة");
  await user.click(screen.getByText("ابحث"));
  expect(await screen.findByText("موعد الرحلة يوم الخميس")).toBeTruthy();
});

test("PDF and Word files can be chosen", async () => {
  fakeServer({ "/api/collections": [TRIPS], "/api/collections/1/files": [] });
  renderPage(<KnowledgePage />, "/knowledge");
  await screen.findByText("المجموعة فاضية. ارفع أول ملف.");
  const accepted = document.querySelector<HTMLInputElement>(".file-drop input")!.accept.split(",");
  expect(accepted).toEqual(expect.arrayContaining([".pdf", ".docx"]));
});

test("a refused file stays on the screen with the server reason", async () => {
  fakeServer({ "/api/collections": [TRIPS], "/api/collections/1/files": [] });
  const answer = globalThis.fetch;
  const refuse = () => Promise.resolve(new Response(JSON.stringify({ detail: "الملف فاضي." }), { status: 400 }));
  vi.stubGlobal("fetch", (url: string, options?: RequestInit) => (options?.method === "POST" ? refuse() : answer(url, options)));
  renderPage(<KnowledgePage />, "/knowledge");
  await screen.findByText("المجموعة فاضية. ارفع أول ملف.");
  await userEvent.setup().upload(document.querySelector<HTMLInputElement>(".file-drop input")!, new File([""], "empty.txt"));
  expect(await screen.findByText("الملف فاضي.")).toBeTruthy();
  expect(screen.getByText("ارتفع 0 من 1.")).toBeTruthy();
});

test("deleting a collection asks first", async () => {
  const calls = fakeServer({ "/api/collections": [TRIPS], "/api/collections/1/files": [NOTES], "/api/collections/1": {} });
  const user = userEvent.setup();
  renderPage(<KnowledgePage />, "/knowledge");
  await user.click(await screen.findByText("احذف المجموعة"));
  expect(screen.getByText("تحذف المجموعة وكل اللي فيها (ملف واحد)؟ ما تقدر ترجّعها.")).toBeTruthy();
  expect(calls.some((call) => call.method === "DELETE")).toBe(false);
  await user.click(screen.getByText("إي، احذفها"));
  expect(calls.some((call) => call.method === "DELETE" && call.url === "/api/collections/1")).toBe(true);
  expect(await screen.findByText("حذفت مجموعة رحلات.")).toBeTruthy();
});

test("a failed load is not shown as an empty page, and can be retried", async () => {
  fakeServer({ "/api/chats": [] });
  renderPage(<KnowledgePage />, "/knowledge");
  const retry = await screen.findByText("جرّب مرة ثانية");
  expect(screen.queryByText(/ما عندك مجموعات/)).toBeNull();
  fakeServer({ "/api/collections": [TRIPS], "/api/collections/1/files": [NOTES] });
  await userEvent.setup().click(retry);
  expect(await screen.findByText("notes.md")).toBeTruthy();
});

test("a failed search says so", async () => {
  fakeServer({ "/api/collections": [] });
  const user = userEvent.setup();
  renderPage(<KnowledgePage />, "/knowledge");
  await user.type(screen.getByLabelText("سؤالك"), "موعد");
  await user.click(screen.getByText("ابحث"));
  expect(await screen.findByText("ما قدرت أبحث: مو موجود")).toBeTruthy();
});
