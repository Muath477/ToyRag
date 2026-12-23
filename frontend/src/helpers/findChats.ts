import { searchText } from "./plainArabic";

export function findChats<Chat extends { title: string }>(chats: Chat[], typed: string) {
  const wanted = searchText(typed);
  if (!wanted) return chats;
  return chats.filter((chat) => searchText(chat.title).includes(wanted));
}
