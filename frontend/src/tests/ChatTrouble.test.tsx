import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { openChatScreen, serverMessage } from "./chatScreen";
import { FakeSocket } from "./fakeSocket";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("a drop before the first question shows no time in the meter", async () => {
  await openChatScreen("/");
  act(() => FakeSocket.last!.drop());
  expect(document.querySelector(".run-rate")!.textContent).toBe("");
});

test("an expired session goes to the login page, keeps the draft and stops reconnecting", async () => {
  await openChatScreen("/");
  await userEvent.type(screen.getByLabelText("رسالتك"), "كلام ما أبيه يضيع");
  const assign = vi.fn();
  vi.stubGlobal("location", { assign, protocol: "http:", host: "localhost" });
  vi.useFakeTimers();
  const closed = FakeSocket.last;
  act(() => closed!.drop(4401));
  act(() => { vi.advanceTimersByTime(5000); });
  expect(assign).toHaveBeenCalledWith("/login");
  expect(FakeSocket.last).toBe(closed);
  expect(sessionStorage.getItem("toyrag-draft")).toBe("كلام ما أبيه يضيع");
});

test("the finished reply is announced once, not word by word", async () => {
  await openChatScreen("/");
  await userEvent.type(screen.getByLabelText("رسالتك"), "هلا{Enter}");
  serverMessage({ type: "text", text: "أهلاً " });
  const news = document.querySelector(".chat-news")!;
  expect(document.querySelector("#message-list")!.hasAttribute("aria-live")).toBe(false);
  expect(news.textContent).toBe("");
  serverMessage({ type: "text", text: "فيك" });
  serverMessage({ type: "done" });
  expect(news.textContent).toBe("أهلاً فيك");
});

test("sending without a model says what to do and keeps the words", async () => {
  await openChatScreen("/", { "/api/models": [] }).catch(() => null);
  await userEvent.type(screen.getByLabelText("رسالتك"), "مرحبا{Enter}");
  expect((await screen.findAllByText(/ما عندك موديل جاهز/)).length).toBeGreaterThan(0);
  expect(screen.getByLabelText<HTMLTextAreaElement>("رسالتك").value).toBe("مرحبا");
});
