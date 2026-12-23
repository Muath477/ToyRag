import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lastSent, openChatScreen, serverMessage } from "./chatScreen";

const picker = () => document.querySelector<HTMLInputElement>("#composer input[type=file]")!;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("an attached file goes with its message, then its chip is gone", async () => {
  await openChatScreen("/", { "/api/chat-files": { id: 12, name: "contract.txt", size: 5, status: "ready" } });
  await userEvent.upload(picker(), new File(["hello"], "contract.txt"));
  await screen.findByLabelText("شيل contract.txt");
  await userEvent.type(screen.getByLabelText("رسالتك"), "لخص الملف{Enter}");
  expect(lastSent()).toMatchObject({ text: "لخص الملف", files: [12] });
  expect(screen.queryByLabelText("شيل contract.txt")).toBeNull();
  serverMessage({ type: "text", text: "الملخص" });
  serverMessage({ type: "done" });
  await userEvent.type(screen.getByLabelText("رسالتك"), "شكراً{Enter}");
  expect(lastSent()).toMatchObject({ files: [] });
});

test("a refused file shows the reason from the server", async () => {
  await openChatScreen("/");
  await userEvent.upload(picker(), new File(["x"], "photo.raw"));
  expect((await screen.findByText(/ما انرفع photo.raw/)).textContent).toContain("مو موجود");
});
