import type { ModelFamily, ModelSize, OllamaState } from "../api/settings";
import { downloadGigabytes, showGigabytes, type Fit, type FitLevel } from "../helpers/modelFit";

export const KIND_NAMES: Record<string, string> = { chat: "محادثة", code: "كود", think: "تفكير", vision: "صور", embed: "بحث في النصوص", other: "ثاني" };

const FIT_NAMES: Record<FitLevel, string> = { good: "يناسب جهازك", slow: "بطيء على جهازك", off: "ما يشتغل على جهازك" };

export const kindName = (kind: string) => KIND_NAMES[kind] || KIND_NAMES.other;

export function describeSize(size: ModelSize, fit: Fit) {
  const download = showGigabytes(downloadGigabytes(size.billions));
  const family = size.tag.split(":")[0];
  return `${size.size} من ${family}: تنزيل تقريبًا ${download}، يحتاج تقريبًا ${showGigabytes(fit.ramNeeded)} رام. ${FIT_NAMES[fit.level]}.`;
}

export function catalogCountText(shown: ModelFamily[], all: ModelFamily[]) {
  return shown.length ? `${shown.length} من ${all.length} موديل` : "ما لقيت موديل بهالبحث. جرّب كلمة ثانية أو اختر كل الأنواع.";
}

export function ollamaStatusText(state: OllamaState | undefined, failed: boolean) {
  if (failed) return "Toyrag ما رد. تأكد إنه شغال.";
  if (!state) return "أشيك على Ollama...";
  if (!state.running) return "Ollama مو شغال. شغّل Toyrag بـ docker compose up، وموديلاتك تطلع هنا لحالها.";
  if (state.models.length) return "Ollama شغال. هذي الموديلات اللي عندك:";
  return "Ollama شغال، بس ما نزّلت أي موديل للحين. ابدأ بواحد من تحت.";
}
