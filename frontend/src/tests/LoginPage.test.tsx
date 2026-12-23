import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "../pages/LoginPage";
import { openPage } from "../api/openPage";
import { fakeServer } from "./pageHelpers";

vi.mock("../api/openPage", () => ({ openPage: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.history.pushState({}, "", "/login");
});

async function signIn() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("البريد الإلكتروني"), "sara@example.com");
  await user.type(screen.getByLabelText("كلمة المرور"), "secret-123");
  await user.click(screen.getByText("المتابعة عبر البريد"));
}

test("switching to register shows the name field", async () => {
  fakeServer({ "/api/auth/options": { google: false } });
  render(<LoginPage />);
  expect(screen.queryByLabelText("الاسم (اختياري)")).toBeNull();
  await userEvent.setup().click(screen.getByText("أنشئ واحد"));
  expect(screen.getByLabelText("الاسم (اختياري)")).toBeTruthy();
  expect(screen.getByLabelText("كلمة المرور").getAttribute("autocomplete")).toBe("new-password");
});

test("a google error in the address is shown", () => {
  fakeServer({});
  window.history.pushState({}, "", "/login?error=google_state");
  render(<LoginPage />);
  expect(screen.getByRole("alert").textContent).toBe("انتهت محاولة الدخول بقوقل، جرّب مرة ثانية.");
});

test("a refused login shows the server reason", async () => {
  const calls = fakeServer({});
  render(<LoginPage />);
  await signIn();
  expect(await screen.findByText("مو موجود")).toBeTruthy();
  expect(calls.some((call) => call.url === "/api/auth/login" && call.method === "POST")).toBe(true);
  expect(openPage).not.toHaveBeenCalled();
});

test("google shows only when it is set up", async () => {
  fakeServer({ "/api/auth/options": { google: true } });
  render(<LoginPage />);
  expect(screen.queryByText("المتابعة عبر قوقل")).toBeNull();
  expect(await screen.findByText("المتابعة عبر قوقل")).toBeTruthy();
});

test("signing in returns to the page you came from", async () => {
  fakeServer({ "/api/auth/login": { email: "sara@example.com" } });
  window.history.pushState({}, "", "/login?next=%2Fknowledge");
  render(<LoginPage />);
  await signIn();
  expect(openPage).toHaveBeenCalledWith("/knowledge");
});

test("the password can be shown and hidden", async () => {
  fakeServer({});
  render(<LoginPage />);
  const field = screen.getByLabelText<HTMLInputElement>("كلمة المرور");
  await userEvent.setup().click(screen.getByRole("button", { name: "أظهر كلمة المرور" }));
  expect(field.type).toBe("text");
  await userEvent.setup().click(screen.getByRole("button", { name: "أخفِ كلمة المرور" }));
  expect(field.type).toBe("password");
});
