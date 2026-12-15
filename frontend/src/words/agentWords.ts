export const TOOL_CHOICES = [
  { value: "files", label: "ملفات" },
  { value: "shell", label: "أوامر" },
  { value: "web", label: "ويب" },
  { value: "any", label: "أي أداة" },
];

export const EMPTY_AGENT = { name: "", description: "", tools: [] as string[], instructions: "" };

export function pickTools(chosen: string[]) {
  if (chosen.includes("any")) return ["any"];
  return chosen.length ? chosen : ["none"];
}
