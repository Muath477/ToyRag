import { callServer, problemText, type Talk } from "./askTools";

const STYLE_WORDS = /(?:طريق[ةته]\s*(?:كلامي|ردي|ردودي|كتابتي))|(?:[اأ]سلوبي)|(?:[اأ]سلوب\s*(?:كلامي|ردي))/;
const STYLE_VERBS = /(?:واتس|محادثات|تعلم|تعلّم|اعرف|تعرف|اقر[اأ]|learn)/;
const TURN_ON = /^(?:شغل|شغّل|فعل|فعّل|ابد[اأ])\s+(?:ال)?رد\s*(?:ال)?(?:آلي|الي|عني)?/;
const TURN_OFF = /^(?:وقف|وقّف|اطفي|طفي|سكر|سكّر)\s+(?:ال)?رد\s*(?:ال)?(?:آلي|الي|عني)?\s*$/;
const HOURS = /من\s*(?:الساعة\s*)?(\d{1,2})\s*(?:إلى|الى|لين|للساعة|لـ?)\s*(?:الساعة\s*)?(\d{1,2})/;

function writeStyleAnswer(answer: { notes?: string; examples?: number }) {
  if (!answer.notes) {
    return "ما لقيت رسائل منك أتعلم منها. تأكد إن فيه محادثات في الواتساب وجرّب بعد شوي.";
  }
  const next = "عشان أرد عنك، اكتب مثلاً: شغّل الرد الآلي من 22 إلى 7";
  return `قريت ${answer.examples} من رسايلك وتعلمت أسلوبك:\n\n${answer.notes}\n\n${next}`;
}

async function learnStyle(talk: Talk) {
  if (!talk.modelId) {
    talk.say("اختر موديل من تحت أول، وبعدها أعد الطلب.");
    return;
  }
  const answerId = talk.say("أقرا رسايلك في الواتساب وأتعلم أسلوبك، تاخذ دقيقة أو دقيقتين...");
  const result = await callServer("/api/whatsapp/learn", "POST", { modelId: talk.modelId });
  if (result.status === 409) {
    talk.change(answerId, "الواتساب مو مربوط للحين. امسح الكود، وبعد ما ينربط أعد نفس الطلب.");
    talk.linkWhatsApp();
    return;
  }
  const learned = result.answer as { notes?: string; examples?: number };
  talk.change(answerId, result.ok ? writeStyleAnswer(learned) : problemText(result));
}

async function changeAutoReply(talk: Talk, changes: Record<string, unknown>) {
  const result = await callServer("/api/whatsapp/auto-reply", "POST", changes);
  talk.say(result.ok ? String(result.answer.text) : problemText(result));
}

function readTurnOn(text: string) {
  const hours = text.match(HOURS);
  if (!hours) return { enabled: true };
  return { enabled: true, start_hour: Number(hours[1]), end_hour: Number(hours[2]) };
}

export function findWhatsAppAsk(text: string) {
  if (text.length <= 200 && STYLE_WORDS.test(text) && STYLE_VERBS.test(text)) return learnStyle;
  if (TURN_ON.test(text)) return (talk: Talk) => changeAutoReply(talk, readTurnOn(text));
  return TURN_OFF.test(text) ? (talk: Talk) => changeAutoReply(talk, { enabled: false }) : null;
}
