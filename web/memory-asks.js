import { answerWith, sendJson, problemText } from "/static/ask-tools.js";

const REMEMBER_ASK = /^(?:تذكر|تذكّر|خلك فاكر|خلّك فاكر|احفظ عندك|احفظ في ذاكرتك|remember)\s*[:،,-]?\s+([\s\S]{3,})$/i;
const RECALL_ASK = /^(?:وش|ايش|إيش|شو|شنو)\s+(?:تتذكر|تذكر|تعرف|حافظ|عندك)\s+(?:عني|عنّي)\s*[؟?]*$/;
const FORGET_ASK = /^(?:انس|انسى|انسَ|امسح)\s+(?:رقم\s*)?(\d{1,3})\s*$/;

async function rememberThis(text) {
  const result = await sendJson("/api/memories", "POST", { text: text });
  answerWith(result.ok ? `حفظتها في ذاكرة حسابك: ${result.answer.text}` : problemText(result));
}

async function listMemories() {
  const result = await sendJson("/api/memories", "GET");
  return result.ok ? result.answer : [];
}

async function showMemories() {
  const memories = await listMemories();
  if (!memories.length) {
    answerWith("ما حفظت شي عنك للحين. اكتب مثلاً: تذكّر أني أحب الردود القصيرة.");
    return;
  }
  const lines = memories.map((memory, index) => `${index + 1}. ${memory.text}`);
  answerWith(`هذا اللي أتذكره عنك:\n\n${lines.join("\n")}\n\nعشان أنسى شي اكتب: انسَ رقم 2`);
}

async function forgetNumber(number) {
  const memory = (await listMemories())[number - 1];
  if (!memory) {
    answerWith("ما لقيت هذا الرقم. اكتب: وش تتذكر عني، وشوف الأرقام.");
    return;
  }
  await sendJson(`/api/memories/${memory.id}`, "DELETE");
  answerWith(`نسيت: ${memory.text}`);
}

export function findMemoryAsk(text) {
  const remember = text.match(REMEMBER_ASK);
  if (remember && !/[؟?]$/.test(text)) {
    return () => rememberThis(remember[1]);
  }
  if (RECALL_ASK.test(text)) {
    return showMemories;
  }
  const forget = text.match(FORGET_ASK);
  return forget ? () => forgetNumber(Number(forget[1])) : null;
}
