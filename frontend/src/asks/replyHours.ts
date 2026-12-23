const MORNING = "صباحا|الصباح|الصبح|صباح|الفجر|فجرا|ص|am";
const EVENING = "مساء|المساء|العصر|عصرا|المغرب|العشاء|م|pm";
const NIGHT = "الليل|ليلا";
const NOON = "الظهر|ظهرا";
const HOUR = `(?:الساع[ةه]\\s*)?(\\d{1,2})(?::00)?(?:\\s*(?:في\\s+|ب)?(${MORNING}|${EVENING}|${NIGHT}|${NOON}))?`;
const HOURS = new RegExp(`^(?:من\\s*)?${HOUR}\\s*(?:الى|الي|لين|حتى|لل|ل|-)\\s*${HOUR}$`, "i");
const TIME_WORDS = new RegExp(`\\d|(?:^|\\s)(?:الساع[ةه]|بعد|قبل|${MORNING}|${EVENING}|${NIGHT}|${NOON})(?:\\s|$)`, "i");

export type ReplyHours = { start_hour: number; end_hour: number };

function isOneOf(words: string, word: string) {
  return words.split("|").includes(word.toLowerCase());
}

function readHour(digits: string, word: string, fullClock: boolean) {
  const hour = Number(digits) === 24 ? 0 : Number(digits);
  if (hour > 23 || (!word && !fullClock)) return null;
  if (!word) return hour;
  if (isOneOf(MORNING, word)) return hour > 12 ? null : hour % 12;
  if (hour > 12) return hour;
  if (isOneOf(NIGHT, word)) return hour > 5 && hour < 12 ? hour + 12 : hour % 12;
  if (isOneOf(NOON, word)) return hour > 10 ? hour : hour + 12;
  return hour === 12 ? null : hour + 12;
}

export function readReplyHours(text: string): ReplyHours | null {
  const match = text.match(HOURS);
  if (!match) return null;
  const [, startDigits, startWord = "", endDigits, endWord = ""] = match;
  const fullClock = [startDigits, endDigits].some((digits) => Number(digits) > 12 || Number(digits) === 0);
  const start = readHour(startDigits, startWord, fullClock);
  const end = readHour(endDigits, endWord, fullClock);
  return start === null || end === null ? null : { start_hour: start, end_hour: end };
}

export function mentionsTime(text: string) {
  return TIME_WORDS.test(text);
}
