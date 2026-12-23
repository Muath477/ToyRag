export const SEARCH_LABEL = "ابحث في محادثاتك";
export const EMPTY_LIST_TEXT = "محادثاتك تطلع هنا.";
export const LIST_ERROR_TEXT = "ما قدرت أجيب محادثاتك.";
export const NOT_FOUND_TEXT = "ما لقيت محادثة بهذا الاسم.";
export const TITLE_MAX_LENGTH = 80;

export const DAY_GROUPS = {
  today: "اليوم",
  yesterday: "أمس",
  week: "آخر 7 أيام",
  older: "أقدم",
};

export function countChats(count: number) {
  if (count === 1) return "محادثة وحدة";
  if (count === 2) return "محادثتين";
  if (count <= 10) return `${count} محادثات`;
  return `${count} محادثة`;
}
