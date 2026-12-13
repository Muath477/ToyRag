import { addBubble, getMessageList } from "/static/message-view.js";

const CHECK_EVERY_MS = 3000;
const CHECK_LIMIT = 60;

const LINK_ASK = /^(?:لو سمحت\s+)?(?:اربط|ربط|وصّل|وصل|اربطني)\s*(?:لي\s+)?(?:مع\s+|ب)?(?:ال)?(?:واتساب|واتس|whatsapp)\s*[.!؟?]*$/i;

function isWhatsAppLinkAsk(text) {
  return LINK_ASK.test(text.trim()) || /^connect\s+whatsapp$/i.test(text.trim());
}

export function isWhatsAppConnect(toolTitle) {
  return /connect[ _]?whatsapp/i.test(toolTitle) && !/disconnect/i.test(toolTitle);
}

function makeCodeCard() {
  const card = document.createElement("figure");
  card.className = "whatsapp-code";
  const picture = document.createElement("img");
  picture.alt = "كود QR لربط الواتساب";
  picture.width = 220;
  picture.height = 220;
  picture.hidden = true;
  const caption = document.createElement("figcaption");
  caption.textContent = "أجهّز كود الربط...";
  card.append(picture, caption);
  return card;
}

function showState(card, login) {
  const picture = card.querySelector("img");
  const caption = card.querySelector("figcaption");
  if (login.connected) {
    picture.hidden = true;
    caption.textContent = "انربط الواتساب.";
    return true;
  }
  if (login.code && card.dataset.code !== login.code) {
    card.dataset.code = login.code;
    picture.src = `/api/whatsapp/qr.svg?v=${Date.now()}`;
    picture.hidden = false;
    caption.textContent = "افتح واتساب في جوالك، ثم الأجهزة المرتبطة، ثم ربط جهاز، وامسح الكود.";
  }
  return false;
}

async function checkLogin(card, checksLeft) {
  const response = await fetch("/api/whatsapp").catch(() => null);
  const state = response && response.ok ? await response.json() : null;
  const finished = state ? showState(card, state.login) : false;
  if (!finished && checksLeft > 0) {
    setTimeout(() => checkLogin(card, checksLeft - 1), CHECK_EVERY_MS);
  }
}

export function showWhatsAppCode(toolLine) {
  if (toolLine.dataset.hasCode) {
    return;
  }
  toolLine.dataset.hasCode = "yes";
  const card = makeCodeCard();
  toolLine.after(card);
  checkLogin(card, CHECK_LIMIT);
}

async function linkWhatsApp() {
  const card = makeCodeCard();
  getMessageList().append(card);
  card.scrollIntoView({ block: "nearest" });
  const response = await fetch("/api/whatsapp/connect", { method: "POST" }).catch(() => null);
  const answer = response ? await response.json().catch(() => ({})) : {};
  if (!response || !response.ok) {
    card.querySelector("figcaption").textContent = `ما قدرت أربط الواتساب: ${answer.detail || "Toyrag ما رد"}`;
    return;
  }
  showState(card, answer.login);
  checkLogin(card, CHECK_LIMIT);
}

export function linkWhatsAppIfAsked(text) {
  if (!isWhatsAppLinkAsk(text)) {
    return false;
  }
  addBubble("user", text);
  linkWhatsApp();
  return true;
}
