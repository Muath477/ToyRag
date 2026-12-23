import { callServer, problemText, type Talk } from "./askTools";
import { findAutoReplyAsk } from "./autoReplyAsks";
import { plainArabic } from "../helpers/plainArabic";

const STYLE_WORDS = /(?:طريق[ةته]\s*(?:كلامي|ردي|ردودي|كتابتي))|(?:[اأ]سلوبي)|(?:[اأ]سلوب\s*(?:كلامي|ردي))/;
const STYLE_VERBS = /(?:واتس|محادثات|رسا[يئ]ل)|^(?:تعلم|تعلّم|learn)/;
const UNLINK_ASK = /^(?:افصل|فصل|فك|الغ|الغي)\s+(?:ربط\s+|ارتباط\s+)?(?:ال)?واتس(?:اب)?(?:\s+(?:من|عن)\s+(?:toyrag|هنا|المنص[ةه]))?[.!؟?]*$/i;

function writeStyleAnswer(answer: { notes?: string; examples?: number }) {
  if (!answer.notes) {
    return "ما لقيت رسائل منك أتعلم منها. تأكد إن فيه محادثات في الواتساب وجرّب بعد شوي.";
  }
  const next = "عشان أرد عنك، اكتب مثلاً: شغّل الرد الآلي من 10 مساءً إلى 7 صباحاً";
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

async function unlinkWhatsApp(talk: Talk) {
  const result = await callServer("/api/whatsapp/disconnect", "POST");
  talk.say(result.ok ? String(result.answer.text) : problemText(result));
}

export function findWhatsAppAsk(text: string) {
  if (text.length <= 200 && STYLE_WORDS.test(text) && STYLE_VERBS.test(text)) return learnStyle;
  return UNLINK_ASK.test(plainArabic(text)) ? unlinkWhatsApp : findAutoReplyAsk(text);
}
