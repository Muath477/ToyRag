export type PageLink = { href: string; icon: string; label: string; react: boolean };

export const PAGE_LINKS: PageLink[] = [
  { href: "/", icon: "chat", label: "المحادثة", react: false },
  { href: "/workflows", icon: "flow", label: "الورك فلو", react: false },
  { href: "/agents", icon: "agent", label: "الوكلاء", react: false },
  { href: "/plugins", icon: "plugin", label: "البلوقنات", react: true },
  { href: "/mcp", icon: "server", label: "سيرفرات MCP", react: false },
];

export const SETTINGS_LINK: PageLink = { href: "/settings", icon: "settings", label: "الإعدادات", react: false };
