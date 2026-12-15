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
  allow_always: "اسمح دايماً",
  reject_once: "ارفض",
  reject_always: "ارفض دايماً",
};

export type QuickAction = { label: string; text: string; pick?: string };

export const QUICK_ACTIONS: QuickAction[] = [
  { label: "اربط الواتساب", text: "اربط الواتساب" },
  { label: "تعلّم أسلوبي في الواتساب", text: "تعلّم أسلوبي من محادثاتي في الواتس" },
  { label: "أرسل رسالة واتساب", text: "ارسل لـ الاسم: الرسالة", pick: "الاسم" },
  { label: "آخر رسائل شخص", text: "وش آخر رسائل الاسم", pick: "الاسم" },
  { label: "وش تتذكر عني؟", text: "وش تتذكر عني" },
  { label: "اربط يوتيوب", text: "اربط يوتيوب" },
];

export function providerName(provider: string) {
  return provider.replace(/^(toyrag|custom)_/, "");
}

export function modelNoteText(where: string, provider: string) {
  if (where === "local") return "لوكل: رسالتك ما تطلع من جهازك إلا للأدوات اللي تربطها.";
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
