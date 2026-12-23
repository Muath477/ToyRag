import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import RunMeter from "../components/chat/RunMeter";
import { runLine, contextLine } from "../words/runWords";
import { fakeServer, renderPage } from "./pageHelpers";

const ENGINE = { engine: "hermes", installed: { goose: true, hermes: true }, context: 65536 };
const LOCAL = { id: "qwen3.5:4b", model: "qwen3.5:4b", provider: "ollama", where: "local" };
const AWAY = { id: "openai/gpt-4.1", model: "gpt-4.1", provider: "openai", where: "api" };
const QUIET = { running: false, seconds: 0, letters: 0 };

function model(chosen: object | null) {
  return { chosen, models: [], open: false, setOpen: () => {}, choose: () => {} } as never;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("a local model shows its context and engine", async () => {
  fakeServer({ "/api/engine": ENGINE });
  renderPage(<RunMeter model={model(LOCAL)} run={QUIET} />, "/");
  expect(await screen.findByText("سياق 64K")).toBeTruthy();
  expect(screen.getByText("على جهازك")).toBeTruthy();
  expect(screen.getByText("hermes")).toBeTruthy();
});

test("an API model says the request leaves the laptop", async () => {
  fakeServer({ "/api/engine": ENGINE });
  renderPage(<RunMeter model={model(AWAY)} run={QUIET} />, "/");
  expect(await screen.findByText("يخرج للـ API")).toBeTruthy();
  expect(screen.queryByText("سياق 64K")).toBeNull();
});

test("nothing shows before a model is chosen", () => {
  fakeServer({ "/api/engine": ENGINE });
  const { container } = renderPage(<RunMeter model={model(null)} run={QUIET} />, "/");
  expect(container.querySelector(".run-meter")).toBeNull();
});

test("the run line counts while it answers and totals when it stops", () => {
  expect(runLine({ running: true, seconds: 2, letters: 120 })).toBe("2.0 ث · 60 حرف/ث");
  expect(runLine({ running: false, seconds: 4, letters: 400 })).toBe("4.0 ث · 400 حرف · 100 حرف/ث");
  expect(runLine({ running: true, seconds: 125.4, letters: 250 })).toBe("2 د 5 ث · 2 حرف/ث");
  expect(runLine(QUIET)).toBe("");
});

test("the context line rounds to whole K", () => {
  expect(contextLine(65536)).toBe("سياق 64K");
  expect(contextLine(0)).toBe("");
});
