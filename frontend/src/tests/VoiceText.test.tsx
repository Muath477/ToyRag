import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { openChatScreen } from "./chatScreen";

let writeOut: (clip: Blob) => void = () => {};

vi.mock("../helpers/voiceClip", () => ({
  dropClip: () => {},
  recordClip: (_stream: MediaStream, onClip: (clip: Blob) => void) => {
    writeOut = onClip;
    return { stop: () => {} };
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("words typed while recording stay beside the spoken words", async () => {
  await openChatScreen("/", { "/api/voice": { text: "كلام الصوت" } });
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({}) } });
  const box = screen.getByLabelText<HTMLTextAreaElement>("رسالتك");
  await userEvent.type(box, "قديم");
  await userEvent.click(screen.getByLabelText(/سجّل صوتك/));
  await userEvent.type(box, " وجديد");
  await act(async () => writeOut(new Blob(["x"])));
  expect(box.value).toBe("قديم وجديد كلام الصوت");
});
