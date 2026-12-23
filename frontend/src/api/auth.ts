import type { LoginMode } from "../words/loginWords";
import { getJson, sendJson } from "./client";

export type LoginFields = { name: string; email: string; password: string };
export type LoginOptions = { google: boolean };

export function sendLogin(mode: LoginMode, fields: LoginFields) {
  return sendJson(`/api/auth/${mode}`, "POST", fields);
}

export function getLoginOptions() {
  return getJson<LoginOptions>("/api/auth/options");
}
