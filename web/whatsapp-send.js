import { answerWith, sendJson, problemText } from "/static/ask-tools.js";
import { linkWhatsApp } from "/static/whatsapp-code.js";
import { showActionCard, makeLine, lockCard, closeCard } from "/static/action-card.js";

const SEND_ASK = /^(?:ارسل|أرسل|راسل)\s+(?:رسال[ةه]\s+)?(?:(?:لـ|ل(?!ي[\s:])|الى|إلى)\s*)?([^:\n،]+?)\s*(?:[:،]|\s+(?:وقل|وقول|قل|قول|يقول|تقول)(?:\s*(?:لها|له|ها|ه))?)\s*([\s\S]+)$/;
const WHATSAPP_TAIL = /\s+(?:على|ب|في)\s*(?:ال)?(?:واتس|واتساب)$/;

export function cleanName(name) {
  const cleaned = name.replace(WHATSAPP_TAIL, "").replace(/^(?:ال)?(?:واتس|واتساب)\s+/, "").trim();
  return cleaned === "لي" ? "" : cleaned;
}

export async function findContacts(name) {
  const result = await sendJson("/api/whatsapp/contacts", "POST", { name: name });
  if (result.status === 409) {
    answerWith("الواتساب مو مربوط للحين. امسح الكود، وبعد ما ينربط أعد نفس الطلب.");
    linkWhatsApp();
    return null;
  }
  if (!result.ok) {
    answerWith(problemText(result));
    return null;
  }
  if (!result.answer.contacts.length) {
    answerWith(`ما لقيت "${name}" في الواتساب. اكتب الاسم كامل أو الرقم.`);
    return null;
  }
  return result.answer.contacts;
}

async function sendTo(card, contact, text) {
  lockCard(card, "أرسل الرسالة...");
  const result = await sendJson("/api/whatsapp/send", "POST", { jid: contact.jid, text: text });
  closeCard(card, result.ok ? `انرسلت لـ ${contact.name}.` : problemText(result));
}

function makeSendActions(card, contacts, text) {
  const actions = contacts.map((contact) => ({
    label: `أرسل لـ ${contact.name}`,
    primary: contacts.length === 1,
    run: () => sendTo(card, contact, text),
  }));
  actions.push({ label: "إلغاء", run: () => closeCard(card, "لغيت الإرسال، ما انرسل شي.") });
  return actions;
}

function showSendCard(contacts, text) {
  const intro = contacts.length === 1 ? `بترسل لـ ${contacts[0].name}:` : "لقيت أكثر من شخص، اختر لمين ترسل:";
  const lines = [makeLine(intro, "action-title"), makeLine(text, "action-quote")];
  showActionCard(lines, (card) => makeSendActions(card, contacts, text));
}

async function askToSend(name, text) {
  const contacts = await findContacts(name);
  if (contacts) {
    showSendCard(contacts, text.trim());
  }
}

export function findSendAsk(text) {
  const match = text.match(SEND_ASK);
  if (!match || !cleanName(match[1])) {
    return null;
  }
  return () => askToSend(cleanName(match[1]), match[2]);
}
