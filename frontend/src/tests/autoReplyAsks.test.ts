import { afterEach, expect, test, vi } from "vitest";
import { ask } from "./askTalk";

afterEach(() => vi.unstubAllGlobals());

const answer = () => ({ body: { text: "تم", kind: "unknown" } });

async function changeOf(text: string) {
  const { calls } = await ask(text, answer);
  return calls.find((call) => call.url === "/api/whatsapp/auto-reply")?.body;
}

test.each([
  ["شغّل الرد الآلي من 22 إلى 7", 22, 7],
  ["شغل الرد الالي من ٢٢ الى ٧", 22, 7],
  ["فعّل الرد الآلي من 10 مساءً إلى 7 صباحاً", 22, 7],
  ["شغّل الرد الآلي للواتساب من 10 الليل إلى 7 الصبح", 22, 7],
  ["ابدأ الرد عني من ١٠م لين ٧ص", 22, 7],
  ["لو سمحت شغّل الرد التلقائي على الواتساب من الساعة 12 الليل إلى الساعة 1 الظهر", 0, 13],
])("%s reads the hours", async (text, start_hour, end_hour) => {
  expect(await changeOf(text)).toEqual({ enabled: true, start_hour, end_hour });
});

test.each(["شغّل الرد الآلي", "شغّل الرد الآلي في الواتساب الحين"])("%s turns it on", async (text) => {
  expect(await changeOf(text)).toEqual({ enabled: true });
});

test.each([
  "ابدأ رد على هذا الإيميل: السلام عليكم متى الاجتماع؟",
  "شغّل الرد الآلي على هذا الإيميل",
  "كيف أشغّل الرد الآلي؟",
  "ابدأ ردك بالسلام",
  "وقف الردود الطويلة وخلك مختصر",
  "كيف أوقف الرد الآلي؟",
])("%s changes nothing", async (text) => {
  const { handled, calls } = await ask(text, answer);
  expect(handled).toBe(false);
  expect(calls).toEqual([]);
});

test.each(["شغّل الرد الآلي من 10 إلى 7", "شغّل الرد الآلي من بعد العشاء إلى الفجر", "شغّل الرد الآلي من 10:30 مساءً إلى 7 صباحاً"])(
  "%s asks for clear hours", async (text) => {
    const { said, calls } = await ask(text, answer);
    expect(calls).toEqual([]);
    expect(said[0]).toContain("ما وضحت لي الساعات");
  },
);

test.each([
  "وقّف الرد الآلي", "وقف الرد الآلي الحين", "أوقف الرد الآلي", "وقف الرد الآلي للواتساب", "وقف الرد",
  "خلاص وقف الرد على الناس", "لا ترد عني", "لا عاد ترد على أحد", "طفي الرد التلقائي لو سمحت",
  "ممكن توقف الرد الآلي؟", "بطل ترد عني", "الرد الآلي وقفه", "الغ الرد الآلي", "سكّر رد الواتساب",
])("%s stops it", async (text) => {
  expect(await changeOf(text)).toEqual({ enabled: false });
});

test.each(["افصل الواتساب", "فك ربط الواتس", "الغِ ربط الواتساب"])("%s unlinks", async (text) => {
  const { calls } = await ask(text, answer);
  expect(calls[0]).toMatchObject({ url: "/api/whatsapp/disconnect", method: "POST" });
});
