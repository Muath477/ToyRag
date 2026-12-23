import { loginAddress } from "./loginAddress";
import { openPage } from "./openPage";

const NO_ANSWER = "Toyrag ما رد. تأكد إنه شغال وجرّب مرة ثانية.";

export class ServerError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function readDetail(response: Response) {
  const answer = await response.json().catch(() => null);
  if (typeof answer?.detail === "string" && answer.detail) return answer.detail;
  return `صار خطأ داخل Toyrag (${response.status}). جرّب مرة ثانية.`;
}

async function askServer(url: string, options: RequestInit = {}) {
  const response = await fetch(url, options).catch(() => null);
  if (!response) throw new ServerError(NO_ANSWER, 0);
  const sessionEnded = response.status === 401 && !url.startsWith("/api/auth/");
  if (sessionEnded) openPage(loginAddress(window.location.pathname + window.location.search));
  if (!response.ok) throw new ServerError(await readDetail(response), response.status);
  return response.json().catch(() => ({}));
}

export function getJson<T>(url: string): Promise<T> {
  return askServer(url);
}

export function sendJson<T>(url: string, method: string, body?: unknown): Promise<T> {
  const headers = { "Content-Type": "application/json" };
  return askServer(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

export function sendForm<T>(url: string, form: FormData): Promise<T> {
  return askServer(url, { method: "POST", body: form });
}

export function shouldRetry(failedTimes: number, problem: Error) {
  const isRefused = problem instanceof ServerError && problem.status >= 400 && problem.status < 500;
  return !isRefused && failedTimes < 2;
}
