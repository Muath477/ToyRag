import { callServer, problemText, type Talk } from "./askTools";
import { plainArabic } from "../helpers/plainArabic";

export type Contact = { jid: string; name: string; number: string };

const WHATSAPP_TAIL = /\s+(?:على|ب|في)\s*(?:ال)?(?:واتس|واتساب)$/;
const MOST_CHOICES = 5;
const NOT_LINKED = "الواتساب مو مربوط للحين. امسح الكود، وبعد ما ينربط أعد نفس الطلب.";

export function cleanName(name: string) {
  const cleaned = name.replace(WHATSAPP_TAIL, "").replace(/^(?:ال)?(?:واتس|واتساب)\s+/, "").trim();
  return cleaned === "لي" ? "" : cleaned;
}

export function contactLabel(contact: Contact) {
  if (!contact.number) return `${contact.name} (قروب)`;
  return contact.name === contact.number ? contact.number : `${contact.name} (${contact.number})`;
}

async function searchName(talk: Talk, name: string) {
  const result = await callServer("/api/whatsapp/contacts", "POST", { name });
  if (result.ok) return (result.answer.contacts || []) as Contact[];
  talk.say(result.status === 409 ? NOT_LINKED : problemText(result));
  if (result.status === 409) talk.linkWhatsApp();
  return null;
}

function nameKey(name: string) {
  return plainArabic(name).toLowerCase().replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ");
}

export function isExactContact(contact: Contact, names: string[]) {
  return contact.name === contact.number || names.some((name) => nameKey(name) === nameKey(contact.name));
}

export async function findContacts(talk: Talk, names: string[]) {
  const found = new Map<string, Contact>();
  for (const name of names) {
    const contacts = await searchName(talk, name);
    if (!contacts) return null;
    contacts.forEach((contact) => found.set(contact.jid, contact));
  }
  const all = [...found.values()];
  const exact = all.filter((contact) => isExactContact(contact, names));
  if (!all.length) {
    talk.say(`ما لقيت "${names[0]}" في الواتساب. اكتب الاسم كامل أو الرقم.`);
    return null;
  }
  return (exact.length ? exact : all).slice(0, MOST_CHOICES);
}
