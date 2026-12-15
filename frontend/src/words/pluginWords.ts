export type PluginSection = { key: "skills" | "commands" | "mcp" | "agents"; title: string; mark: string; icon: string; hint: string };

export const SECTIONS: PluginSection[] = [
  { key: "skills", title: "السكلز", mark: "/", icon: "plugin", hint: "اكتب / في المحادثة وبتطلع لك هذي السكلز تختار منها." },
  { key: "commands", title: "الأوامر", mark: "/", icon: "chat", hint: "اكتب / في المحادثة وبتطلع لك هذي الأوامر." },
  { key: "mcp", title: "الموصلات", mark: "", icon: "server", hint: "هذي سيرفرات MCP اللي يجيبها البلوقن معه." },
  { key: "agents", title: "الوكلاء", mark: "@", icon: "agent", hint: "اكتب @ في المحادثة واختر الوكيل اللي تبيه يشتغل معك." },
];

export const NOT_A_PLUGIN = "ما لقيت فيه ملف .claude-plugin/plugin.json ولا سكلز، فما راح يضيف شي للمحادثة.";
export const CANT_SHOW = "ما أقدر أعرض هذا الملف، غالبا مو ملف نص أو كبير مرة.";
export const CANT_READ_PLUGIN = "ما قدرت أقرأ هذا البلوقن.";
