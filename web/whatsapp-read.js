import { answerWith, sendJson, problemText } from "/static/ask-tools.js";
import { showActionCard, makeLine, lockCard } from "/static/action-card.js";
import { findContacts, cleanName } from "/static/whatsapp-send.js";

const READ_ASK = /^(?:وش|ايش|إيش|اقر[اأ]|عطني|ورني|وريني)\s+(?:آخر|اخر)\s+(?:رسا[يئ]ل|رسالة|محادثة|سوالف)\s+(?:مع\s+)?(.+?)\s*[؟?]?$/;
const STATUS_ASK = /(?:نزل|نزّل|انشر|حط|سو|سوّ)\s+(?:لي\s+)?(?:حال[ةه]|ستوري)/;

function makeMessageList(messages) {
  const list = document.createElement("ul");
  list.className = "action-messages";
  for (const message of messages) {
    const item = document.createElement("li");
    item.dataset.fromMe = String(message.fromMe);
    item.dir = "auto";
    item.textContent = `${message.fromMe ? "أنت" : "هو"}: ${message.text}`;
    list.append(item);
  }
  return list;
}

async function showMessagesOf(contact) {
  const result = await sendJson(`/api/whatsapp/messages?jid=${encodeURIComponent(contact.jid)}`, "GET");
  if (!result.ok) {
    answerWith(problemText(result));
    return;
  }
  const messages = result.answer.messages;
  const title = makeLine(messages.length ? `آخر رسائل ${contact.name}:` : `ما فيه رسائل مع ${contact.name}.`, "action-title");
  const reply = { label: `رد على ${contact.name}`, run: () => startReply(contact) };
  showActionCard([title, makeMessageList(messages)], () => [reply]);
}

function startReply(contact) {
  const input = document.getElementById("message-input");
  input.value = `ارسل لـ ${contact.name}: `;
  input.focus();
}

function pickContact(contacts) {
  const title = makeLine("لقيت أكثر من شخص، اختر وش تبي تقرا:", "action-title");
  showActionCard([title], (card) => contacts.map((contact) => ({
    label: contact.name,
    run: () => {
      lockCard(card, `أقرا محادثة ${contact.name}...`);
      showMessagesOf(contact);
    },
  })));
}

async function readChat(name) {
  const contacts = await findContacts(name);
  if (contacts) {
    contacts.length === 1 ? showMessagesOf(contacts[0]) : pickContact(contacts);
  }
}

export function findReadAsk(text) {
  if (STATUS_ASK.test(text)) {
    return () => answerWith("نشر الحالة ما يدعمه سيرفر الواتساب حالياً. أقدر أرسل رسالة لشخص أو قروب بدالها، اكتب: ارسل لـ الاسم: الرسالة");
  }
  const match = text.match(READ_ASK);
  const name = match ? cleanName(match[1]) : "";
  return name ? () => readChat(name) : null;
}
