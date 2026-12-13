import { addBubble } from "/static/message-view.js";
import { showMarkdown } from "/static/markdown-view.js";

export function answerWith(text) {
  return addBubble("assistant", text);
}

export function changeAnswer(bubble, text) {
  bubble.dataset.markdown = text;
  showMarkdown(bubble, text);
}

export async function sendJson(path, method, body) {
  const options = { method: method, headers: { "Content-Type": "application/json" } };
  if (body) {
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options).catch(() => null);
  const answer = response ? await response.json().catch(() => ({})) : {};
  return { ok: Boolean(response && response.ok), status: response ? response.status : 0, answer: answer };
}

export function problemText(result) {
  const detail = result.answer.detail;
  return typeof detail === "string" ? detail : "Toyrag ما رد، تأكد إنه شغال.";
}
