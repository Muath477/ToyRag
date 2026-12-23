import type { ListedChat } from "../api/chatList";
import { DAY_GROUPS } from "../words/chatListWords";

export type ChatDay = { title: string; chats: ListedChat[] };

function daysBefore(now: Date, days: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days).getTime();
}

function dayTitle(chat: ListedChat, now: Date) {
  const time = chat.updatedAt * 1000;
  if (time >= daysBefore(now, 0)) return DAY_GROUPS.today;
  if (time >= daysBefore(now, 1)) return DAY_GROUPS.yesterday;
  if (time >= daysBefore(now, 7)) return DAY_GROUPS.week;
  return DAY_GROUPS.older;
}

export function groupByDay(chats: ListedChat[], now: Date): ChatDay[] {
  return Object.values(DAY_GROUPS)
    .map((title) => ({ title, chats: chats.filter((chat) => dayTitle(chat, now) === title) }))
    .filter((day) => day.chats.length > 0);
}
