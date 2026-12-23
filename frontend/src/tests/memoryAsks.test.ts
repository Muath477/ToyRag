import { afterEach, expect, test, vi } from "vitest";
import { ask, press } from "./askTalk";

afterEach(() => vi.unstubAllGlobals());

const MEMORIES = [{ id: 57, text: "أسكن الرياض" }, { id: 61, text: "أحب القهوة" }];

test("the list shows the number that never changes", async () => {
  const { said } = await ask("وش تتذكر عني", () => ({ body: MEMORIES }));
  expect(said[0]).toContain("رقم 57: أسكن الرياض");
  expect(said[0]).toContain("انسَ رقم 57");
});

test("forgetting shows the text first and deletes that id", async () => {
  const deleted: string[] = [];
  const { cards } = await ask("انسَ رقم ٦١", ({ url, method }) => {
    if (method === "DELETE") deleted.push(url);
    return { body: MEMORIES };
  });
  expect(cards[0].lines[1].text).toBe("أحب القهوة");
  expect(deleted).toEqual([]);
  expect(await press(cards[0], "انسَها")).toBe("نسيتها.");
  expect(deleted).toEqual(["/api/memories/61"]);
});

test("a failed delete says so", async () => {
  const { cards } = await ask("انسَ رقم 57", ({ method }) => (method === "DELETE" ? { status: 500, body: {} } : { body: MEMORIES }));
  expect(await press(cards[0], "انسَها")).toContain("ما انحذفت");
});

test("a failed list is not called empty", async () => {
  const { said } = await ask("وش تتذكر عني", () => ({ status: 500, body: { detail: "الذاكرة مقفلة" } }));
  expect(said).toEqual(["الذاكرة مقفلة"]);
});

test("a question about remembering goes to the model", async () => {
  expect((await ask("تذكر الفرق بين TCP و UDP ثم اشرحه", () => ({ body: {} }))).handled).toBe(false);
});
