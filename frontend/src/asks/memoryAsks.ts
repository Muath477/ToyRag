import { callServer, problemText, type Talk } from "./askTools";

type Memory = { id: number; text: string };

const REMEMBER_ASK = /^(?:تذكر|تذكّر|خلك فاكر|خلّك فاكر|احفظ عندك|احفظ في ذاكرتك|remember)\s*[:،,-]?\s+([\s\S]{3,})$/i;
const RECALL_ASK = /^(?:وش|ايش|إيش|شو|شنو)\s+(?:تتذكر|تذكر|تعرف|حافظ|عندك)\s+(?:عني|عنّي)\s*[؟?]*$/;
const FORGET_ASK = /^(?:انس|انسى|انسَ|امسح)\s+(?:رقم\s*)?(\d{1,3})\s*$/;

async function rememberThis(talk: Talk, text: string) {
  const result = await callServer("/api/memories", "POST", { text });
  const saved = result.answer as { text?: string };
  talk.say(result.ok ? `حفظتها في ذاكرة حسابك: ${saved.text}` : problemText(result));
}

async function listMemories() {
  const result = await callServer("/api/memories", "GET");
  return result.ok ? (result.answer as unknown as Memory[]) : [];
}

async function showMemories(talk: Talk) {
  const memories = await listMemories();
  if (!memories.length) {
    talk.say("ما حفظت شي عنك للحين. اكتب مثلاً: تذكّر أني أحب الردود القصيرة.");
    return;
  }
  const lines = memories.map((memory, index) => `${index + 1}. ${memory.text}`);
  talk.say(`هذا اللي أتذكره عنك:\n\n${lines.join("\n")}\n\nعشان أنسى شي اكتب: انسَ رقم 2`);
}

async function forgetNumber(talk: Talk, number: number) {
  const memory = (await listMemories())[number - 1];
  if (!memory) {
    talk.say("ما لقيت هذا الرقم. اكتب: وش تتذكر عني، وشوف الأرقام.");
    return;
  }
  await callServer(`/api/memories/${memory.id}`, "DELETE");
  talk.say(`نسيت: ${memory.text}`);
}

export function findMemoryAsk(text: string) {
  const remember = text.match(REMEMBER_ASK);
  if (remember && !/[؟?]$/.test(text)) return (talk: Talk) => rememberThis(talk, remember[1]);
  if (RECALL_ASK.test(text)) return showMemories;
  const forget = text.match(FORGET_ASK);
  return forget ? (talk: Talk) => forgetNumber(talk, Number(forget[1])) : null;
}
