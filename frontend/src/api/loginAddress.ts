const CLOSED_PAGES = ["/login", "/api/"];

export function safeNextPage(address: string | null) {
  if (!address || !address.startsWith("/")) return "/";
  const page = new URL(address, window.location.origin);
  const isOutside = page.origin !== window.location.origin;
  if (isOutside || page.pathname.startsWith("//") || CLOSED_PAGES.some((start) => page.pathname.startsWith(start))) return "/";
  return page.pathname + page.search + page.hash;
}

export function loginAddress(page: string) {
  return page === "/" ? "/login" : `/login?next=${encodeURIComponent(page)}`;
}

export function readNextPage() {
  return safeNextPage(new URLSearchParams(window.location.search).get("next"));
}
