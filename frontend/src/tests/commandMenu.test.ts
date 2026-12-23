import { expect, test } from "vitest";
import { dropLastWord, menuRows, type MenuData, type MenuPicks } from "../helpers/commandMenu";

const AGENTS = [
  { name: "arabic-translator", category: "arabic-writing", description: "يترجم النص للعربي" },
  { name: "database-designer", category: "data", description: "يصمم جداول" },
  { name: "design-critic", category: "design", description: "يراجع شاشة" },
  { name: "my-helper", category: "mine", description: "أول وكيل لي" },
];
const DATA: MenuData = { skills: [], agents: AGENTS, workflows: [], chats: [] };
const nothing = () => undefined;
const PICKS: MenuPicks = { skill: nothing, agent: nothing, team: nothing, workflow: nothing, chat: nothing };

function namesFor(text: string) {
  return menuRows(text, DATA, PICKS).map((row) => row.command);
}

test("agents are found by an Arabic word in the description", () => {
  expect(namesFor("@ترجم")).toEqual(["@arabic-translator"]);
});

test("agents are found by the Arabic category name", () => {
  expect(namesFor("@التصميم")).toEqual(["@design-critic"]);
});

test("spelling of alef does not matter in the search", () => {
  expect(namesFor("@اول")).toContain("@my-helper");
});

test("a name that starts with the typed text comes first", () => {
  expect(namesFor("@design")[0]).toBe("@design-critic");
});

test("my agents come first in the full list", () => {
  expect(namesFor("@")[0]).toBe("@my-helper");
});

test("the agent menu opens after other words", () => {
  expect(namesFor("راجع الشاشة @design")[0]).toBe("@design-critic");
});

test("the agent menu stays closed inside an email and after a space", () => {
  expect(namesFor("راسل sara@design")).toEqual([]);
  expect(namesFor("@design ")).toEqual([]);
});

test("the team row shows only at the start of the message", () => {
  expect(namesFor("@team")).toContain("@teams agents=");
  expect(namesFor("سوّ @team")).not.toContain("@teams agents=");
});

test("dropping the last word keeps the rest of the message", () => {
  expect(dropLastWord("راجع الشاشة @des")).toBe("راجع الشاشة ");
  expect(dropLastWord("@des")).toBe("");
});
