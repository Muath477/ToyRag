import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PermissionCard from "../components/chat/PermissionCard";

const OPTIONS = [
  { id: "a", kind: "allow_always", name: "Always" },
  { id: "o", kind: "allow_once", name: "Once" },
  { id: "r", kind: "reject_once", name: "Reject" },
];
const ITEM = { kind: "permission" as const, id: "p1", requestId: "r1", title: "write", input: "rm -rf", options: OPTIONS, result: "", hiddenCharacters: 0 };

afterEach(cleanup);

test("allow once comes first as the main button, and always says it covers all chats", () => {
  render(<PermissionCard item={ITEM} onAnswer={vi.fn()} />);
  const buttons = screen.getAllByRole("button");
  expect(buttons.map((button) => button.textContent)).toEqual(["اسمح هالمرة", "اسمح دايماً في كل المحادثات", "ارفض"]);
  expect(buttons.map((button) => button.dataset.kind)).toEqual(["allow_once", "allow_always", "reject_once"]);
});

test("a cut command says how much is hidden", () => {
  render(<PermissionCard item={{ ...ITEM, hiddenCharacters: 3200 }} onAnswer={vi.fn()} />);
  expect(screen.getByText(/3200 حرف/)).toBeTruthy();
});

test("answering keeps the focus on the card", async () => {
  render(<PermissionCard item={ITEM} onAnswer={vi.fn()} />);
  await userEvent.click(screen.getByText("اسمح هالمرة"));
  expect(document.activeElement).toBe(screen.getByRole("group"));
});
