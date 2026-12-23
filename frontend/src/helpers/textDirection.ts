const CODE = /```[\s\S]*?(```|$)|`[^`]*`|https?:\S+/g;

export function textDirection(text: string) {
  const words = text.replace(CODE, " ");
  const arabic = words.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latin = words.match(/[A-Za-z]/g)?.length ?? 0;
  if (arabic + latin === 0) return "auto";
  return arabic * 2 > latin ? "rtl" : "ltr";
}
