import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { openChatScreen } from "./chatScreen";
import { FakeSocket } from "./fakeSocket";

const QUESTION = { role: "user", text: "سؤال طويل" };

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("coming back to a running chat shows the working row, then the reply", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const answers: Record<string, unknown> = { "/api/chats/5/messages": [QUESTION], "/api/chats/5/running": { running: true } };
  const { fakeServer } = await import("./pageHelpers");
  await openChatScreen("/c/5", answers);
  expect(await screen.findByTestId("working-row")).toBeTruthy();
  await userEvent.type(screen.getByLabelText("رسالتك"), "ثاني{Enter}");
  expect(FakeSocket.last!.sent).toEqual([]);
  fakeServer({ "/api/chats/5/messages": [QUESTION, { role: "assistant", text: "وصل الجواب" }], "/api/chats/5/running": { running: false } });
  await act(() => vi.advanceTimersByTimeAsync(2100));
  expect(screen.getAllByText("وصل الجواب").length).toBeGreaterThan(0);
  expect(screen.queryByTestId("working-row")).toBeNull();
});

test("a saved chat that is not running opens ready", async () => {
  await openChatScreen("/c/5", { "/api/chats/5/messages": [QUESTION], "/api/chats/5/running": { running: false } });
  expect(await screen.findByText("سؤال طويل")).toBeTruthy();
  expect(screen.queryByTestId("working-row")).toBeNull();
});
