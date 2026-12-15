export const READY_SERVERS = {
  browser: {
    title: "تحكم المتصفح",
    text: "شغّل هذا الأمر في جهازك وخله مفتوح، بعدين اضغط الزر. كل حركة في المتصفح تطلب إذنك.",
    command: "npx @playwright/mcp@latest --port 8931",
    button: "وصّل المتصفح",
    name: "المتصفح",
  },
  whatsapp: {
    title: "الواتساب",
    text: "اكتب في المحادثة \"اربط الواتساب\" ويطلع لك كود QR تمسحه من جوالك، وتنضاف أدواته هنا لحالها. بعدها تقدر تطلب منه يتعلم أسلوبك ويرد عنك في ساعات تحددها، ويعطيك تقرير بردوده.",
    warning: "جرّبه على رقم ثاني أول، لأن الربط هذا غير رسمي وممكن واتساب يقفل الرقم.",
    button: "أضف الواتساب",
    name: "الواتساب",
  },
};

export const COMMAND_HINT = "Toyrag يشغّل الأمر عنده، وفي Docker فيه Python و Node، فأوامر python و npx تشتغل.";

export function addedText(name: string) {
  return `انضاف ${name}. أدواته تشتغل من رسالتك الجاية.`;
}
