export type ModelTrouble = "checking" | "server" | "ollama" | "gone" | "pick" | "empty";

export const OLLAMA_PANEL_TEXT = "Ollama مو شغال، فموديلات جهازك ما تطلع هنا.";

const TROUBLE_TEXTS: Record<ModelTrouble, string> = {
  checking: "أشيك على الموديلات...",
  server: "ما قدرت أجيب الموديلات. تأكد إن Toyrag شغال.",
  ollama: "Ollama مو شغال. شغّله وموديلاتك ترجع لحالها.",
  gone: "موديلك ما عاد موجود. اختر موديل ثاني من الزر تحت الصندوق.",
  pick: "اختر الموديل اللي يرد عليك من الزر تحت الصندوق.",
  empty: "ما عندك موديل للحين.",
};

export function shortModelName(modelId: string) {
  return modelId.split("/").slice(1).join("/");
}

export function modelTroubleText(trouble: ModelTrouble, savedId: string) {
  if (trouble === "ollama" && savedId.startsWith("ollama/")) {
    return `Ollama مو شغال. شغّله و ${shortModelName(savedId)} يرجع لحاله.`;
  }
  return TROUBLE_TEXTS[trouble];
}

export function canRetry(trouble: ModelTrouble) {
  return trouble === "ollama" || trouble === "server";
}
