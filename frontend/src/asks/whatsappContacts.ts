import { callServer, problemText, type Talk } from "./askTools";

export type Contact = { jid: string; name: string };

const WHATSAPP_TAIL = /\s+(?:على|ب|في)\s*(?:ال)?(?:واتس|واتساب)$/;
const NOT_LINKED = "الواتساب مو مربوط للحين. امسح الكود، وبعد ما ينربط أعد نفس الطلب.";

export function cleanName(name: string) {
  const cleaned = name.replace(WHATSAPP_TAIL, "").replace(/^(?:ال)?(?:واتس|واتساب)\s+/, "").trim();
  return cleaned === "لي" ? "" : cleaned;
}

export async function findContacts(talk: Talk, name: string) {
  const result = await callServer("/api/whatsapp/contacts", "POST", { name });
  if (result.status === 409) {
    talk.say(NOT_LINKED);
    talk.linkWhatsApp();
    return null;
  }
  if (!result.ok) {
    talk.say(problemText(result));
    return null;
  }
  const contacts = (result.answer.contacts || []) as Contact[];
  if (!contacts.length) talk.say(`ما لقيت "${name}" في الواتساب. اكتب الاسم كامل أو الرقم.`);
  return contacts.length ? contacts : null;
}
