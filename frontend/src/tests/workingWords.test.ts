import { expect, test } from "vitest";
import { makeReply } from "../chat/chatItems";
import { workingText } from "../words/workingWords";

const TOOL = { kind: "tool" as const, id: "t1", title: "write", status: "in_progress" };
const CARD = { kind: "permission" as const, id: "p1", requestId: "r1", title: "write", input: "", hiddenCharacters: 0, options: [], result: "" };

test("the working sign says what is happening now", () => {
  expect(workingText([makeReply("", true)])).toBe("يجهّز الرد");
  expect(workingText([{ ...makeReply("أهلاً", true), writing: true }])).toBe("يكتب");
  expect(workingText([TOOL])).toBe("يستخدم الأداة");
  expect(workingText([{ ...TOOL, status: "completed" }])).toBe("يجهّز الرد");
});

test("a notice is not mistaken for the reply", () => {
  expect(workingText([{ ...makeReply("تنبيه", false), look: "notice" }])).toBe("يجهّز الرد");
});

test("an open permission card hides the sign until it is answered", () => {
  expect(workingText([CARD])).toBe("");
  expect(workingText([{ ...CARD, result: "اخترت: اسمح هالمرة" }])).toBe("يجهّز الرد");
});
