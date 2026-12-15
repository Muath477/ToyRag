import type { LoginMode } from "../../words/loginWords";

export default function LoginFields({ mode }: { mode: LoginMode }) {
  const isLogin = mode === "login";
  return (
    <>
      <label className="visually-hidden" htmlFor="login-name">الاسم</label>
      <input id="login-name" name="name" placeholder="الاسم (اختياري)" autoComplete="name" hidden={isLogin} />
      <label className="visually-hidden" htmlFor="login-email">البريد الإلكتروني</label>
      <input id="login-email" name="email" type="email" dir="ltr" placeholder="البريد الإلكتروني"
        autoComplete="email" required />
      <label className="visually-hidden" htmlFor="login-password">كلمة المرور</label>
      <input id="login-password" name="password" type="password" dir="ltr" placeholder="كلمة المرور"
        autoComplete={isLogin ? "current-password" : "new-password"} required minLength={6} />
    </>
  );
}
