import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "../pages/LoginPage";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.pushState({}, "", "/login");
});

test("switching to register shows the name field", async () => {
  render(<LoginPage />);
  const nameField = screen.getByPlaceholderText("الاسم (اختياري)");
  expect(nameField.hidden).toBe(true);
  await userEvent.setup().click(screen.getByText("أنشئ واحد"));
  expect(nameField.hidden).toBe(false);
  expect(screen.getByText("إنشاء الحساب")).toBeTruthy();
});

test("a google error in the address is shown", () => {
  window.history.pushState({}, "", "/login?error=google_state");
  render(<LoginPage />);
  expect(screen.getByRole("alert").textContent).toBe("انتهت محاولة الدخول بقوقل، جرّب مرة ثانية.");
});

test("a refused login shows the server reason", async () => {
  const refused = new Response(JSON.stringify({ detail: "كلمة المرور غلط" }), { status: 401 });
  const sendSpy = vi.fn().mockResolvedValue(refused);
  vi.stubGlobal("fetch", sendSpy);
  render(<LoginPage />);
  const user = userEvent.setup();
  await user.type(screen.getByPlaceholderText("البريد الإلكتروني"), "muath@example.com");
  await user.type(screen.getByPlaceholderText("كلمة المرور"), "secret-123");
  await user.click(screen.getByText("المتابعة عبر البريد"));
  expect(await screen.findByText("كلمة المرور غلط")).toBeTruthy();
  expect(sendSpy.mock.calls[0][0]).toBe("/api/auth/login");
});
