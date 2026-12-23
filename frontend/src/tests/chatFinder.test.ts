import { expect, test } from "vitest";
import { groupByDay } from "../helpers/chatDays";
import { findChats } from "../helpers/findChats";
import { countChats } from "../words/chatListWords";

const NOW = new Date(2026, 11, 22, 9, 30);

function chatAt(id: number, day: number, hour = 12) {
  return { id, title: `محادثة ${id}`, updatedAt: new Date(2026, 11, day, hour).getTime() / 1000 };
}

test.each([
  ["احمد", "خطة أحمد"],
  ["إدارة", "اداره المشروع"],
  ["مستشفي", "حجز مستشفى"],
  ["مدرسه", "جدول المَدْرَسة"],
  ["readme", "ترجمة README"],
])("searching %s finds %s", (typed, title) => {
  expect(findChats([{ title }, { title: "شي ثاني" }], typed)).toEqual([{ title }]);
});

test("an empty search keeps every chat", () => {
  expect(findChats([{ title: "أ" }, { title: "ب" }], "  ")).toHaveLength(2);
});

test("chats are grouped by the day they were last used", () => {
  const chats = [chatAt(1, 22, 1), chatAt(2, 21, 23), chatAt(3, 20), chatAt(4, 15), chatAt(5, 14)];
  const days = groupByDay(chats, NOW).map((day) => [day.title, day.chats.map((chat) => chat.id)]);
  expect(days).toEqual([["اليوم", [1]], ["أمس", [2]], ["آخر 7 أيام", [3, 4]], ["أقدم", [5]]]);
});

test("the chat count follows Arabic number rules", () => {
  expect([2, 5, 11].map(countChats)).toEqual(["محادثتين", "5 محادثات", "11 محادثة"]);
});
