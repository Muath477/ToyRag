import type { ChatItem } from "../chat/chatTypes";

export const SLOW_SECONDS = 15;
export const SLOW_NOTE = "لسه شغّال، الموديل اللي على جهازك ياخذ وقته";

const FINISHED = ["completed", "failed"];

export function workingText(items: ChatItem[]) {
  const last = items[items.length - 1];
  if (last?.kind === "permission" && !last.result) return "";
  if (last?.kind === "tool" && !FINISHED.includes(last.status)) return "يستخدم الأداة";
  if (last?.kind === "reply" && last.writing && last.text) return "يكتب";
  return "يجهّز الرد";
}
