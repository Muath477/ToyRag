const NO_ANSWER = "Toyrag ما رد. تأكد إنه شغال وجرّب مرة ثانية.";

async function readDetail(response: Response) {
  const answer = await response.json().catch(() => ({}));
  return typeof answer.detail === "string" ? answer.detail : NO_ANSWER;
}

async function askServer(url: string, options: RequestInit = {}) {
  const response = await fetch(url, options).catch(() => null);
  if (!response) throw new Error(NO_ANSWER);
  if (!response.ok) throw new Error(await readDetail(response));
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
