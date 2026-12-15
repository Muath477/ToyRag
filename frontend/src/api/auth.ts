import { SEND_FALLBACK, type LoginMode } from "../words/loginWords";

export type LoginFields = { name: string; email: string; password: string };

async function readProblem(response: Response | null) {
  const answer = response ? await response.json().catch(() => ({})) : {};
  return typeof answer.detail === "string" ? answer.detail : SEND_FALLBACK;
}

export async function sendLogin(mode: LoginMode, fields: LoginFields) {
  const response = await fetch(`/api/auth/${mode}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).catch(() => null);
  if (response && response.ok) {
    return "";
  }
  return readProblem(response);
}
