import type { ReactNode } from "react";
import { configure, render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";

configure({ defaultIgnore: "script, style, .chat-news" });

export function renderPage(page: ReactNode, path = "/") {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
    </QueryClientProvider>,
  );
}

export function fakeServer(answers: Record<string, unknown>) {
  const calls: { url: string; method: string; body: string }[] = [];
  const answer = (url: string, options: RequestInit = {}) => {
    calls.push({ url, method: options.method || "GET", body: String(options.body || "") });
    const address = url.split("?")[0];
    const path = `${options.method} ${address}` in answers ? `${options.method} ${address}` : address;
    const found = path in answers;
    const reply = new Response(JSON.stringify(found ? answers[path] : { detail: "مو موجود" }), { status: found ? 200 : 404 });
    return Promise.resolve(reply);
  };
  vi.stubGlobal("fetch", vi.fn(answer));
  return calls;
}
