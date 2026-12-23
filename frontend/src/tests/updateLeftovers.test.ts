import { expect, test } from "vitest";
import { safeNextPage } from "../api/loginAddress";
import { findAutoReplyAsk } from "../asks/autoReplyAsks";
import { findMemoryAsk } from "../asks/memoryAsks";
import { readReplyHours } from "../asks/replyHours";
import { findWhatsAppAsk } from "../asks/whatsappAsks";
import { findReadAsk } from "../asks/whatsappRead";
import { chatReducer } from "../chat/chatReducer";
import { EMPTY_CHAT } from "../chat/chatTypes";
import { searchAgents } from "../helpers/agentSearch";
import { findChats } from "../helpers/findChats";

const PERMISSION = { requestId: "7", title: "write", input: "{}", hiddenCharacters: 0, options: [] };

test.each(["/.//evil.test", "/x/..//evil.test", "//evil.test"])("%s stays on this site", (address) => {
  expect(safeNextPage(address)).toBe("/");
});

test.each([
  "وقف الرد التلقائي في إيميل Outlook", "عطل الرد التلقائي في كود البوت حقي", "لا ترد على الناس بعصبية، عطني نصايح",
])("«%s» goes to the model", (text) => {
  expect(findAutoReplyAsk(text)).toBeNull();
});

test.each(["وقف الرد الآلي", "لا ترد على احد", "وقف الرد التلقائي على الناس الحين"])(
  "«%s» still stops the replies", (text) => {
    expect(findAutoReplyAsk(text)).not.toBeNull();
  });

test("12 in the evening is asked about, not guessed", () => {
  expect(readReplyHours("من 12 مساء الى 7 صباحا")).toBeNull();
  expect(readReplyHours("من 12 الليل الى 7 صباحا")).toEqual({ start_hour: 0, end_hour: 7 });
});

test("ordinary writing requests never read WhatsApp", () => {
  expect(findWhatsAppAsk("اقرأ النص هذا وأعد كتابته بأسلوبي")).toBeNull();
  expect(findWhatsAppAsk("تعلم أسلوبي من الواتساب")).not.toBeNull();
  expect(findReadAsk("سو حالة اختبار للدالة هذي")).toBeNull();
  expect(findMemoryAsk("تذكر وش قلت لك أمس")).toBeNull();
});

test("search treats Arabic digits and stretched letters the same", () => {
  expect(findChats([{ title: "خطة ٢٠٣٠" }], "2030")).toHaveLength(1);
  const agent = { name: "a", category: "study", description: "كتابة" };
  expect(searchAgents([agent], "كتـــابة")).toHaveLength(1);
});

test("coming back shows the open permission once and then the reply", () => {
  const away = { ...EMPTY_CHAT, chatId: 3, away: true, items: [{ kind: "user" as const, id: "u", text: "سؤال" }] };
  const once = chatReducer(away, { type: "waiting", chatId: 3, permission: PERMISSION });
  const twice = chatReducer(once, { type: "waiting", chatId: 3, permission: PERMISSION });
  expect(twice.items.filter((item) => item.kind === "permission")).toHaveLength(1);
  const messages = [{ role: "user" as const, text: "سؤال" }, { role: "assistant" as const, text: "رد" }];
  const done = chatReducer(twice, { type: "caughtUp", chatId: 3, messages });
  expect(done.items.at(-1)).toMatchObject({ kind: "reply", text: "رد" });
});
