import { afterEach, expect, test, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import McpPage from "../pages/McpPage";
import { fakeServer, renderPage } from "./pageHelpers";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("saved servers are listed with their address", async () => {
  fakeServer({ "/api/mcp-servers": [{ name: "github", url: "https://example.com/mcp" }] });
  renderPage(<McpPage />, "/mcp");
  expect(await screen.findByText("https://example.com/mcp")).toBeTruthy();
});

test("a command server is sent as a command", async () => {
  const calls = fakeServer({ "/api/mcp-servers": [] });
  const user = userEvent.setup();
  renderPage(<McpPage />, "/mcp");
  await user.type(screen.getByLabelText("الاسم"), "files");
  await user.selectOptions(screen.getByLabelText("نوعه"), "command");
  await user.type(screen.getByLabelText("الأمر"), "npx -y files-mcp");
  await user.click(screen.getByText("أضف السيرفر"));
  const sent = calls.find((call) => call.method === "POST");
  expect(sent?.body).toBe(JSON.stringify({ name: "files", command: "npx -y files-mcp" }));
});
