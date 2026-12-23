const MARKS = /[\u064b-\u065f\u0670\u0640]/g;
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function plainArabic(text: string) {
  const letters = text.replace(MARKS, "").replace(/[أإآٱ]/g, "ا");
  return letters.replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit))).trim();
}

export function searchText(text: string) {
  return plainArabic(text).replaceAll("ة", "ه").replaceAll("ى", "ي").toLowerCase();
}
