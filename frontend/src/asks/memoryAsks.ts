import type { CardControl } from "../chat/chatTypes";
import { callServer, cardLine, problemText, type Talk } from "./askTools";
import { plainArabic } from "../helpers/plainArabic";

type Memory = { id: number; text: string };

const REMEMBER_ASK = /^(?:تذكر|تذكّر|خلك فاكر|خلّك فاكر|احفظ عندك|احفظ في ذاكرتك|remember)\s*[:،,-]?\s+([\s\S]{3,})$/i;
const RECALL_ASK = /^(?:وش|ايش|إيش|شو|شنو)\s+(?:تتذكر|تذكر|تعرف|حافظ|عندك)\s+(?:عني|عنّي)\s*[؟?]*$/;
const FORGET_ASK = /^(?:انس|انسى|امسح)\s+(?:رقم\s*)?(\d{1,9})$/;
const QUESTION_START = /^(?:تذكر|تذكّر)\s+(?:وش|ايش|إيش|متى|وين|كيف|ليش|هل|مين|كم)\s/;
const ALSO_ASKS = /\s(?:و|ثم\s+|وبعدها\s+|وبعدين\s+)(?:اشرح|لخص|قارن|عطني|علمني)/;

async function rememberThis(talk: Talk, text: string) {
  const result = await callServer("/api/memories", "POST", { text });
  const saved = result.answer as { text?: string };
  talk.say(result.ok ? `حفظتها في ذاكرة حسابك: ${saved.text}` : problemText(result));
}

async function listMemories(talk: Talk) {
  const result = await callServer("/api/memories", "GET");
  if (result.ok) return result.answer as unknown as Memory[];
  talk.say(problemText(result));
  return null;
}

async function showMemories(talk: Talk) {
  const memories = await listMemories(talk);
  if (!memories) return;
  if (!memories.length) {
    talk.say("ما حفظت شي عنك للحين. اكتب مثلاً: تذكّر أني أحب الردود القصيرة.");
    return;
  }
  const lines = memories.map((memory) => `- رقم ${memory.id}: ${memory.text}`);
  talk.say(`هذا اللي أتذكره عنك:\n\n${lines.join("\n")}\n\nعشان أنسى شي اكتب رقمه، مثل: انسَ رقم ${memories[0].id}`);
}

async function forgetMemory(card: CardControl, memory: Memory) {
  card.lock("أحذفها...");
  const result = await callServer(`/api/memories/${memory.id}`, "DELETE");
  card.close(result.ok ? "نسيتها." : `ما انحذفت. ${problemText(result)}`);
}

async function askToForget(talk: Talk, id: number) {
  const memories = await listMemories(talk);
  if (!memories) return;
  const memory = memories.find((saved) => saved.id === id);
  if (!memory) {
    talk.say("ما لقيت هذا الرقم. اكتب: وش تتذكر عني، وشوف الأرقام.");
    return;
  }
  const lines = [cardLine(`أنسى رقم ${memory.id}؟`, "action-title"), cardLine(memory.text, "action-quote")];
  const forget = { label: "انسَها", primary: true, run: (card: CardControl) => forgetMemory(card, memory) };
  const keep = { label: "خلّها", run: (card: CardControl) => card.close("خليتها محفوظة.") };
  talk.showCard({ lines, actions: [forget, keep] });
}

export function findMemoryAsk(text: string) {
  const remember = text.match(REMEMBER_ASK);
  const wantsAnswer = /[؟?]$/.test(text) || QUESTION_START.test(text) || ALSO_ASKS.test(plainArabic(text));
  if (remember && !wantsAnswer) return (talk: Talk) => rememberThis(talk, remember[1]);
  if (RECALL_ASK.test(text)) return showMemories;
  const forget = plainArabic(text).match(FORGET_ASK);
  return forget ? (talk: Talk) => askToForget(talk, Number(forget[1])) : null;
}
