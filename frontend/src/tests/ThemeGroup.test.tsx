import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeGroup from "../components/shell/ThemeGroup";

const CHOICES = [{ id: "a", label: "أول" }, { id: "b", label: "ثاني" }];

afterEach(cleanup);

test("arrow keys move the theme choice and wrap around", async () => {
  const onPick = vi.fn();
  render(<ThemeGroup title="الوضع" choices={CHOICES} first="a" onPick={onPick} />);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(screen.getByText("ثاني"));
  expect(onPick).toHaveBeenLastCalledWith("b");
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByText("أول").getAttribute("aria-checked")).toBe("true");
});
