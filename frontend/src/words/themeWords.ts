export type ThemeChoice = { id: string; label: string };

export const MODES: ThemeChoice[] = [
  { id: "dark", label: "داكن" },
  { id: "light", label: "فاتح" },
  { id: "system", label: "حسب الجهاز" },
];

export const ACCENTS: ThemeChoice[] = [
  { id: "red", label: "أحمر" },
  { id: "blue", label: "أزرق" },
  { id: "green", label: "أخضر" },
  { id: "purple", label: "بنفسجي" },
  { id: "orange", label: "برتقالي" },
];
