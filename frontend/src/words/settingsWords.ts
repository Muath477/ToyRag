export type SettingsSection = "engine" | "local" | "api" | "appearance";

export const SETTINGS_SECTIONS: { id: SettingsSection; name: string; about: string }[] = [
  { id: "engine", name: "المحرّك", about: "goose أو Hermes، واللي تختاره يشتغل من أول رسالة بعده." },
  { id: "local", name: "على جهازك", about: "الموديلات اللي تنزّلها وتشتغل بدون إنترنت." },
  { id: "api", name: "مزوّدو API", about: "مفاتيحك والموديلات اللي توصلها عن طريق الإنترنت." },
  { id: "appearance", name: "المظهر", about: "الوضع الفاتح والداكن، ولون الواجهة." },
];

export function readSection(name: string): SettingsSection {
  const found = SETTINGS_SECTIONS.find((section) => section.id === name);
  return found ? found.id : "engine";
}
