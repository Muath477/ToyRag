import type { CardAction, CardControl } from "../chat/chatTypes";
import { callServer, cardLine, problemText, type Talk } from "./askTools";
import { cleanName, contactLabel, findContacts, isExactContact, type Contact } from "./whatsappContacts";

const NAME_PART = "(?:لـ\\s*|(?:ل|الى|إلى)\\s+)?([^:\\n،]+?)";
const TEXT_START = "(?:[:،]|\\s+(?:وقل|وقول|قولي|قل|قول|يقول|تقول)(?:\\s*(?:لهم|لها|له|ها|ه))?(?=[\\s:،]))";
const SEND_ASK = new RegExp(`^(?:ارسل|أرسل|راسل)\\s+(?:رسال[ةه]\\s+)?${NAME_PART}\\s*${TEXT_START}\\s*:?\\s*([\\s\\S]+)$`);

async function sendTo(card: CardControl, contact: Contact, text: string) {
  card.lock("أرسل الرسالة...");
  const result = await callServer("/api/whatsapp/send", "POST", { jid: contact.jid, text });
  card.close(result.ok ? `انرسلت لـ ${contactLabel(contact)}.` : problemText(result));
}

function makeSendActions(contacts: Contact[], text: string, sure: boolean): CardAction[] {
  const actions: CardAction[] = contacts.map((contact) => ({
    label: `أرسل لـ ${contactLabel(contact)}`,
    primary: sure,
    run: (card) => sendTo(card, contact, text),
  }));
  actions.push({ label: "إلغاء", run: (card) => card.close("لغيت الإرسال، ما انرسل شي.") });
  return actions;
}

function writeIntro(contacts: Contact[], names: string[]) {
  if (contacts.length > 1) return "لقيت أكثر من شخص. اختر لمين ترسل، أو اكتب الاسم كامل:";
  const [contact] = contacts;
  return isExactContact(contact, names) ? `بترسل لـ ${contactLabel(contact)}:` : `ما لقيت "${names[0]}" بالضبط. أقرب اسم ${contactLabel(contact)}:`;
}

function readNames(typed: string) {
  const name = cleanName(typed);
  if (name.startsWith("لل")) return [name, `ال${name.slice(2)}`, name.slice(1)];
  return name.startsWith("ل") && name.length > 2 ? [name, name.slice(1)] : [name];
}

async function askToSend(talk: Talk, names: string[], text: string) {
  const contacts = await findContacts(talk, names);
  if (!contacts) return;
  const lines = [cardLine(writeIntro(contacts, names), "action-title"), cardLine(text, "action-quote")];
  const sure = contacts.length === 1 && isExactContact(contacts[0], names);
  talk.showCard({ lines, actions: makeSendActions(contacts, text, sure) });
}

export function findSendAsk(text: string) {
  const match = text.match(SEND_ASK);
  const names = match ? readNames(match[1]) : [""];
  if (!match || !names[0] || names[0].startsWith("لي ")) return null;
  return (talk: Talk) => askToSend(talk, names, match[2].trim());
}
