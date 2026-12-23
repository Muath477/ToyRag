import { expect, test } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useStickToEnd } from "../hooks/useStickToEnd";

class FakeBox {
  scrollHeight = 1000;
  clientHeight = 400;
  top = 0;

  get scrollTop() {
    return this.top;
  }

  set scrollTop(wanted: number) {
    this.top = Math.min(wanted, this.scrollHeight - this.clientHeight);
  }
}

function openBox() {
  const box = new FakeBox();
  const hook = renderHook(({ asked }) => useStickToEnd(asked), { initialProps: { asked: "" } });
  hook.result.current.list.current = box as unknown as HTMLElement;
  hook.rerender({ asked: "q1" });
  return { box, hook };
}

test("text that lands before the scroll event does not stop the following", () => {
  const { box, hook } = openBox();
  box.scrollTop = 600;
  box.scrollHeight = 1500;
  act(() => hook.result.current.watchScroll());
  hook.rerender({ asked: "q1" });
  expect(box.scrollTop).toBe(1100);
});

test("scrolling up stops the following and offers the way back", () => {
  const { box, hook } = openBox();
  act(() => { box.scrollTop = 200; hook.result.current.watchScroll(); });
  box.scrollHeight = 2000;
  hook.rerender({ asked: "q1" });
  expect(box.scrollTop).toBe(200);
  expect(hook.result.current.behind).toBe(true);
  act(() => hook.result.current.goToEnd());
  expect(box.scrollTop).toBe(1600);
  expect(hook.result.current.behind).toBe(false);
});

test("a new question goes to the end again", () => {
  const { box, hook } = openBox();
  act(() => { box.scrollTop = 200; hook.result.current.watchScroll(); });
  hook.rerender({ asked: "q2" });
  expect(box.scrollTop).toBe(600);
});
