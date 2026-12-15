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
  expect(await screen.findByText("رفعت plan.md.")).toBeTruthy();
});

test("the search box shows what the model would read", async () => {
  fakeServer({ "/api/collections": [], "/api/knowledge/search": [FOUND] });
  const user = userEvent.setup();
  renderPage(<KnowledgePage />, "/knowledge");
  await user.type(screen.getByLabelText("سؤالك"), "موعد الرحلة");
  await user.click(screen.getByText("ابحث"));
  expect(await screen.findByText("موعد الرحلة يوم الخميس")).toBeTruthy();
});
