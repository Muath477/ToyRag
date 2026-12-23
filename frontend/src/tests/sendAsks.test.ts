import { afterEach, expect, test, vi } from "vitest";
import { ask, press, type Call } from "./askTalk";

afterEach(() => vi.unstubAllGlobals());

const person = (number: string, name: string) => ({ jid: `${number}@s.whatsapp.net`, name, number });

function phoneWith(people: ReturnType<typeof person>[]) {
  return (call: Call) => {
    if (call.url === "/api/whatsapp/send") return { body: { sent: true } };
    const name = String(call.body.name);
    const exact = people.filter((contact) => contact.name === name);
    return { body: { contacts: exact.length ? exact : people.filter((contact) => contact.name.includes(name)) } };
  };
}

test.each(["ارسل لمى: هلا", "ارسل لـ لمى: هلا", "ارسل للمى: هلا", "أرسل رسالة إلى لمى قل لها هلا"])("%s reaches لمى", async (text) => {
  const { cards } = await ask(text, phoneWith([person("1", "لمى"), person("2", "سلمى")]));
  expect(cards[0].lines[0].text).toBe("بترسل لـ لمى (1):");
  expect(cards[0].lines[1].text).toBe("هلا");
});

test("a name glued to the letter lam is still found", async () => {
  const { cards } = await ask("ارسل لسارة: هلا", phoneWith([person("966500000000", "سارة")]));
  expect(cards[0].lines[0].text).toBe("بترسل لـ سارة (966500000000):");
  expect(await press(cards[0], "أرسل لـ سارة (966500000000)")).toBe("انرسلت لـ سارة (966500000000).");
});

test("two people who fit become a choice with their numbers", async () => {
  const { cards, calls } = await ask("ارسل لمى: هلا", phoneWith([person("1", "لمى"), person("2", "مى")]));
  expect(cards[0].actions.map((action) => action.label)).toEqual(["أرسل لـ لمى (1)", "أرسل لـ مى (2)", "إلغاء"]);
  expect(calls.some((call) => call.url === "/api/whatsapp/send")).toBe(false);
});

test("one partial match is shown as the nearest name", async () => {
  const { cards } = await ask("ارسل علي: هلا", phoneWith([person("1", "علي المدير")]));
  expect(cards[0].lines[0].text).toBe('ما لقيت "علي" بالضبط. أقرب اسم علي المدير (1):');
  expect(cards[0].actions[0].primary).toBe(false);
});

test("asking for something myself is not a message", async () => {
  expect((await ask("ارسل لي ملخص: التقرير", () => ({ body: { kind: "unknown" } }))).handled).toBe(false);
});
