import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppShell from "../components/shell/AppShell";
import { fakeServer } from "./pageHelpers";

const CHATS = [{ id: 5, title: "رحلة جدة", updatedAt: 1000 }];

function openAt(path: string, isNarrow: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: isNarrow, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  fakeServer({ "/api/chats": CHATS });
  const page = <AppShell title="صفحة"><button type="button">زر الصفحة</button></AppShell>;
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          {["/", "/c/:chatId", "/agents", "/settings"].map((address) => <Route key={address} path={address} element={page} />)}
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const sidebarState = () => document.documentElement.dataset.sidebar;
const isPageBlocked = () => screen.getByText("زر الصفحة").closest("main")!.hasAttribute("inert");

async function openDrawer() {
  await userEvent.click(screen.getByLabelText("افتح القائمة"));
  expect(sidebarState()).toBe("open");
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the phone drawer starts closed, takes focus and blocks the page", async () => {
  openAt("/", true);
  expect(sidebarState()).toBe("closed");
  await openDrawer();
  expect(isPageBlocked()).toBe(true);
  expect(screen.getByRole("dialog", { name: "القائمة" })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText("سكّر القائمة"));
});

test("escape and the backdrop close the drawer and give focus back", async () => {
  openAt("/", true);
  await openDrawer();
  await userEvent.keyboard("{Escape}");
  expect(sidebarState()).toBe("closed");
  expect(isPageBlocked()).toBe(false);
  expect(document.activeElement).toBe(screen.getByLabelText("افتح القائمة"));
  await openDrawer();
  await userEvent.click(document.querySelector(".sidebar-scrim")!);
  expect(sidebarState()).toBe("closed");
});

test("choosing a chat or the current link closes the drawer", async () => {
  openAt("/", true);
  await openDrawer();
  await userEvent.click(await screen.findByText("رحلة جدة"));
  expect(sidebarState()).toBe("closed");
  await openDrawer();
  await userEvent.click(screen.getByText("المحادثة"));
  expect(sidebarState()).toBe("closed");
});

test("escape in a rename box does not close the drawer", async () => {
  openAt("/", true);
  await openDrawer();
  await userEvent.click(await screen.findByLabelText("غيّر اسم محادثة رحلة جدة"));
  await userEvent.keyboard("{Escape}");
  expect(sidebarState()).toBe("open");
});

test("a wide screen remembers a closed menu and never blocks the page", async () => {
  openAt("/", false);
  expect(isPageBlocked()).toBe(false);
  await userEvent.click(screen.getByLabelText("سكّر القائمة"));
  expect(localStorage.getItem("toyrag-sidebar")).toBe("closed");
  cleanup();
  openAt("/agents", false);
  expect(sidebarState()).toBe("closed");
});

test("the chat link goes back to the open chat", async () => {
  openAt("/c/5", false);
  await userEvent.click(screen.getByText("الوكلاء"));
  expect(screen.getByText("المحادثة").getAttribute("href")).toBe("/c/5");
  await userEvent.click(screen.getByText("المحادثة"));
  expect((await screen.findByText("رحلة جدة")).closest("a")!.getAttribute("aria-current")).toBe("page");
});

test("the menu behind the settings window cannot be reached", () => {
  openAt("/settings", false);
  expect(document.getElementById("sidebar")!.hasAttribute("inert")).toBe(true);
});
