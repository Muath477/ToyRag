export type LoginMode = "login" | "register";

export const MODE_WORDS = {
  login: { submit: "المتابعة عبر البريد", question: "ما عندك حساب؟", other: "أنشئ واحد" },
  register: { submit: "إنشاء الحساب", question: "عندك حساب أصلاً؟", other: "سجّل دخولك" },
};

export const GOOGLE_ERRORS: Record<string, string> = {
  google_state: "انتهت محاولة الدخول بقوقل، جرّب مرة ثانية.",
  google_not_configured: "الدخول بقوقل مو مفعّل للحين. يحتاج GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET في ملف .env.",
  google_token: "ما قدرت أتأكد من حساب قوقل.",
  google_userinfo: "ما قدرت أجيب بيانات حساب قوقل.",
};

export const GOOGLE_FALLBACK = "صار خطأ وقت الدخول بقوقل.";
export const SEND_FALLBACK = "صار خطأ، جرّب مرة ثانية.";
