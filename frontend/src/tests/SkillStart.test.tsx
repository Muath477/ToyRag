import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChatPage from "../pages/ChatPage";
import { fakeServer, renderPage } from "./pageHelpers";
import { useFakeSocket } from "./fakeSocket";

const SERVER = {
  "/api/models": [], "/api/skills": [], "/api/workflows": [], "/api/chats": [],
  "/api/agents": [{ name: "design-critic", category: "design", description: "يراجع شاشة" }],
};

beforeEach(() => {
  localStorage.clear();
  useFakeSocket();
  fakeServer(SERVER);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("opening the chat with a skill puts its chip in the box", async () => {
  renderPage(<ChatPage />, "/?use=%2Fwriter%3Adraft");
  expect((await screen.findByLabelText("شيل السكل")).textContent).toBe("/writer:draft ×");
});

test("picking an agent after other words keeps the message", async () => {
  const user = userEvent.setup();
  renderPage(<ChatPage />, "/");
  await user.type(screen.getByLabelText("رسالتك"), "راجع الشاشة @تصميم");
  await user.click(await screen.findByText("@design-critic"));
  expect((screen.getByLabelText("رسالتك") as HTMLTextAreaElement).value).toBe("راجع الشاشة ");
  expect(screen.getByLabelText("شيل design-critic")).toBeTruthy();
});
