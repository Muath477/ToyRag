import type { ServerState } from "../api/mcpServers";

export const READY_SERVERS = {
  browser: {
    title: "تحكم المتصفح",
    text: "يخلي الموديل يفتح المواقع ويقراها لك. كل حركة فيه تطلب إذنك.",
    button: "وصّل المتصفح",
    name: "المتصفح",
  },
  whatsapp: {
    title: "الواتساب",
    text: "اكتب في المحادثة «اربط الواتساب» وامسح كود QR من جوالك، وتنضاف أدواته هنا لحالها. قبل المسح ما يشتغل منها شي. وبعده تقدر تطلب منه يتعلم أسلوبك ويرد عنك في ساعات تحددها، ويعطيك تقرير بردوده.",
    button: "أضف أدوات الواتساب",
    name: "أدوات الواتساب",
  },
};

export type ReadyKind = keyof typeof READY_SERVERS;

export const BROWSER_COMMAND_NOTE = "شغّل هذا الأمر في جهازك أول وخله مفتوح، وبعدها اضغط الزر.";
export const WHATSAPP_WARNING = "جرّبه على رقم ثاني أول، لأن الربط هذا غير رسمي وممكن واتساب يقفل الرقم.";
export const WHATSAPP_LINKED = "جوالك مربوط.";
export const NAME_RULE = "حروف إنجليزية وأرقام و - و _ بدون مسافات، وبحد أقصى 40 حرف.";
export const COMMAND_HINT = "Toyrag يشغّل الأمر عنده، وفي Docker فيه Python و Node، فأوامر python و npx تشتغل.";

export const STATE_NAMES: Record<ServerState, string> = {
  up: "عنوانه يرد",
  down: "عنوانه ما يرد الحين",
  command: "يشتغل مع رسالتك الجاية",
  unlinked: "ينتظر ربط جوالك",
};

const SAVED_NEWS: Record<ServerState, string> = {
  up: "وعنوانه يرد. أدواته معك من رسالتك الجاية.",
  down: "بس عنوانه ما يرد الحين. شغّله قبل رسالتك الجاية.",
  command: "و Toyrag يشغّل أمره مع رسالتك الجاية.",
  unlinked: "وباقي الربط: اكتب في المحادثة «اربط الواتساب» وامسح الكود من جوالك.",
};

export function savedText(name: string, state: ServerState | undefined) {
  return `حفظت ${name}، ${state ? SAVED_NEWS[state] : "بس ما قدرت أتأكد إنه شغّال."}`;
}
