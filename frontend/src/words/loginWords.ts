export type LoginMode = "login" | "register";

export const MODE_WORDS = {
  login: { submit: "المتابعة عبر البريد", sending: "أسجّل دخولك...", question: "ما عندك حساب؟", other: "أنشئ واحد" },
  register: { submit: "أنشئ الحساب", sending: "أنشئ حسابك...", question: "عندك حساب أصلاً؟", other: "سجّل دخولك" },
};

export const GOOGLE_ERRORS: Record<string, string> = {
  google_state: "انتهت محاولة الدخول بقوقل، جرّب مرة ثانية.",
  google_not_configured: "الدخول بقوقل مو مفعّل هنا. ادخل ببريدك وكلمة مرورك.",
  google_token: "ما قدرت أتأكد من حساب قوقل. جرّب مرة ثانية أو ادخل ببريدك.",
  google_password_account: "هذا البريد له حساب بكلمة مرور. ادخل ببريدك وكلمة المرور.",
  google_userinfo: "ما قدرت أجيب بيانات حساب قوقل. جرّب مرة ثانية أو ادخل ببريدك.",
};

export const GOOGLE_FALLBACK = "صار خطأ وقت الدخول بقوقل. جرّب مرة ثانية أو ادخل ببريدك.";
