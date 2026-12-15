export type PageLink = { href: string; icon: string; label: string };

export const PAGE_LINKS: PageLink[] = [
  { href: "/", icon: "chat", label: "المحادثة" },
  { href: "/workflows", icon: "flow", label: "الورك فلو" },
  { href: "/agents", icon: "agent", label: "الوكلاء" },
  { href: "/plugins", icon: "plugin", label: "البلوقنات" },
  { href: "/mcp", icon: "server", label: "سيرفرات MCP" },
  { href: "/knowledge", icon: "folder", label: "المعرفة" },
];

export const SETTINGS_LINK: PageLink = { href: "/settings", icon: "settings", label: "الإعدادات" };
