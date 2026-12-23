import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Markdown from "../components/markdown/Markdown";

const REPLY = "Python لغة سهلة، وهذا مثال:\n\n```python\ndef add(a, b):\n    return a + b\n```\n\n| الوظيفة | الحجم |\n|---|---|\n| جمع | 2 |";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("a code block reads left to right and copies only the code", async () => {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  const { container } = render(<Markdown text={REPLY} />);
  expect(container.querySelector(".code-block")!.getAttribute("dir")).toBe("ltr");
  expect(screen.getByText("python")).toBeTruthy();
  await user.click(screen.getByText("نسخ"));
  expect(writeText).toHaveBeenCalledWith("def add(a, b):\n    return a + b");
});

test("an Arabic reply that opens with an English word still reads right to left", () => {
  const { container } = render(<Markdown text={REPLY} />);
  expect((container.firstChild as HTMLElement).dir).toBe("rtl");
  cleanup();
  const english = render(<Markdown text="Hello, the Arabic word is سلام and that is all" />);
  expect((english.container.firstChild as HTMLElement).dir).toBe("ltr");
});
