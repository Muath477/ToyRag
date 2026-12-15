import type { CardAction, CardControl } from "../chat/chatTypes";
import { callServer, cardLine, problemText, type Talk } from "./askTools";
import { cleanName, findContacts, type Contact } from "./whatsappContacts";

const SEND_ASK = /^(?:ارسل|أرسل|راسل)\s+(?:رسال[ةه]\s+)?(?:(?:لـ|ل(?!ي[\s:])|الى|إلى)\s*)?([^:\n،]+?)\s*(?:[:،]|\s+(?:وقل|وقول|قل|قول|يقول|تقول)(?:\s*(?:لها|له|ها|ه))?)\s*([\s\S]+)$/;

async function sendTo(card: CardControl, contact: Contact, text: string) {
  card.lock("أرسل الرسالة...");
  const result = await callServer("/api/whatsapp/send", "POST", { jid: contact.jid, text });
  card.close(result.ok ? `انرسلت لـ ${contact.name}.` : problemText(result));
}

function makeSendActions(contacts: Contact[], text: string): CardAction[] {
  const actions: CardAction[] = contacts.map((contact) => ({
    label: `أرسل لـ ${contact.name}`,
    primary: contacts.length === 1,
    run: (card) => sendTo(card, contact, text),
  }));
  actions.push({ label: "إلغاء", run: (card) => card.close("لغيت الإرسال، ما انرسل شي.") });
  return actions;
}

function showSendCard(talk: Talk, contacts: Contact[], text: string) {
  const intro = contacts.length === 1 ? `بترسل لـ ${contacts[0].name}:` : "لقيت أكثر من شخص، اختر لمين ترسل:";
  const lines = [cardLine(intro, "action-title"), cardLine(text, "action-quote")];
  talk.showCard({ lines, actions: makeSendActions(contacts, text) });
}

async function askToSend(talk: Talk, name: string, text: string) {
  const contacts = await findContacts(talk, name);
  if (contacts) showSendCard(talk, contacts, text.trim());
}

export function findSendAsk(text: string) {
  const match = text.match(SEND_ASK);
  if (!match || !cleanName(match[1])) return null;
  return (talk: Talk) => askToSend(talk, cleanName(match[1]), match[2]);
}
