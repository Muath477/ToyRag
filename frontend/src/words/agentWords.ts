export const TOOL_CHOICES = [
  { value: "files", label: "ملفات" },
  { value: "shell", label: "أوامر" },
  { value: "web", label: "ويب" },
  { value: "any", label: "أي أداة" },
];

export const EMPTY_AGENT = { name: "", description: "", tools: [] as string[], instructions: "" };

export const NAME_RULE = "حروف إنجليزية صغيرة وأرقام و - بدون مسافات، من 2 إلى 40.";
export const FIXED_NAME = "الاسم ثابت بعد الحفظ. تبي اسم ثاني؟ أنشئ واحد جديد.";

const CATEGORY_NAMES: Record<string, string> = {
  coding: "البرمجة",
  web: "الويب",
  data: "البيانات",
  devops: "التشغيل",
  "arabic-writing": "الكتابة بالعربي",
  "english-writing": "الكتابة بالإنجليزي",
  research: "البحث",
  study: "الدراسة",
  design: "التصميم",
  productivity: "الإنتاجية",
  mine: "وكلائي",
};

export const PLUGIN_CATEGORY = "البلوقنات";

export function categoryName(category: string) {
  return CATEGORY_NAMES[category] || PLUGIN_CATEGORY;
}

export function pickTools(chosen: string[]) {
  if (chosen.includes("any")) return ["any"];
  return chosen.length ? chosen : ["none"];
}

export function toolNames(tools: string[]) {
  const names = tools.filter((tool) => tool !== "none").map((tool) => TOOL_CHOICES.find((choice) => choice.value === tool)?.label || tool);
  return names.length ? names.join("، ") : "بدون أدوات";
}

export function describeAgentCount(count: number) {
  if (count === 0) return "ما لقيت وكيل بهالكلمة. جرّب كلمة ثانية أو اختر «الكل».";
  if (count === 1) return "وكيل واحد";
  if (count === 2) return "وكيلين";
  return count <= 10 ? `${count} وكلاء` : `${count} وكيل`;
}
