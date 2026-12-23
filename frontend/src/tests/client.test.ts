import { afterEach, expect, test, vi } from "vitest";
import { getJson, ServerError } from "../api/client";
import { loginAddress, safeNextPage } from "../api/loginAddress";
import { openPage } from "../api/openPage";

vi.mock("../api/openPage", () => ({ openPage: vi.fn() }));

function answerWith(status: number, body: string) {
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(body, { status }))));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.history.pushState({}, "", "/");
});

test("an expired session goes to login and remembers the page", async () => {
  window.history.pushState({}, "", "/knowledge?open=2");
  answerWith(401, JSON.stringify({ detail: "سجّل دخولك أول" }));
  await expect(getJson("/api/collections")).rejects.toThrow("سجّل دخولك أول");
  expect(openPage).toHaveBeenCalledWith("/login?next=%2Fknowledge%3Fopen%3D2");
});

test("a 401 from the login addresses stays on the page", async () => {
  answerWith(401, JSON.stringify({ detail: "كلمة المرور غلط" }));
  await expect(getJson("/api/auth/me")).rejects.toThrow("كلمة المرور غلط");
  expect(openPage).not.toHaveBeenCalled();
});

test("a refused setting shows the server text and its status", async () => {
  answerWith(403, JSON.stringify({ detail: "هذا الإعداد لصاحب الجهاز بس." }));
  const problem = await getJson("/api/mcp-servers").catch((error: ServerError) => error) as ServerError;
  expect(problem).toBeInstanceOf(ServerError);
  expect([problem.status, problem.message]).toEqual([403, "هذا الإعداد لصاحب الجهاز بس."]);
});

test("a server error without a reason is not called a dead server", async () => {
  answerWith(500, "Internal Server Error");
  await expect(getJson("/api/collections")).rejects.toThrow("صار خطأ داخل Toyrag (500). جرّب مرة ثانية.");
});

test("only pages of this site are opened after login", () => {
  expect(safeNextPage("/c/7?x=1#end")).toBe("/c/7?x=1#end");
  const outside = ["https://evil.test/a", "//evil.test", "/\\evil.test", "/\t/evil.test", "javascript:alert(1)", "/login?next=/a", "/api/auth/logout", "", null];
  outside.forEach((address) => expect(safeNextPage(address)).toBe("/"));
});

test("the home page needs no next address", () => {
  expect(loginAddress("/")).toBe("/login");
});
