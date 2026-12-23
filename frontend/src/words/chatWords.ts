export const MODEL_GROUPS = [
  { where: "local", title: "على جهازك" },
  { where: "api", title: "عن طريق API" },
];

export const TOOL_STATUS_NAMES: Record<string, string> = {
  pending: "ينتظر",
  in_progress: "يشتغل",
  completed: "خلص",
  failed: "فشل",
};

export const OPTION_LABELS: Record<string, string> = {
  allow_once: "اسمح هالمرة",
  allow_always: "اسمح دايماً في كل المحادثات",
  reject_once: "ارفض",
  reject_always: "ارفض دايماً",
};

export function providerName(provider: string) {
  return provider.replace(/^(toyrag|custom)_/, "");
}

export function modelNoteText(where: string, provider: string) {
  if (where === "local") return "على جهازك: رسالتك ما تطلع إلا للأدوات اللي تربطها.";
  return `API: رسالتك وسجل المحادثة يروحون لـ ${providerName(provider)}.`;
}

export function writeShownText(text: string, skill: string, agents: string[]) {
  const shownText = skill ? `/${skill} ${text}` : text;
  const agentTags = agents.map((name) => `@${name}`).join(" ");
  return agentTags ? `${agentTags} ${shownText}` : shownText;
}

export function readableName(name: string) {
  const words = name.split(":").pop()!.replaceAll("-", " ").replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function describeStepCount(count: number) {
  if (count === 1) return "خطوة وحدة";
  if (count === 2) return "خطوتين";
  if (count >= 3 && count <= 10) return `${count} خطوات`;
  return `${count} خطوة`;
}

export function isWhatsAppConnect(toolTitle: string) {
  return /connect[ _]?whatsapp/i.test(toolTitle) && !/disconnect/i.test(toolTitle);
}

export const HEAVY_MODEL_NOTE =
  "هذا الموديل ثقيل على جهازك، وارد النظام يوقفه قبل ما يرد. اختر موديل أصغر من الإعدادات.";

export const OFFLINE_TEXT = "ما فيه اتصال بـ Toyrag الحين. تأكد إنه شغّال وأرسل مرة ثانية.";

export const CHAT_MISSING_TEXT = "ما قدرت أفتح هالمحادثة. حدّث الصفحة، ولو انحذفت ابدأ وحدة جديدة من هنا.";

export const DROPPED_TEXT = "انقطع الاتصال بـ Toyrag. تأكد إنه شغّال، ثم حدّث الصفحة وشف وين وصل الرد.";

export const NO_MODEL_TEXT = "ما عندك موديل جاهز. نزّل واحد من الإعدادات وأرسل رسالتك مرة ثانية.";

export const FILE_SENDING_TEXT = "الملف لسه ينرفع. انتظره يخلص وأرسل.";

export function hiddenText(count: number) {
  return `فيه ${count} حرف من النص ما ينعرض هنا لأنه طويل. إذا ما تعرف وش يسوي، ارفض.`;
}

export function readShownText(shown: string, agentNames: string[], skillNames: string[]) {
  const words = shown.split(" ");
  const agents: string[] = [];
  while (words[0]?.startsWith("@") && agentNames.includes(words[0].slice(1))) agents.push(words.shift()!.slice(1));
  const hasSkill = words[0]?.startsWith("/") && skillNames.includes(words[0].slice(1));
  const skill = hasSkill ? words.shift()!.slice(1) : "";
  return { text: words.join(" "), agents, skill };
}

export const PICK_MODEL_TEXT = "اختر موديل من الزر تحت الصندوق أول، وبعدها أرسل.";
