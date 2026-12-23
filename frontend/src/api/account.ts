import { getJson, sendJson } from "./client";

export type Account = { name: string; email: string };

export function getAccount() {
  return getJson<Account>("/api/auth/me");
}

export async function logOut() {
  await sendJson("/api/auth/logout", "POST").catch(() => null);
  sessionStorage.clear();
  window.location.assign("/login");
}
