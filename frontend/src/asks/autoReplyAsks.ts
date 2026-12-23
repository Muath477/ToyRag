import { callServer, problemText, type Talk } from "./askTools";
import { plainArabic } from "../helpers/plainArabic";
import { mentionsTime, readReplyHours } from "./replyHours";

const LONGEST_ASK = 100;
const POLITE_START = /^(?:(?:لو سمحت|من فضلك|الله يعافيك|تكفى|طيب|خلاص|ممكن|تقدر|ابيك|ابغاك|ابي|ابغى|ابغي)\s+)+/;
const WHATSAPP = "(?:(?:على|في|حق|ب|ل)\\s*)?(?:ال|ل)?واتس(?:اب)?";
const REPLY = "(?:ال)?رد(?:ود)?";
const AUTO_REPLY = `${REPLY}\\s*(?:(?:ال)?الي[ةه]?|(?:ال)?تلقائي[ةه]?|عني|${WHATSAPP})(?=\\s|$)`;
const STOP_VERB = "(?:وقف|وقفي|اوقف|توقف|ايقاف|اطف|اطفي|طف|طفي|تطفي|سكر|تسكر|عطل|الغ|الغي|بطل|كنسل)";
const EVERYONE = `(?:على\\s+(?:احد|الناس|الكل|الجميع)|عني|${WHATSAPP})`;
const EXTRA_WORDS = new RegExp(`${WHATSAPP}|الحين|الان|الليل[ةه]|لو سمحت|من فضلك|عني|خلاص|على\\s+(?:احد|الناس|الكل|الجميع)`, "g");

const TURN_ON = new RegExp(`^(?:شغل|شغلي|تشغل|فعل|تفعل|ابدا|تبدا)\\s+(?:لي\\s+)?${AUTO_REPLY}`);
const TURN_OFF = [
  new RegExp(`^${STOP_VERB}\\s+(?:لي\\s+)?${AUTO_REPLY}`),
  new RegExp(`^${STOP_VERB}\\s+${REPLY}(?:\\s+${EVERYONE})?(?:\\s+(?:الحين|الان|خلاص))?$`),
  new RegExp(`^(?:لا|بطل|وقف|توقف)\\s+(?:عاد\\s+)?ترد\\s+${EVERYONE}`),
  new RegExp(`^${AUTO_REPLY}\\s+(?:وقفه|اوقفه|طفه|طفيه|سكره|الغه)`),
];
const NO_TIMED_STOP = "ما أقدر أوقفه على ساعة معينة. عشان أوقفه الحين اكتب: وقّف الرد الآلي";
const ASK_HOURS = "ما وضحت لي الساعات، وما غيّرت شي. اكتبها مع صباحاً أو مساءً، مثل: شغّل الرد الآلي من 10 مساءً إلى 7 صباحاً";

async function changeAutoReply(talk: Talk, changes: Record<string, unknown>) {
  const result = await callServer("/api/whatsapp/auto-reply", "POST", changes);
  talk.say(result.ok ? String(result.answer.text).replace(/\n/g, "  \n") : problemText(result));
}

function findTurnOn(text: string) {
  if (!TURN_ON.test(text)) return null;
  const rest = text.replace(TURN_ON, "").replace(EXTRA_WORDS, " ").replace(/\s+/g, " ").trim();
  if (!rest) return (talk: Talk) => changeAutoReply(talk, { enabled: true });
  const hours = readReplyHours(rest);
  if (hours) return (talk: Talk) => changeAutoReply(talk, { enabled: true, ...hours });
  return mentionsTime(rest) ? (talk: Talk) => void talk.say(ASK_HOURS) : null;
}

function findTurnOff(text: string) {
  const ask = TURN_OFF.find((each) => each.test(text));
  if (!ask) return null;
  const rest = text.replace(ask, "").replace(EXTRA_WORDS, " ").trim();
  if (!rest) return (talk: Talk) => changeAutoReply(talk, { enabled: false });
  return mentionsTime(rest) ? (talk: Talk) => void talk.say(NO_TIMED_STOP) : null;
}

export function findAutoReplyAsk(typed: string) {
  if (typed.length > LONGEST_ASK) return null;
  const text = plainArabic(typed).replace(/[؟?!.،\s]+$/, "").replace(POLITE_START, "");
  return findTurnOff(text) || findTurnOn(text);
}
