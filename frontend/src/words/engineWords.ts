import type { EngineName, EngineState } from "../api/settings";

export const ENGINE_NAMES: Record<EngineName, string> = { goose: "goose", hermes: "Hermes" };

const ENGINE_NOTES: Record<EngineName, string> = {
  goose: "الأخف. يمشي مع الموديلات الصغيرة على جهازك بذاكرة 16K.",
  hermes: "أقوى بالأدوات والمهارات، بس يحتاج موديل يقرأ 64K على الأقل.",
};

export function engineNote(state: EngineState, engine: EngineName) {
  return state.installed[engine] ? ENGINE_NOTES[engine] : "مو مثبّت هنا. شغّل Toyrag من Docker عشان ينزل معه.";
}

export function hermesFitText(ramGigabytes: number) {
  if (ramGigabytes < 16) return "على جهازك: ثقيل مع موديل لوكل. استخدمه مع موديل API، أو خلك على goose.";
  if (ramGigabytes < 32) return "على جهازك: يمشي مع موديل لوكل صغير زي qwen2.5:3b بس أبطأ من goose، ومع موديل API أسرع.";
  return "على جهازك: يمشي مع موديل لوكل متوسط، ومع موديل API أسرع.";
}

export function engineStatusText(state: EngineState | undefined, failed: boolean) {
  if (failed) return "ما قدرت أقرأ المحرّك الحالي.";
  if (!state) return "أشيك على المحرّك...";
  return `المحرّك الحالي: ${ENGINE_NAMES[state.engine]}. التغيير يبدأ من رسالتك الجاية.`;
}
