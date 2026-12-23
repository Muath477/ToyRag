import type { WhatsAppMessage } from "../chat/chatTypes";
import { callServer, cardLine, problemText, type Talk } from "./askTools";
import { cleanName, contactLabel, findContacts, type Contact } from "./whatsappContacts";

const READ_ASK = /^(?:وش|ايش|إيش|اقر[اأ]|عطني|ورني|وريني)\s+(?:آخر|اخر)\s+(?:رسا[يئ]ل|رسالة|محادثة|سوالف)\s+(?:مع\s+)?(.+?)\s*[؟?]?$/;
const STATUS_ASK = /^(?:نزل|نزّل|انشر|حط|سو|سوّ)\s+(?:لي\s+)?(?:ستوري|حال[ةه].*واتس)/;
const NO_STATUS = "نشر الحالة ما يدعمه سيرفر الواتساب حالياً. أقدر أرسل رسالة لشخص أو قروب بدالها، اكتب: ارسل لـ الاسم: الرسالة";

async function showMessagesOf(talk: Talk, contact: Contact) {
  const result = await callServer(`/api/whatsapp/messages?jid=${encodeURIComponent(contact.jid)}`, "GET");
  if (!result.ok) {
    talk.say(problemText(result));
    return;
  }
  const messages = (result.answer.messages || []) as WhatsAppMessage[];
  const title = messages.length ? `آخر رسائل ${contactLabel(contact)}:` : `ما فيه رسائل مع ${contactLabel(contact)}.`;
  const reply = { label: `رد على ${contact.name}`, run: () => talk.fillInput(`ارسل لـ ${contact.number || contact.name}: `) };
  talk.showCard({ lines: [cardLine(title, "action-title")], messages, actions: [reply] });
}

function pickContact(talk: Talk, contacts: Contact[]) {
  const actions = contacts.map((contact) => ({
    label: contactLabel(contact),
    run: (card: { lock: (text: string) => void }) => {
      card.lock(`أقرا محادثة ${contact.name}...`);
      showMessagesOf(talk, contact);
    },
  }));
  talk.showCard({ lines: [cardLine("لقيت أكثر من شخص، اختر وش تبي تقرا:", "action-title")], actions });
}

async function readChat(talk: Talk, name: string) {
  const contacts = await findContacts(talk, [name]);
  if (!contacts) return;
  if (contacts.length === 1) showMessagesOf(talk, contacts[0]);
  else pickContact(talk, contacts);
}

export function findReadAsk(text: string) {
  if (STATUS_ASK.test(text)) return (talk: Talk) => talk.say(NO_STATUS);
  const match = text.match(READ_ASK);
  const name = match ? cleanName(match[1]) : "";
  return name ? (talk: Talk) => readChat(talk, name) : null;
}
