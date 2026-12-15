import { callServer, problemText, type Talk } from "./askTools";

type Service = { kind: string; label: string; site?: string; needsLogin?: boolean };

const CONNECT_ASK = /^(?:لو سمحت\s+)?(?:اربط|ربط|وصّل|وصل|اربطني|connect)\s+(?:لي\s+|ني\s+)?(.{1,60})$/i;

function writeSiteAnswer(service: Service) {
  const tools = "صار المتصفح من أدواتك، وكل حركة فيه تطلب إذنك أول.";
  const ask = `جرّب: افتح ${service.site || "الموقع"} وابحث عن ...`;
  const strong = "أدوات المتصفح تحتاج موديل يعرف يستخدم الأدوات مثل qwen3.5:4b أو موديل API.";
  if (service.needsLogin) {
    const reason = `${service.label} يحتاج تسجيل دخول، والمتصفح مخفي داخل Docker وما تقدر تسجل فيه، فما ينفع أربطه للحين.`;
    return `${reason} المواقع العامة تنفع عادي.`;
  }
  return `ربطت ${service.label} عن طريق المتصفح. ${tools}\n\n${ask}\n\n${strong}`;
}

export function readConnectName(text: string) {
  const match = text.match(CONNECT_ASK);
  return match ? match[1] : "";
}

export async function connectIfKnown(talk: Talk, text: string, name: string) {
  const result = await callServer("/api/connect", "POST", { name });
  const service = result.answer as unknown as Service;
  if (result.ok && service.kind === "unknown") return false;
  talk.userSays(text);
  if (!result.ok) talk.say(problemText(result));
  else if (service.kind === "whatsapp") talk.linkWhatsApp();
  else talk.say(writeSiteAnswer(service));
  return true;
}
